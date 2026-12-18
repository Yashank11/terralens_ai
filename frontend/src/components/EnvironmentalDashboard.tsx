import React from 'react';
import { Trees, Droplets, Building2 } from 'lucide-react';
import type { CVResults } from '../types';

const Row: React.FC<{ icon: React.ReactNode; name: string; idx: string; before: number; after: number; delta: number; color: string; goodUp: boolean }> = ({ icon, name, idx, before, after, delta, color, goodUp }) => {
  const max = Math.max(before, after, 1);
  const scale = Math.min(100, max * 1.25);
  const lo = (Math.min(before, after) / scale) * 100;
  const hi = (Math.max(before, after) / scale) * 100;
  const up = delta >= 0;
  const good = up === goodUp;
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span style={{ color }}>{icon}</span>
          <span className="text-sm font-semibold">{name}</span>
          <span className="label !text-[9px]">{idx}</span>
        </div>
        <span className={`font-mono text-sm font-bold ${Math.abs(delta) < 0.5 ? 'text-bone-dim' : good ? 'text-lichen' : 'text-alarm'}`}>
          {up ? '+' : ''}{delta}%
        </span>
      </div>
      {/* dumbbell */}
      <div className="relative h-6 mt-2">
        <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
        {[0, 25, 50, 75, 100].map((t) => <div key={t} className="absolute top-1/2 -translate-y-1/2 w-px h-2 bg-line" style={{ left: `${t}%` }} />)}
        <div className="absolute top-1/2 -translate-y-1/2 h-[3px]" style={{ left: `${lo}%`, width: `${Math.max(hi - lo, 0.5)}%`, background: color, transition: 'all 1s' }} />
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 bg-ink" style={{ left: `${(before / scale) * 100}%`, borderColor: '#9b9bb0', transition: 'all 1s' }} title={`T₀ ${before}%`} />
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-ink" style={{ left: `${(after / scale) * 100}%`, background: color, transition: 'all 1s' }} title={`T₁ ${after}%`} />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-mute">
        <span>T₀ {before}% cover</span><span>T₁ {after}% cover</span>
      </div>
    </div>
  );
};

export const EnvironmentalDashboard: React.FC<{ cvResults: CVResults | null }> = ({ cvResults }) => {
  const e = cvResults?.environmental_metrics;
  const o = cvResults?.object_detection;
  return (
    <section className="plate p-4 md:p-5">
      <div className="label">04 · Spectral indices</div>
      <h2 className="display text-3xl leading-none mt-1 mb-4">What the <span className="italic text-tide">light</span> says</h2>
      {!e || !o ? (
        <p className="text-xs text-mute">Survey a site to compute NDVI / NDWI / NDBI deltas.</p>
      ) : (
        <>
          <div className="divide-y divide-line">
            <Row icon={<Trees className="w-4 h-4" />} name="Vegetation" idx="NDVI" before={e.vegetation_pct_before} after={e.vegetation_pct_after} delta={e.vegetation_delta_pct} color="#d4ff3a" goodUp />
            <Row icon={<Droplets className="w-4 h-4" />} name="Surface water" idx="NDWI" before={e.water_pct_before} after={e.water_pct_after} delta={e.water_delta_pct} color="#5cc8ff" goodUp />
            <Row icon={<Building2 className="w-4 h-4" />} name="Built-up" idx="NDBI" before={e.builtup_pct_before} after={e.builtup_pct_after} delta={e.builtup_delta_pct} color="#9d7bff" goodUp={false} />
          </div>
          <div className="grid grid-cols-3 gap-px bg-line border border-line mt-5">
            {[
              { k: 'New structures', v: o.new_structures_detected },
              { k: 'Road segments', v: o.road_corridors_detected },
              { k: 'Change clusters', v: o.total_change_clusters },
            ].map((s) => (
              <div key={s.k} className="bg-ink-2 p-3">
                <div className="display text-4xl leading-none">{s.v}</div>
                <div className="label !text-[9px] mt-1">{s.k}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
