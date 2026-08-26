import React from 'react';
import { FileText, Download, X, Printer, ShieldCheck } from 'lucide-react';
import type { AnalysisResponse } from '../types';

interface ReportModalProps {
  analysis: AnalysisResponse | null;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ analysis, onClose }) => {
  if (!analysis) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleBackendPDFDownload = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/report/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `Investigation for ${analysis.location.name}`,
          location_name: analysis.location.name,
          from_date: analysis.timeframe.from,
          to_date: analysis.timeframe.to
        })
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `terralens_report_${analysis.location.name.toLowerCase().replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error('PDF Export Error:', e);
      alert('PDF download error. You can use Print PDF as fallback.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col gap-5 max-h-[90vh] overflow-y-auto print:max-w-none print:p-0 print:border-none">
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">AUTOMATED EARTH INTELLIGENCE REPORT</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={handleBackendPDFDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            <button onClick={onClose} className="text-slate-400 hover:text-slate-100 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Document Content */}
        <div id="pdf-report-content" className="bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col gap-4 text-xs text-slate-300 font-sans print:bg-white print:text-black">
          
          {/* Document Header */}
          <div className="border-b border-cyan-500/30 pb-3 flex justify-between items-start">
            <div>
              <h1 className="text-xl font-extrabold text-cyan-400 print:text-blue-700">TERRALENS AI — EARTH INTELLIGENCE REPORT</h1>
              <p className="text-slate-400 text-xs mt-0.5 print:text-gray-600">Global Physical World Change Assessment & Evidence Verification</p>
            </div>
            <div className="text-right text-[10px] text-slate-400 font-mono print:text-gray-500">
              <div>Generated: {new Date().toLocaleDateString()}</div>
              <div>ID: TL-{Math.floor(100000 + Math.random() * 900000)}</div>
            </div>
          </div>

          {/* Location & Time Summary Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-900/80 p-3 rounded-xl border border-slate-800 print:bg-gray-100">
            <div>
              <span className="text-[10px] text-slate-400 block print:text-gray-600">TARGET LOCATION</span>
              <strong className="text-slate-100 text-xs print:text-black">{analysis.location.name}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block print:text-gray-600">TIME WINDOW</span>
              <strong className="text-slate-100 text-xs print:text-black">{analysis.timeframe.from} ➔ {analysis.timeframe.to}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block print:text-gray-600">SURFACE CHANGE</span>
              <strong className="text-cyan-400 text-xs print:text-blue-600">{analysis.cv_results.overall_change_pct}% ({analysis.cv_results.changed_area_km2} km²)</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block print:text-gray-600">EVIDENCE CONFIDENCE</span>
              <strong className="text-emerald-400 text-xs print:text-green-600">{analysis.evidence_results.evidence_confidence_score}%</strong>
            </div>
          </div>

          {/* Visual Evidence Section */}
          <div className="space-y-2">
            <h3 className="font-bold text-cyan-400 text-xs uppercase tracking-wider print:text-blue-700">1. Satellite Evidence Snapshots</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-slate-800 rounded-lg overflow-hidden p-1 bg-slate-900">
                <img src={analysis.before_image_base64} alt="Before" className="w-full h-36 object-cover rounded" />
                <span className="text-[10px] text-slate-400 block text-center mt-1">BEFORE SNAPSHOT ({analysis.timeframe.from})</span>
              </div>
              <div className="border border-slate-800 rounded-lg overflow-hidden p-1 bg-slate-900">
                <img src={analysis.after_image_base64} alt="After" className="w-full h-36 object-cover rounded" />
                <span className="text-[10px] text-slate-400 block text-center mt-1">AFTER SNAPSHOT ({analysis.timeframe.to})</span>
              </div>
            </div>
          </div>

          {/* Environmental Metrics Table */}
          <div className="space-y-2">
            <h3 className="font-bold text-cyan-400 text-xs uppercase tracking-wider print:text-blue-700">2. Environmental & Object Metrics</h3>
            <table className="w-full border-collapse text-left border border-slate-800 rounded-lg overflow-hidden text-xs">
              <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800 print:bg-gray-200 print:text-black">
                <tr>
                  <th className="p-2">Indicator Metric</th>
                  <th className="p-2">Before Value</th>
                  <th className="p-2">After Value</th>
                  <th className="p-2">Observed Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300 print:divide-gray-300 print:text-black">
                <tr>
                  <td className="p-2">Vegetation Index (NDVI)</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.vegetation_pct_before}%</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.vegetation_pct_after}%</td>
                  <td className="p-2 text-rose-400 font-bold">{analysis.cv_results.environmental_metrics.vegetation_delta_pct}%</td>
                </tr>
                <tr>
                  <td className="p-2">Water Bodies (NDWI)</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.water_pct_before}%</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.water_pct_after}%</td>
                  <td className="p-2 text-amber-400 font-bold">{analysis.cv_results.environmental_metrics.water_delta_pct}%</td>
                </tr>
                <tr>
                  <td className="p-2">Built-up Concrete (NDBI)</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.builtup_pct_before}%</td>
                  <td className="p-2">{analysis.cv_results.environmental_metrics.builtup_pct_after}%</td>
                  <td className="p-2 text-cyan-400 font-bold">+{analysis.cv_results.environmental_metrics.builtup_delta_pct}%</td>
                </tr>
                <tr>
                  <td className="p-2">Object Detection</td>
                  <td className="p-2">-</td>
                  <td className="p-2">-</td>
                  <td className="p-2 font-bold text-slate-100">{analysis.cv_results.object_detection.new_structures_detected} new structures, {analysis.cv_results.object_detection.road_corridors_detected} road segments</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* External Verification Notes */}
          <div className="space-y-2">
            <h3 className="font-bold text-cyan-400 text-xs uppercase tracking-wider print:text-blue-700">3. Verification & Public Evidence</h3>
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1.5 print:bg-gray-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-slate-200 text-xs print:text-black">Top Record: {analysis.evidence_results.evidence_items[0]?.title}</span>
              </div>
              <p className="text-slate-400 text-[11px] print:text-gray-700">{analysis.evidence_results.evidence_items[0]?.snippet}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
