import React, { useEffect, useState } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { TimelineResponse } from '../types';

export const EarthTimeline: React.FC<{ timelineData: TimelineResponse | null; isLoading: boolean }> = ({ timelineData, isLoading }) => {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1200);
  const frames = timelineData?.timeline_frames ?? [];
  const cur = frames[i];

  useEffect(() => { setI(0); }, [timelineData]);
  useEffect(() => {
    if (!playing || !frames.length) return;
    const t = setInterval(() => setI((p) => (p + 1) % frames.length), rate);
    return () => clearInterval(t);
  }, [playing, frames.length, rate]);

  return (
    <section className="plate p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <div className="label">03 · Deep time</div>
          <h2 className="display text-3xl leading-none mt-1">A site, <span className="italic text-lichen">year by year</span></h2>
        </div>
        <div className="flex items-center gap-2">
          <select value={rate} onChange={(e) => setRate(+e.target.value)} className="field !py-1 font-mono">
            <option value={2000}>0.5×</option><option value={1200}>1×</option><option value={600}>2×</option><option value={300}>4×</option>
          </select>
          <button className="btn-signal" disabled={!frames.length} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}{playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      {isLoading || !cur ? (
        <div className="relative h-64 border border-line grid place-items-center scanline overflow-hidden">
          <div className="display italic text-xl text-bone-dim">{isLoading ? 'Stacking 2018 → 2026 imagery…' : 'No timeline loaded'}</div>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="md:col-span-3 relative aspect-[4/3] border border-line overflow-hidden bg-ink">
              {frames.map((f, k) => (
                <img key={f.year} src={f.image_base64} alt={String(f.year)} className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0 }} />
              ))}
              <div className="absolute bottom-0 left-0 p-3">
                <div className="display text-7xl leading-none text-bone drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]">{cur.year}</div>
              </div>
              <a href={cur.image_base64} download={`terralens_${cur.year}.png`} className="absolute top-2 right-2 btn !bg-ink/80" title="Download frame"><Download className="w-3.5 h-3.5" /></a>
            </div>
            <div className="md:col-span-2 flex flex-col">
              <div className="label">Observed milestone</div>
              <p key={cur.year} className="display text-2xl leading-snug mt-2 rise">“{cur.milestone}”</p>
              <div className="mt-auto pt-4 font-mono text-[10px] text-mute space-y-1">
                <div>SITE · {timelineData?.location.name}</div>
                <div>FRAME {String(i + 1).padStart(2, '0')} / {String(frames.length).padStart(2, '0')} · {cur.date}</div>
              </div>
            </div>
          </div>

          {/* filmstrip */}
          <div className="mt-4 flex items-center gap-2">
            <button className="btn !px-1.5" onClick={() => setI((p) => Math.max(0, p - 1))}><ChevronLeft className="w-4 h-4" /></button>
            <div className="flex-1 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${frames.length}, minmax(0,1fr))` }}>
              {frames.map((f, k) => (
                <button key={f.year} onClick={() => { setI(k); setPlaying(false); }} className={`group relative aspect-square overflow-hidden border cursor-pointer transition ${k === i ? 'border-signal ring-1 ring-signal' : 'border-line opacity-60 hover:opacity-100'}`}>
                  <img src={f.image_base64} alt="" className="w-full h-full object-cover" />
                  <span className={`absolute bottom-0 inset-x-0 font-mono text-[9px] text-center py-0.5 ${k === i ? 'bg-signal text-ink font-bold' : 'bg-ink/80 text-bone-dim'}`}>{f.year}</span>
                </button>
              ))}
            </div>
            <button className="btn !px-1.5" onClick={() => setI((p) => Math.min(frames.length - 1, p + 1))}><ChevronRight className="w-4 h-4" /></button>
          </div>
        </>
      )}
    </section>
  );
};
