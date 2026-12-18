import React from 'react';
import { X, MapPin } from 'lucide-react';
import type { ChangeFeedItem, LeaderboardItem, DailyBriefing } from '../types';

export const toFeed = (l: LeaderboardItem): ChangeFeedItem => ({
  id: 1000 + l.rank, title: l.type, location: l.region, lat: l.lat, lon: l.lon, change_pct: l.change_pct,
  category: l.type, severity: 'High', detected_date: '', description: l.trend,
});

export const Leaderboard: React.FC<{ items: LeaderboardItem[]; onSelect: (i: ChangeFeedItem) => void }> = ({ items, onSelect }) => {
  const max = Math.max(...items.map((i) => i.change_pct), 1);
  return (
    <section className="plate p-4 md:p-5">
      <div className="label">06 · Global ranking</div>
      <h2 className="display text-3xl leading-none mt-1 mb-4">Most changed <span className="italic text-ochre">places</span></h2>
      <ol className="space-y-1">
        {items.map((it) => (
          <li key={it.rank}>
            <button onClick={() => onSelect(toFeed(it))} className="group w-full text-left grid grid-cols-[2.2rem_1fr_auto] items-center gap-3 py-2 border-b border-line last:border-0 cursor-pointer">
              <span className={`display text-3xl leading-none ${it.rank === 1 ? 'text-signal' : 'text-mute group-hover:text-bone'}`}>{String(it.rank).padStart(2, '0')}</span>
              <span className="min-w-0">
                <span className="block text-sm truncate group-hover:text-signal transition-colors">{it.region}</span>
                <span className="block h-[3px] bg-line mt-1.5"><span className="block h-full bg-ochre group-hover:bg-signal transition-all" style={{ width: `${(it.change_pct / max) * 100}%` }} /></span>
                <span className="block font-mono text-[10px] text-mute mt-1">{it.type} · {it.trend}</span>
              </span>
              <span className="font-mono text-sm font-bold">{it.change_pct}%</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
};

const Modal: React.FC<{ onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ onClose, children, wide }) => (
  <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-ink/80 backdrop-blur-sm" onClick={onClose}>
    <div className={`plate rise w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[88vh] overflow-y-auto p-6 !bg-ink-2`} onClick={(e) => e.stopPropagation()}>
      <button onClick={onClose} className="absolute top-4 right-4 text-mute hover:text-bone cursor-pointer"><X className="w-5 h-5" /></button>
      {children}
    </div>
  </div>
);

export const BriefingModal: React.FC<{ b: DailyBriefing | null; onClose: () => void }> = ({ b, onClose }) => (
  <Modal onClose={onClose}>
    <div className="label">Daily briefing · {b?.date ?? '—'}</div>
    <h2 className="display text-4xl leading-none mt-1">The Earth, <span className="italic text-lichen">today</span></h2>
    {b && (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-line border border-line mt-5">
        {[
          { k: 'Regions watched', v: b.regions_monitored.toLocaleString(), c: '' },
          { k: 'Significant', v: b.significant_changes_detected, c: 'text-signal' },
          { k: 'Vegetation loss', v: b.vegetation_loss_events, c: 'text-alarm' },
          { k: 'Urban growth', v: b.urban_growth_events, c: 'text-ochre' },
        ].map((s) => (
          <div key={s.k} className="bg-ink p-3"><div className={`display text-3xl leading-none ${s.c}`}>{s.v}</div><div className="label !text-[9px] mt-1">{s.k}</div></div>
        ))}
      </div>
    )}
    <div className="mt-5 text-sm leading-relaxed text-bone-dim whitespace-pre-line border-l-2 border-signal pl-4">{b?.briefing_summary ?? 'Loading…'}</div>
    <div className="font-mono text-[10px] text-mute mt-4 text-right">engine · {b?.ai_engine ?? '—'}</div>
  </Modal>
);

export const FeedModal: React.FC<{ items: ChangeFeedItem[]; onSelect: (i: ChangeFeedItem) => void; onClose: () => void }> = ({ items, onSelect, onClose }) => {
  const [cat, setCat] = React.useState('All');
  const cats = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const shown = cat === 'All' ? items : items.filter((i) => i.category === cat);
  return (
    <Modal onClose={onClose} wide>
      <div className="label">Live anomaly feed</div>
      <h2 className="display text-4xl leading-none mt-1">Signals from <span className="italic text-ochre">orbit</span></h2>
      <div className="flex flex-wrap gap-1.5 mt-4">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`text-[11px] font-mono px-2 py-1 border rounded-[3px] cursor-pointer ${cat === c ? 'bg-bone text-ink border-bone' : 'border-line text-bone-dim hover:text-bone'}`}>{c}</button>
        ))}
      </div>
      <div className="mt-4 divide-y divide-line">
        {shown.map((it) => (
          <button key={it.id} onClick={() => { onSelect(it); onClose(); }} className="group w-full text-left py-3 grid grid-cols-[4rem_1fr] gap-4 cursor-pointer">
            <div className="display text-3xl leading-none text-ochre group-hover:text-signal">{it.change_pct}<span className="text-base">%</span></div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold group-hover:text-signal">{it.title}</span>
                <span className="font-mono text-[9px] border border-line px-1 text-bone-dim">{it.severity}</span>
              </div>
              <div className="font-mono text-[10px] text-mute mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{it.location} · {it.detected_date}</div>
              <p className="text-xs text-bone-dim mt-1">{it.description}</p>
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
};

export { Modal };
