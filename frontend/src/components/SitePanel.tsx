import React from 'react';
import { Bookmark, BookmarkCheck, Link2, Braces, X, Eye } from 'lucide-react';
import type { AnalysisResponse, LocationInfo } from '../types';
import type { WatchItem } from '../lib/hooks';
import { changeIndex, classify } from '../lib/api';

const Gauge: React.FC<{ value: number; loading: boolean }> = ({ value, loading }) => {
  const R = 78, C = Math.PI * R; // half circle
  const pct = loading ? 0 : value / 100;
  const color = value > 60 ? '#ff4d6d' : value > 30 ? '#9d7bff' : '#d4ff3a';
  return (
    <div className="relative w-[200px] h-[116px] mx-auto">
      <svg viewBox="0 0 200 116" className="w-full h-full">
        {Array.from({ length: 41 }).map((_, i) => {
          const a = Math.PI - (i / 40) * Math.PI;
          const r1 = 92, r2 = i % 5 === 0 ? 84 : 88;
          return <line key={i} x1={100 + r1 * Math.cos(a)} y1={100 - r1 * Math.sin(a)} x2={100 + r2 * Math.cos(a)} y2={100 - r2 * Math.sin(a)} stroke={i / 40 <= pct ? color : '#262b3a'} strokeWidth="1.5" />;
        })}
        <path d={`M ${100 - R} 100 A ${R} ${R} 0 0 1 ${100 + R} 100`} fill="none" stroke="#262b3a" strokeWidth="10" />
        <path d={`M ${100 - R} 100 A ${R} ${R} 0 0 1 ${100 + R} 100`} fill="none" stroke={color} strokeWidth="10" strokeDasharray={`${C * pct} ${C}`} style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="display text-6xl leading-none" style={{ color }}>{loading ? '··' : value}</div>
      </div>
    </div>
  );
};

interface Props {
  location: LocationInfo;
  analysis: AnalysisResponse | null;
  loading: boolean;
  isWatched: boolean;
  onToggleWatch: () => void;
  onShare: () => void;
  onExportJson: () => void;
  watchlist: WatchItem[];
  onPickWatch: (w: WatchItem) => void;
  onRemoveWatch: (w: WatchItem) => void;
}

export const SitePanel: React.FC<Props> = (p) => {
  const idx = changeIndex(p.analysis);
  const cls = classify(p.analysis);
  const cv = p.analysis?.cv_results;

  return (
    <div className="flex flex-col gap-4">
      <section className="plate p-5">
        <div className="flex items-center justify-between">
          <span className="label">Change index</span>
          <span className="label">0 — 100</span>
        </div>
        <div className="mt-3"><Gauge value={idx} loading={p.loading} /></div>
        <div className="text-center mt-2">
          <div className={`display italic text-2xl ${cls.tone}`}>{p.loading ? 'Scanning terrain…' : cls.label}</div>
        </div>

        <div className="grid grid-cols-3 gap-px bg-line mt-5 border border-line">
          {[
            { k: 'Surface Δ', v: cv ? `${cv.overall_change_pct}%` : '—' },
            { k: 'Area', v: cv ? `${cv.changed_area_km2} km²` : '—' },
            { k: 'SSIM', v: cv ? cv.structural_similarity.toFixed(3) : '—' },
          ].map((s) => (
            <div key={s.k} className="bg-ink-2 p-2.5">
              <div className="label !text-[9px]">{s.k}</div>
              <div className="font-mono text-sm font-bold mt-0.5">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5 mt-4">
          <button className={`btn justify-center ${p.isWatched ? '!border-lichen !text-lichen' : ''}`} onClick={p.onToggleWatch}>
            {p.isWatched ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            {p.isWatched ? 'Watching' : 'Watch'}
          </button>
          <button className="btn justify-center" onClick={p.onShare}><Link2 className="w-3.5 h-3.5" />Share</button>
          <button className="btn justify-center" onClick={p.onExportJson} disabled={!p.analysis}><Braces className="w-3.5 h-3.5" />JSON</button>
        </div>
      </section>

      <section className="plate p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="label flex items-center gap-1.5"><Eye className="w-3 h-3 text-lichen" />Watchlist</span>
          <span className="font-mono text-[10px] text-mute">{p.watchlist.length} sites</span>
        </div>
        {p.watchlist.length === 0 ? (
          <p className="text-xs text-mute leading-relaxed">Pin sites you care about. They're kept in this browser with their last Change Index so you can spot drift.</p>
        ) : (
          <ul className="divide-y divide-line -mx-1 max-h-48 overflow-y-auto">
            {p.watchlist.map((w) => (
              <li key={`${w.lat},${w.lon}`} className="group flex items-center gap-2 px-1 py-1.5">
                <button className="flex-1 text-left min-w-0 cursor-pointer" onClick={() => p.onPickWatch(w)}>
                  <div className="text-xs truncate group-hover:text-signal">{w.name}</div>
                  <div className="font-mono text-[10px] text-mute">{w.lat.toFixed(3)}, {w.lon.toFixed(3)}</div>
                </button>
                {w.lastIndex !== undefined && <span className="font-mono text-xs text-bone-dim">{w.lastIndex}</span>}
                <button className="opacity-0 group-hover:opacity-100 text-mute hover:text-alarm cursor-pointer" onClick={() => p.onRemoveWatch(w)}><X className="w-3.5 h-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
