import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Crosshair, Flame } from 'lucide-react';
import type { LocationInfo, ChangeFeedItem } from '../types';

const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 12px ${color};"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

interface MapViewProps {
  location: LocationInfo;
  onSelectCoordinates: (lat: number, lon: number) => void;
  feedItems: ChangeFeedItem[];
  onSelectFeedItem: (item: ChangeFeedItem) => void;
  isDisasterMode: boolean;
}

const RecenterMap: React.FC<{ lat: number; lon: number }> = ({ lat, lon }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], 14, { duration: 1.5 });
  }, [lat, lon, map]);
  return null;
};

const MapClickHandler: React.FC<{ onSelectCoordinates: (lat: number, lon: number) => void }> = ({ onSelectCoordinates }) => {
  useMapEvents({
    click(e) {
      onSelectCoordinates(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
};

export const MapView: React.FC<MapViewProps> = ({
  location,
  onSelectCoordinates,
  feedItems,
  onSelectFeedItem,
  isDisasterMode
}) => {
  const primaryIcon = createCustomIcon('#06b6d4');
  const disasterIcon = createCustomIcon('#f43f5e');

  return (
    <div className="relative w-full h-[420px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl glass-panel">
      <MapContainer
        center={[location.lat, location.lon]}
        zoom={14}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <RecenterMap lat={location.lat} lon={location.lon} />
        <MapClickHandler onSelectCoordinates={onSelectCoordinates} />

        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="&copy; Esri &mdash; Earthstar Geographics"
          maxZoom={18}
        />

        <Marker position={[location.lat, location.lon]} icon={primaryIcon}>
          <Popup className="custom-popup">
            <div className="p-1 text-slate-900 font-sans text-xs">
              <strong className="font-bold">{location.name}</strong>
              <p className="text-[11px] text-slate-600 mt-0.5">Target Inspection ROI</p>
            </div>
          </Popup>
        </Marker>

        {feedItems.map((item) => (
          <Marker
            key={item.id}
            position={[item.lat, item.lon]}
            icon={item.severity.includes('High') ? disasterIcon : createCustomIcon('#f59e0b')}
            eventHandlers={{
              click: () => onSelectFeedItem(item)
            }}
          >
            <Popup>
              <div className="p-1.5 text-slate-900 text-xs">
                <div className="font-bold text-cyan-900">{item.title}</div>
                <div className="text-[11px] text-slate-600 font-medium">{item.location} ({item.change_pct}% Change)</div>
                <p className="text-[10px] text-slate-500 mt-1">{item.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
        <span className="font-semibold text-slate-200">{location.name}</span>
        <span className="text-[11px] text-slate-400">({location.lat.toFixed(4)}, {location.lon.toFixed(4)})</span>
      </div>

      {isDisasterMode && (
        <div className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 bg-rose-950/90 backdrop-blur-md text-rose-300 px-3 py-1.5 rounded-xl border border-rose-800 text-xs font-semibold animate-pulse">
          <Flame className="w-4 h-4 text-rose-400" />
          <span>DISASTER MONITORING ACTIVE</span>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000]">
        <button
          onClick={() => onSelectCoordinates(location.lat, location.lon)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded-full shadow-lg shadow-cyan-500/25 border border-cyan-300 transition-all hover:scale-105 active:scale-95"
        >
          <Crosshair className="w-4 h-4 animate-spin-slow" />
          <span>INVESTIGATE THIS LOCATION</span>
        </button>
      </div>

      <div className="absolute bottom-3 right-3 z-[1000] bg-slate-950/80 backdrop-blur-md p-2 rounded-xl border border-slate-800 text-[10px] space-y-1 text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400"></span>
          <span>Primary Target ROI</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 shadow-sm shadow-rose-500"></span>
          <span>Major Anomaly Hotspot</span>
        </div>
      </div>
    </div>
  );
};
