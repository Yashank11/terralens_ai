import React from 'react';
import { Trees, Droplets, Building2, Box, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { CVResults } from '../types';

interface EnvironmentalDashboardProps {
  cvResults: CVResults | null;
}

export const EnvironmentalDashboard: React.FC<EnvironmentalDashboardProps> = ({ cvResults }) => {
  if (!cvResults) {
    return (
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 text-center text-slate-500 text-xs">
        No satellite analytics data loaded. Select a location to inspect metrics.
      </div>
    );
  }

  const env = cvResults.environmental_metrics;
  const obj = cvResults.object_detection;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100">ENVIRONMENTAL INTELLIGENCE & OBJECT METRICS</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">Pixel SSIM: {cvResults.structural_similarity}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Trees className="w-4 h-4" />
              <span>VEGETATION (NDVI)</span>
            </div>
            <div className={`flex items-center text-xs font-bold ${env.vegetation_delta_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {env.vegetation_delta_pct >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              <span>{env.vegetation_delta_pct}%</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between text-xs mt-1">
            <span className="text-slate-400">Before: <strong className="text-slate-200">{env.vegetation_pct_before}%</strong></span>
            <span className="text-slate-400">After: <strong className="text-slate-200">{env.vegetation_pct_after}%</strong></span>
          </div>

          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${env.vegetation_pct_after}%` }}></div>
          </div>
        </div>

        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
              <Droplets className="w-4 h-4" />
              <span>WATER BODIES (NDWI)</span>
            </div>
            <div className={`flex items-center text-xs font-bold ${env.water_delta_pct >= 0 ? 'text-blue-400' : 'text-amber-400'}`}>
              {env.water_delta_pct >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              <span>{env.water_delta_pct}%</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between text-xs mt-1">
            <span className="text-slate-400">Before: <strong className="text-slate-200">{env.water_pct_before}%</strong></span>
            <span className="text-slate-400">After: <strong className="text-slate-200">{env.water_pct_after}%</strong></span>
          </div>

          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${env.water_pct_after}%` }}></div>
          </div>
        </div>

        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <Building2 className="w-4 h-4" />
              <span>BUILT-UP AREA (NDBI)</span>
            </div>
            <div className="flex items-center text-xs font-bold text-cyan-400">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+{env.builtup_delta_pct}%</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between text-xs mt-1">
            <span className="text-slate-400">Before: <strong className="text-slate-200">{env.builtup_pct_before}%</strong></span>
            <span className="text-slate-400">After: <strong className="text-slate-200">{env.builtup_pct_after}%</strong></span>
          </div>

          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 rounded-full transition-all" style={{ width: `${env.builtup_pct_after}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-slate-200">OBJECT SEGMENTATION DETECTED:</span>
        </div>

        <div className="flex items-center gap-6 text-slate-300">
          <div>
            New Structures: <strong className="text-cyan-400">{obj.new_structures_detected} units</strong>
          </div>
          <div>
            Road Corridors: <strong className="text-cyan-400">{obj.road_corridors_detected} segments</strong>
          </div>
          <div>
            Spatial Clusters: <strong className="text-cyan-400">{obj.total_change_clusters} regions</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
