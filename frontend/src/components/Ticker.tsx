import React from 'react';
import type { ChangeFeedItem } from '../types';

const strip = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim();

export const Ticker: React.FC<{ items: ChangeFeedItem[]; onSelect: (i: ChangeFeedItem) => void }> = ({ items, onSelect }) => {
  if (!items.length) return null;
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="relative z-10 border-b border-line bg-ink-2/80 overflow-hidden h-8 flex items-center">
      <div className="shrink-0 h-full flex items-center gap-2 px-3 bg-signal text-ink font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-ink animate-pulse" /> Live
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="marquee flex w-max gap-10 pl-6">
          {loop.map((it, i) => (
            <button key={i} onClick={() => onSelect(it)} className="flex items-center gap-2 text-[11px] whitespace-nowrap text-bone-dim hover:text-bone cursor-pointer">
              <span className={`font-mono font-bold ${it.severity.includes('High') || it.severity.includes('Critical') ? 'text-alarm' : 'text-ochre'}`}>
                ▲ {it.change_pct}%
              </span>
              <span className="text-bone">{strip(it.title)}</span>
              <span className="text-mute">/ {it.location}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
