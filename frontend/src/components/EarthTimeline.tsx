import React, { useState } from 'react';
import { Clock, Play, Pause, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import type { TimelineResponse, TimelineFrame } from '../types';

interface EarthTimelineProps {
  timelineData: TimelineResponse | null;
  isLoading: boolean;
}

export const EarthTimeline: React.FC<EarthTimelineProps> = ({ timelineData, isLoading }) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const frames: TimelineFrame[] = timelineData?.timeline_frames || [];
  const currentFrame = frames[selectedIdx];

  React.useEffect(() => {
    if (!isPlaying || frames.length === 0) return;
    const timer = setInterval(() => {
      setSelectedIdx((prev) => (prev + 1) % frames.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying, frames.length]);

  if (isLoading) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-center gap-3 text-slate-400 text-sm">
        <Clock className="w-5 h-5 text-cyan-400 animate-spin" />
        <span>Synthesizing Multi-Year Earth Timeline Stack (2018–2026)...</span>
      </div>
    );
  }

  if (frames.length === 0) {
    return null;
  }

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col gap-4">
      
      {/* Timeline Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-bold text-slate-100">EARTH TIMELINE (2018 ➔ 2026)</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1 bg-cyan-600/20 text-cyan-400 hover:bg-cyan-600/30 border border-cyan-500/30 rounded-xl text-xs font-semibold transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Story' : 'Play Evolution'}</span>
          </button>
        </div>
      </div>

      {/* Snapshot Preview & Event Story Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-3 rounded-xl border border-slate-800 items-center">
        <div className="relative w-full h-44 rounded-lg overflow-hidden border border-slate-800 md:col-span-1">
          {currentFrame && (
            <>
              <img
                src={currentFrame.image_base64}
                alt={`Timeline ${currentFrame.year}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 bg-slate-950/90 text-cyan-300 font-bold text-xs px-2.5 py-0.5 rounded border border-cyan-500/30">
                {currentFrame.year}
              </div>
            </>
          )}
        </div>

        <div className="md:col-span-2 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>AI Landscape Evolution Milestone — {currentFrame?.year}</span>
          </div>
          <p className="text-sm text-slate-200 font-medium bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            "{currentFrame?.milestone}"
          </p>
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Location: {timelineData?.location.name}</span>
            <span>Frame {selectedIdx + 1} of {frames.length}</span>
          </div>
        </div>
      </div>

      {/* Interactive Timeline Track Control */}
      <div className="flex flex-col gap-2 pt-2">
        <div className="flex items-center justify-between text-xs text-slate-400 font-mono px-1">
          {frames.map((f, i) => (
            <span
              key={f.year}
              onClick={() => setSelectedIdx(i)}
              className={`cursor-pointer transition-all ${
                i === selectedIdx ? 'text-cyan-400 font-bold scale-110' : 'hover:text-slate-200'
              }`}
            >
              {f.year}
            </span>
          ))}
        </div>

        <div className="relative flex items-center">
          <button
            onClick={() => setSelectedIdx((prev) => Math.max(0, prev - 1))}
            className="p-1 text-slate-400 hover:text-slate-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <input
            type="range"
            min="0"
            max={frames.length - 1}
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />

          <button
            onClick={() => setSelectedIdx((prev) => Math.min(frames.length - 1, prev + 1))}
            className="p-1 text-slate-400 hover:text-slate-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
};
