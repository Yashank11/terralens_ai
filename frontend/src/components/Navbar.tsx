import React, { useState } from 'react';
import { Search, ShieldAlert, Sparkles, Radio, FileDown, Command } from 'lucide-react';
import { Monogram } from './About';
import { CREATOR } from '../config/creator';

interface NavbarProps {
  onSearch: (query: string) => void;
  fromDate: string;
  toDate: string;
  onFromDateChange: (val: string) => void;
  onToDateChange: (val: string) => void;
  isDisasterMode: boolean;
  onToggleDisasterMode: () => void;
  onOpenBriefing: () => void;
  onOpenFeed: () => void;
  onOpenReport: () => void;
  onOpenPalette: () => void;
  onOpenAbout: () => void;
  isSearching: boolean;
}

export const LensMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden>
    <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
    <path d="M9 24c4-3 7 1 11-1s6-5 11-3" fill="none" stroke="#d4ff3a" strokeWidth="1.5" />
    <path d="M10 17c4-2 6 1 10-1s7-4 10-2" fill="none" stroke="#5cc8ff" strokeWidth="1" opacity=".8" />
    <circle cx="20" cy="20" r="2.5" fill="#9d7bff" />
    <path d="M20 1v5M20 34v5M1 20h5M34 20h5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = (p) => {
  const [query, setQuery] = useState('');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="max-w-[1500px] mx-auto px-4 md:px-6 h-16 flex items-center gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <LensMark className="w-9 h-9 text-bone" />
          <div className="leading-none">
            <div className="text-[22px] tracking-tight font-extrabold">
              Terra<span className="display italic font-normal text-signal">lens</span>
            </div>
            <div className="label !text-[9px] mt-1">Earth Change Observatory</div>
          </div>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); if (query.trim()) p.onSearch(query.trim()); }}
          className="flex-1 max-w-lg hidden md:block"
        >
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mute group-focus-within:text-signal" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Survey any place on Earth: Lagos, Rondônia, Aral Sea…"
              className="field w-full !pl-9 !pr-28 !py-2 !text-sm"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <button type="button" onClick={p.onOpenPalette} className="hidden lg:flex items-center gap-0.5 font-mono text-[10px] text-mute border border-line rounded px-1.5 py-0.5 hover:text-bone cursor-pointer">
                <Command className="w-3 h-3" />K
              </button>
              <button type="submit" className="btn-signal !py-1 !px-2.5" disabled={p.isSearching}>
                {p.isSearching ? '…' : 'Survey'}
              </button>
            </div>
          </div>
        </form>

        <div className="hidden xl:flex items-center gap-2 font-mono text-[11px]">
          <span className="label">T₀</span>
          <input type="month" min="2000-01" max="2026-12" value={p.fromDate} onChange={(e) => p.onFromDateChange(e.target.value)} className="field !py-1 !font-mono" />
          <span className="text-signal">⟶</span>
          <span className="label">T₁</span>
          <input type="month" min="2000-01" max="2026-12" value={p.toDate} onChange={(e) => p.onToDateChange(e.target.value)} className="field !py-1 !font-mono" />
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            onClick={p.onToggleDisasterMode}
            className={`btn ${p.isDisasterMode ? '!border-alarm !text-alarm !bg-alarm/10' : ''}`}
            title="Highlight hazard anomalies"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Hazard</span>
          </button>
          <button onClick={p.onOpenBriefing} className="btn" title="Daily AI briefing">
            <Sparkles className="w-3.5 h-3.5 text-lichen" />
            <span className="hidden lg:inline">Briefing</span>
          </button>
          <button onClick={p.onOpenFeed} className="btn" title="Live anomaly feed">
            <Radio className="w-3.5 h-3.5 text-ochre" />
            <span className="hidden lg:inline">Feed</span>
          </button>
          <button onClick={p.onOpenReport} className="btn-signal">
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dossier</span>
          </button>
          <button onClick={p.onOpenAbout} className="ml-1 cursor-pointer rounded-full hover:scale-105 transition" title={`About the creator: ${CREATOR.name}`}>
            <Monogram size={32} />
          </button>
        </div>
      </div>

      {/* compact date row for smaller screens */}
      <div className="xl:hidden border-t border-line px-4 py-2 flex items-center gap-2 font-mono text-[11px] overflow-x-auto">
        <button onClick={p.onOpenPalette} className="btn md:hidden"><Search className="w-3.5 h-3.5" />Search</button>
        <span className="label">T₀</span>
        <input type="month" value={p.fromDate} onChange={(e) => p.onFromDateChange(e.target.value)} className="field !py-1" />
        <span className="text-signal">⟶</span>
        <span className="label">T₁</span>
        <input type="month" value={p.toDate} onChange={(e) => p.onToDateChange(e.target.value)} className="field !py-1" />
      </div>
    </header>
  );
};
