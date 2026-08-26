import React, { useState } from 'react';
import { Globe, Search, Calendar, ShieldAlert, Sparkles, Activity, FileText } from 'lucide-react';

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
}

export const Navbar: React.FC<NavbarProps> = ({
  onSearch,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  isDisasterMode,
  onToggleDisasterMode,
  onOpenBriefing,
  onOpenFeed,
  onOpenReport
}) => {
  const [query, setQuery] = useState('Bengaluru');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 animate-pulse-glow">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 bg-clip-text text-transparent">
                TERRALENS AI
              </h1>
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Earth Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-400">Global Change Detection Engine</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search location (e.g. Bengaluru, Amazon, Dubai, Tokyo)..."
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl pl-9 pr-24 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-medium text-xs rounded-lg transition-colors"
            >
              Inspect
            </button>
          </div>
        </form>

        {/* Date Range Selector */}
        <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800 text-xs">
          <Calendar className="w-3.5 h-3.5 text-cyan-400 ml-1" />
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">From:</span>
            <input
              type="month"
              value={fromDate}
              onChange={(e) => onFromDateChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>
          <span className="text-slate-600">→</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">To:</span>
            <input
              type="month"
              value={toDate}
              onChange={(e) => onToDateChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Disaster Mode Toggle */}
          <button
            onClick={onToggleDisasterMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              isDisasterMode
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-lg shadow-rose-500/20'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Disaster Mode</span>
          </button>

          {/* Daily Earth Briefing */}
          <button
            onClick={onOpenBriefing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 hover:bg-slate-800 text-cyan-400 border border-slate-800 rounded-xl text-xs font-medium transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Briefing</span>
          </button>

          {/* Global Feed */}
          <button
            onClick={onOpenFeed}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 hover:bg-slate-800 text-amber-400 border border-slate-800 rounded-xl text-xs font-medium transition-colors"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Earth Feed</span>
          </button>

          {/* PDF Report Export */}
          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>

      </div>
    </header>
  );
};
