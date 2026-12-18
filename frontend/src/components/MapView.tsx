import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Rectangle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Layers, Plus, Minus, LocateFixed } from 'lucide-react';
import type { LocationInfo, ChangeFeedItem } from '../types';

const BASEMAPS = {
  satellite: { name: 'Imagery', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: '© Esri, Earthstar Geographics' },
  terrain: { name: 'Terrain', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', attr: '© Esri' },
  dark: { name: 'Night', url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attr: '© OpenStreetMap, © CARTO' },
} as const;
type BasemapKey = keyof typeof BASEMAPS;

const icon = (color: string, size = 14, pulse = false) =>
  L.divIcon({
    className: 'tl-marker',
    html: `<div style="width:${size}px;height:${size}px;position:relative">${pulse ? `<div class="ring" style="background:${color}"></div>` : ''}<div class="dot" style="background:${color};box-shadow:0 0 14px ${color}"></div></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

const targetIcon = L.divIcon({
  className: '',
  html: `<svg width="44" height="44" viewBox="0 0 44 44" style="overflow:visible"><circle cx="22" cy="22" r="14" fill="none" stroke="#9d7bff" stroke-width="1.5"/><circle cx="22" cy="22" r="3" fill="#9d7bff"/><path d="M22 0v10M22 34v10M0 22h10M34 22h10" stroke="#e9e7f2" stroke-width="1.5"/></svg>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

/** Footprint of the 2×2 z14 tile mosaic the backend stitches for analysis. */
function footprint(lat: number, lon: number): [[number, number], [number, number]] {
  const z = 14, n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const r = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  const tlon = (tx: number) => (tx / n) * 360 - 180;
  const tlat = (ty: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  return [[tlat(y + 2), tlon(x)], [tlat(y), tlon(x + 2)]];
}

const Controller: React.FC<{ lat: number; lon: number; onMove: (c: { lat: number; lng: number; z: number }) => void; zoomRef: React.MutableRefObject<L.Map | null> }> = ({ lat, lon, onMove, zoomRef }) => {
  const map = useMap();
  useEffect(() => { zoomRef.current = map; }, [map, zoomRef]);
  useEffect(() => { map.flyTo([lat, lon], 14, { duration: 1.6 }); }, [lat, lon, map]);
  useMapEvents({
    mousemove(e) { onMove({ lat: e.latlng.lat, lng: e.latlng.lng, z: map.getZoom() }); },
    zoomend() { const c = map.getCenter(); onMove({ lat: c.lat, lng: c.lng, z: map.getZoom() }); },
  });
  return null;
};

const ClickHandler: React.FC<{ onPick: (lat: number, lon: number) => void; armed: boolean }> = ({ onPick, armed }) => {
  useMapEvents({ click(e) { if (armed) onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
};

interface MapViewProps {
  location: LocationInfo;
  onSelectCoordinates: (lat: number, lon: number) => void;
  feedItems: ChangeFeedItem[];
  onSelectFeedItem: (item: ChangeFeedItem) => void;
  isDisasterMode: boolean;
  isAnalyzing: boolean;
}

export const MapView: React.FC<MapViewProps> = ({ location, onSelectCoordinates, feedItems, onSelectFeedItem, isDisasterMode, isAnalyzing }) => {
  const [basemap, setBasemap] = useState<BasemapKey>('satellite');
  const [cursor, setCursor] = useState({ lat: location.lat, lng: location.lon, z: 14 });
  const [armed, setArmed] = useState(true);
  const mapRef = React.useRef<L.Map | null>(null);
  const fp = useMemo(() => footprint(location.lat, location.lon), [location.lat, location.lon]);
  const bm = BASEMAPS[basemap];

  const visibleFeed = isDisasterMode
    ? feedItems.filter((f) => /high|critical|severe/i.test(f.severity) || /flood|fire|loss|shrink|disaster/i.test(f.category))
    : feedItems;

  return (
    <div className={`plate overflow-hidden h-[460px] lg:h-[540px] ${isDisasterMode ? '!border-alarm/60' : ''}`}>
      <MapContainer center={[location.lat, location.lon]} zoom={14} style={{ width: '100%', height: '100%' }} zoomControl={false} worldCopyJump>
        <Controller lat={location.lat} lon={location.lon} onMove={setCursor} zoomRef={mapRef} />
        <ClickHandler onPick={onSelectCoordinates} armed={armed} />
        <TileLayer key={basemap} url={bm.url} attribution={bm.attr} maxZoom={18} />

        <Rectangle bounds={fp} pathOptions={{ color: '#9d7bff', weight: 1.5, dashArray: '6 6', fillColor: '#9d7bff', fillOpacity: isAnalyzing ? 0.18 : 0.04 }} />
        <Marker position={[location.lat, location.lon]} icon={targetIcon}>
          <Popup>
            <div className="text-xs">
              <div className="label !text-signal mb-1">Survey target</div>
              <strong>{location.name}</strong>
            </div>
          </Popup>
        </Marker>

        {visibleFeed.map((item) => {
          const hot = /high|critical/i.test(item.severity);
          return (
            <Marker key={item.id} position={[item.lat, item.lon]} icon={icon(hot ? '#ff4d6d' : '#ffc14d', 14, hot || isDisasterMode)} eventHandlers={{ click: () => onSelectFeedItem(item) }}>
              <Popup>
                <div className="text-xs max-w-[220px]">
                  <div className="label !text-ochre mb-1">{item.category}</div>
                  <strong>{item.title}</strong>
                  <div className="font-mono text-[10px] text-bone-dim mt-1">{item.location} · Δ {item.change_pct}%</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* HUD: top-left location */}
      <div className="absolute top-3 left-3 z-[1000] max-w-[70%] bg-ink/85 backdrop-blur border border-line px-3 py-2 rounded-[3px]">
        <div className="label !text-signal">Target / {isAnalyzing ? 'scanning…' : 'locked'}</div>
        <div className="display text-xl leading-tight truncate">{location.name}</div>
        <div className="font-mono text-[10px] text-bone-dim">{location.lat.toFixed(4)}°, {location.lon.toFixed(4)}° · footprint ≈ 4.9 km²</div>
      </div>

      {/* HUD: basemap + zoom */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        <div className="seg bg-ink/85 backdrop-blur">
          {(Object.keys(BASEMAPS) as BasemapKey[]).map((k) => (
            <button key={k} data-on={basemap === k} onClick={() => setBasemap(k)}>{BASEMAPS[k].name}</button>
          ))}
        </div>
        <div className="flex flex-col bg-ink/85 border border-line rounded-[3px]">
          <button className="p-1.5 hover:text-signal cursor-pointer" onClick={() => mapRef.current?.zoomIn()}><Plus className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-signal border-t border-line cursor-pointer" onClick={() => mapRef.current?.zoomOut()}><Minus className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-signal border-t border-line cursor-pointer" title="Recenter" onClick={() => mapRef.current?.flyTo([location.lat, location.lon], 14)}><LocateFixed className="w-4 h-4" /></button>
        </div>
        {isDisasterMode && (
          <div className="bg-alarm text-ink font-mono text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-[2px] animate-pulse">Hazard watch · {visibleFeed.length} sites</div>
        )}
      </div>

      {/* HUD: bottom readout */}
      <div className="absolute bottom-0 inset-x-0 z-[1000] flex items-end justify-between gap-2 p-3 pointer-events-none">
        <div className="pointer-events-auto font-mono text-[10px] bg-ink/85 border border-line px-2 py-1 rounded-[3px] text-bone-dim">
          <Layers className="inline w-3 h-3 mr-1 text-signal" />
          {cursor.lat.toFixed(4)}, {cursor.lng.toFixed(4)} · z{cursor.z}
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button onClick={() => setArmed((a) => !a)} className={`btn !bg-ink/85 ${armed ? '!border-signal !text-signal' : ''}`} title="When armed, clicking the map surveys that point">
            <Crosshair className="w-3.5 h-3.5" /> Click-to-survey {armed ? 'on' : 'off'}
          </button>
          <button onClick={() => onSelectCoordinates(location.lat, location.lon)} className="btn-signal">Re-scan</button>
        </div>
      </div>

      {isAnalyzing && <div className="absolute inset-0 z-[999] pointer-events-none scanline" />}
    </div>
  );
};
