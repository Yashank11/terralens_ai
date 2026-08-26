import React, { useState, useEffect } from 'react';
import { Sliders, Columns, RefreshCw, Eye, Sparkles } from 'lucide-react';
import type { CVResults } from '../types';

interface ComparisonViewerProps {
  beforeImg: string;
  afterImg: string;
  cvResults: CVResults | null;
  fromDate: string;
  toDate: string;
}

export const ComparisonViewer: React.FC<ComparisonViewerProps> = ({
  beforeImg,
  afterImg,
  cvResults,
  fromDate,
  toDate
}) => {
  const [mode, setMode] = useState<'slider' | 'side' | 'flicker'>('slider');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [showMask, setShowMask] = useState<boolean>(true);
  const [flickerState, setFlickerState] = useState<'before' | 'after'>('before');
  const [flickerSpeed, setFlickerSpeed] = useState<number>(600);

  useEffect(() => {
    if (mode !== 'flicker') return;
    const interval = setInterval(() => {
      setFlickerState((prev) => (prev === 'before' ? 'after' : 'before'));
    }, flickerSpeed);
    return () => clearInterval(interval);
  }, [mode, flickerSpeed]);

  const activeAfterImage = (showMask && cvResults?.change_mask_base64) ? cvResults.change_mask_base64 : afterImg;

  return (
    <div className="flex flex-col gap-3 glass-panel p-4 rounded-2xl border border-slate-800">
      
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-slate-100">SATELLITE CHANGE COMPARISON</h2>
        </div>

        {/* View Mode Buttons */}
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setMode('slider')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
              mode === 'slider' ? 'bg-cyan-500/20 text-cyan-300 font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Slider</span>
          </button>

          <button
            onClick={() => setMode('side')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
              mode === 'side' ? 'bg-cyan-500/20 text-cyan-300 font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>

          <button
            onClick={() => setMode('flicker')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
              mode === 'flicker' ? 'bg-cyan-500/20 text-cyan-300 font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Flicker</span>
          </button>
        </div>

        {/* Change Mask Toggle */}
        <button
          onClick={() => setShowMask(!showMask)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
            showMask
              ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 shadow-sm shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Neon Mask: {showMask ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Main View Area */}
      <div className="relative w-full h-[360px] rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
        
        {/* MODE 1: SLIDER SPLIT SCREEN */}
        {mode === 'slider' && (
          <div className="relative w-full h-full select-none">
            <img
              src={activeAfterImage}
              alt="After Satellite Snapshot"
              className="absolute inset-0 w-full h-full object-cover"
            />

            <div
              className="absolute inset-0 overflow-hidden border-r-2 border-cyan-400 shadow-2xl"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={beforeImg}
                alt="Before Satellite Snapshot"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%', height: '100%' }}
              />
              <div className="absolute top-3 left-3 bg-slate-950/80 text-cyan-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-cyan-500/30">
                BEFORE ({fromDate})
              </div>
            </div>

            <div className="absolute top-3 right-3 bg-slate-950/80 text-rose-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-rose-500/30">
              AFTER ({toDate})
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
        )}

        {/* MODE 2: SIDE-BY-SIDE */}
        {mode === 'side' && (
          <div className="grid grid-cols-2 w-full h-full gap-1 p-1 bg-slate-950">
            <div className="relative w-full h-full rounded-lg overflow-hidden border border-slate-800">
              <img src={beforeImg} alt="Before" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-slate-950/80 text-cyan-300 text-[10px] font-bold px-2 py-0.5 rounded border border-cyan-500/30">
                BEFORE ({fromDate})
              </div>
            </div>
            <div className="relative w-full h-full rounded-lg overflow-hidden border border-slate-800">
              <img src={activeAfterImage} alt="After" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-slate-950/80 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-500/30">
                AFTER ({toDate})
              </div>
            </div>
          </div>
        )}

        {/* MODE 3: FLICKER TOGGLE */}
        {mode === 'flicker' && (
          <div className="relative w-full h-full">
            <img
              src={flickerState === 'before' ? beforeImg : activeAfterImage}
              alt="Flicker Snapshot"
              className="w-full h-full object-cover transition-opacity duration-150"
            />
            <div className="absolute top-3 left-3 bg-slate-950/90 text-slate-100 text-xs font-bold px-3 py-1 rounded-xl border border-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span>FLICKERING SNAPSHOT: {flickerState === 'before' ? `BEFORE (${fromDate})` : `AFTER (${toDate})`}</span>
            </div>

            <div className="absolute bottom-3 right-3 bg-slate-950/90 p-2 rounded-xl border border-slate-800 text-[10px] flex items-center gap-2 text-slate-300">
              <span>Speed:</span>
              <input
                type="range"
                min="200"
                max="1200"
                step="100"
                value={flickerSpeed}
                onChange={(e) => setFlickerSpeed(Number(e.target.value))}
                className="w-20 accent-cyan-400"
              />
              <span>{flickerSpeed}ms</span>
            </div>
          </div>
        )}
      </div>

      {/* Summary Footer */}
      {cvResults && (
        <div className="flex flex-wrap items-center justify-between text-xs bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-400">Total Surface Delta: </span>
              <span className="font-bold text-cyan-400">{cvResults.overall_change_pct}%</span>
              <span className="text-slate-400"> ({cvResults.changed_area_km2} km²)</span>
            </div>
            <div>
              <span className="text-slate-400">SSIM Index: </span>
              <span className="font-semibold text-slate-200">{cvResults.structural_similarity}</span>
            </div>
          </div>
          <div className="text-slate-400">
            Detected Events: <span className="text-amber-400 font-bold">{cvResults.events.length} clusters</span>
          </div>
        </div>
      )}
    </div>
  );
};
