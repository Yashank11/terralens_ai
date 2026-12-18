import React, { useEffect, useRef, useState } from 'react';
import type { CVResults } from '../types';

type Mode = 'swipe' | 'lens' | 'split' | 'blink';

interface Props {
  beforeImg: string;
  afterImg: string;
  cvResults: CVResults | null;
  fromDate: string;
  toDate: string;
  loading: boolean;
}

const Tag: React.FC<{ children: React.ReactNode; tone: 'before' | 'after'; className?: string }> = ({ children, tone, className = '' }) => (
  <div className={`absolute font-mono text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-[2px] ${tone === 'before' ? 'bg-bone text-ink' : 'bg-signal text-ink'} ${className}`}>{children}</div>
);

export const ComparisonViewer: React.FC<Props> = ({ beforeImg, afterImg, cvResults, fromDate, toDate, loading }) => {
  const [mode, setMode] = useState<Mode>('swipe');
  const [pos, setPos] = useState(50);
  const [lens, setLens] = useState({ x: 50, y: 50 });
  const [lensSize, setLensSize] = useState(160);
  const [mask, setMask] = useState(false);
  const [boxes, setBoxes] = useState(true);
  const [blinkB, setBlinkB] = useState(true);
  const [speed, setSpeed] = useState(700);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (mode !== 'blink') return;
    const t = setInterval(() => setBlinkB((b) => !b), speed);
    return () => clearInterval(t);
  }, [mode, speed]);

  // keyboard nudging for swipe
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (mode !== 'swipe' || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === '[') setPos((p) => Math.max(0, p - 5));
      if (e.key === ']') setPos((p) => Math.min(100, p + 5));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [mode]);

  const after = mask && cvResults?.change_mask_base64 ? cvResults.change_mask_base64 : afterImg;

  const onPointer = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    if (mode === 'lens') setLens({ x, y });
    if (mode === 'swipe' && dragging.current) setPos(Math.max(0, Math.min(100, x)));
  };

  const Boxes = () => boxes && cvResults ? (
    <>
      {cvResults.events.map((ev) => (
        <div key={ev.id} className="absolute border border-lichen pointer-events-none" style={{ left: `${(ev.bbox[0] / 512) * 100}%`, top: `${(ev.bbox[1] / 512) * 100}%`, width: `${(ev.bbox[2] / 512) * 100}%`, height: `${(ev.bbox[3] / 512) * 100}%`, boxShadow: '0 0 12px rgba(212, 255, 58,.5)' }}>
          <span className="absolute -top-4 left-0 font-mono text-[9px] bg-lichen text-ink px-1 whitespace-nowrap">{ev.category} · {Math.round(ev.confidence * (ev.confidence <= 1 ? 100 : 1))}%</span>
        </div>
      ))}
    </>
  ) : null;

  const empty = !beforeImg || !afterImg;

  return (
    <section className="plate p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <div className="label">02 · Temporal comparison</div>
          <h2 className="display text-3xl leading-none mt-1">Before <span className="italic text-signal">&amp;</span> after</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg">
            {(['swipe', 'lens', 'split', 'blink'] as Mode[]).map((m) => (
              <button key={m} data-on={mode === m} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
          <div className="seg">
            <button data-on={mask} onClick={() => setMask(!mask)}>Δ mask</button>
            <button data-on={boxes} onClick={() => setBoxes(!boxes)}>Events</button>
          </div>
        </div>
      </div>

      <div
        ref={ref}
        onPointerMove={onPointer}
        onPointerDown={(e) => { dragging.current = true; onPointer(e); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerLeave={() => { dragging.current = false; }}
        className={`relative w-full aspect-[16/10] md:aspect-[16/9] overflow-hidden bg-ink border border-line select-none touch-none ${mode === 'swipe' ? 'cursor-ew-resize' : mode === 'lens' ? 'cursor-none' : ''} ${loading ? 'scanline' : ''}`}
      >
        {empty ? (
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="display italic text-2xl text-bone-dim">{loading ? 'Acquiring imagery…' : 'No imagery yet'}</div>
              <div className="font-mono text-[10px] text-mute mt-2">Pick a site on the map or search for a place</div>
            </div>
          </div>
        ) : (
          <>
            {mode === 'swipe' && (
              <>
                <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                  <img src={beforeImg} alt="Before" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                </div>
                <div className="absolute inset-0"><Boxes /></div>
                <div className="absolute inset-y-0 w-px bg-signal" style={{ left: `${pos}%` }}>
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rotate-45 bg-signal border-2 border-ink grid place-items-center">
                    <span className="-rotate-45 font-mono text-[10px] font-bold text-ink">⇔</span>
                  </div>
                </div>
                <Tag tone="before" className="top-3 left-3">T₀ · {fromDate}</Tag>
                <Tag tone="after" className="top-3 right-3">T₁ · {toDate}</Tag>
              </>
            )}

            {mode === 'lens' && (
              <>
                <img src={beforeImg} alt="Before" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                <div
                  className="absolute inset-0"
                  style={{ clipPath: `circle(${lensSize / 2}px at ${lens.x}% ${lens.y}%)` }}
                >
                  <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                  <Boxes />
                </div>
                <div className="absolute pointer-events-none rounded-full border-2 border-signal" style={{ left: `calc(${lens.x}% - ${lensSize / 2}px)`, top: `calc(${lens.y}% - ${lensSize / 2}px)`, width: lensSize, height: lensSize, boxShadow: '0 0 0 4000px rgba(10, 12, 18,.25), 0 0 30px rgba(157, 123, 255,.5)' }}>
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] bg-signal text-ink px-1.5 font-bold whitespace-nowrap">T₁ {toDate}</span>
                </div>
                <Tag tone="before" className="top-3 left-3">Base · T₀ {fromDate}</Tag>
                <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-ink/85 border border-line px-2 py-1 font-mono text-[10px]">
                  Lens <input type="range" className="track w-20" min={80} max={320} value={lensSize} onChange={(e) => setLensSize(+e.target.value)} />
                </div>
              </>
            )}

            {mode === 'split' && (
              <div className="absolute inset-0 grid grid-cols-2 gap-px bg-line">
                <div className="relative overflow-hidden"><img src={beforeImg} alt="Before" className="w-full h-full object-cover" /><Tag tone="before" className="top-3 left-3">T₀ · {fromDate}</Tag></div>
                <div className="relative overflow-hidden"><img src={after} alt="After" className="w-full h-full object-cover" /><div className="absolute inset-0"><Boxes /></div><Tag tone="after" className="top-3 left-3">T₁ · {toDate}</Tag></div>
              </div>
            )}

            {mode === 'blink' && (
              <>
                <img src={blinkB ? beforeImg : after} alt="Blink" className="absolute inset-0 w-full h-full object-cover" />
                {!blinkB && <div className="absolute inset-0"><Boxes /></div>}
                <Tag tone={blinkB ? 'before' : 'after'} className="top-3 left-3">{blinkB ? `T₀ · ${fromDate}` : `T₁ · ${toDate}`}</Tag>
                <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-ink/85 border border-line px-2 py-1 font-mono text-[10px]">
                  Rate <input type="range" className="track w-20" min={150} max={1500} step={50} value={speed} onChange={(e) => setSpeed(+e.target.value)} /> {speed}ms
                </div>
              </>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 font-mono text-[10px] text-mute">
        <span>{mode === 'swipe' ? 'Drag to swipe · [ ] to nudge' : mode === 'lens' ? 'Move the lens to peek into T₁' : mode === 'blink' ? 'Blink comparison: your eye catches the motion' : 'Side-by-side'}</span>
        {cvResults && (
          <span className="text-bone-dim">
            {cvResults.events.length} change clusters · {cvResults.object_detection.new_structures_detected} new structures · {cvResults.object_detection.road_corridors_detected} road segments
          </span>
        )}
      </div>
    </section>
  );
};
