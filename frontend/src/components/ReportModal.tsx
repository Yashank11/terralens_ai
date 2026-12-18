import React, { useMemo, useState } from 'react';
import { Download, Printer, Server } from 'lucide-react';
import type { AnalysisResponse } from '../types';
import { Modal } from './GlobalFeedLeaderboard';
import { api, changeIndex, classify, download, slug } from '../lib/api';
import { CREATOR } from '../config/creator';
import { Monogram } from './About';

export const ReportModal: React.FC<{ analysis: AnalysisResponse | null; onClose: () => void; notify: (m: string) => void }> = ({ analysis, onClose, notify }) => {
  const [busy, setBusy] = useState(false);
  const id = useMemo(() => `TL-${Math.floor(100000 + Math.random() * 900000)}`, []);
  if (!analysis) return (
    <Modal onClose={onClose}><div className="display text-2xl">Survey a site first, then generate its dossier.</div></Modal>
  );
  const a = analysis, cv = a.cv_results, e = cv.environmental_metrics;

  const pdf = async () => {
    try {
      const { buildDossierPdf } = await import('../lib/dossierPdf'); // lazy: keeps jsPDF out of the main bundle
      buildDossierPdf(a, id).save(`terralens_${slug(a.location.name)}_dossier.pdf`);
      notify('Dossier PDF downloaded');
    } catch { notify('Could not build the PDF. Try Print instead.'); }
  };

  const serverPdf = async () => {
    setBusy(true);
    try {
      const blob = await api.pdf(`Investigation for ${a.location.name}`, a.location.name, a.timeframe.from, a.timeframe.to);
      download(`terralens_${slug(a.location.name)}.pdf`, blob);
      notify('PDF dossier downloaded');
    } catch { notify('Server PDF failed. Use Print instead.'); }
    finally { setBusy(false); }
  };

  return (
    <Modal onClose={onClose} wide>
      <div className="flex items-center justify-between gap-2 pr-8 print:hidden">
        <div className="label">Site dossier</div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => window.print()}><Printer className="w-3.5 h-3.5" />Print</button>
          <button className="btn" onClick={serverPdf} disabled={busy} title="Plain PDF rendered by the backend"><Server className="w-3.5 h-3.5" />{busy ? 'Generating…' : 'Server PDF'}</button>
          <button className="btn-signal" onClick={pdf}><Download className="w-3.5 h-3.5" />Download PDF</button>
        </div>
      </div>

      <article id="pdf-report-content" className="mt-4 bg-bone text-ink p-6 md:p-8 rounded-[2px]">
        <header className="flex justify-between items-start border-b-2 border-ink pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase">TerraLens · Earth change dossier</div>
            <h1 className="display text-4xl leading-tight mt-1">{a.location.name}</h1>
            <div className="font-mono text-[11px] mt-1">{a.location.lat.toFixed(4)}°, {a.location.lon.toFixed(4)}° · {a.timeframe.from} → {a.timeframe.to}</div>
            <div className="text-xs mt-2">Prepared with TerraLens, created by <strong>{CREATOR.name}</strong></div>
          </div>
          <div className="text-right font-mono text-[10px]">
            <div>{id}</div><div>{new Date().toLocaleDateString()}</div>
            <div className="display text-5xl text-signal mt-1">{changeIndex(a)}</div>
            <div>change index</div>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 mt-5">
          {[{ s: a.before_image_base64, l: `T₀ ${a.timeframe.from}` }, { s: a.after_image_base64, l: `T₁ ${a.timeframe.to}` }].map((x) => (
            <figure key={x.l}><img src={x.s} alt={x.l} className="w-full aspect-square object-cover" /><figcaption className="font-mono text-[10px] mt-1">{x.l}</figcaption></figure>
          ))}
        </div>

        <p className="display italic text-2xl mt-5">Primary signal: {classify(a).label}.</p>
        <p className="text-sm mt-1">Surface change of {cv.overall_change_pct}% (~{cv.changed_area_km2} km²), structural similarity {cv.structural_similarity}, {cv.object_detection.new_structures_detected} new structures and {cv.object_detection.road_corridors_detected} road segments detected. Evidence confidence {a.evidence_results.evidence_confidence_score}%.</p>

        <table className="w-full text-sm mt-5 border-collapse">
          <thead><tr className="border-b border-ink text-left font-mono text-[10px] uppercase tracking-wider"><th className="py-1.5">Index</th><th>T₀</th><th>T₁</th><th>Δ</th></tr></thead>
          <tbody>
            {[
              ['Vegetation (NDVI)', e.vegetation_pct_before, e.vegetation_pct_after, e.vegetation_delta_pct],
              ['Water (NDWI)', e.water_pct_before, e.water_pct_after, e.water_delta_pct],
              ['Built-up (NDBI)', e.builtup_pct_before, e.builtup_pct_after, e.builtup_delta_pct],
            ].map(([n, b, af, d]) => (
              <tr key={n as string} className="border-b border-ink/20"><td className="py-1.5">{n}</td><td className="font-mono">{b}%</td><td className="font-mono">{af}%</td><td className="font-mono font-bold">{(d as number) >= 0 ? '+' : ''}{d}%</td></tr>
            ))}
          </tbody>
        </table>

        <section className="mt-5">
          <div className="font-mono text-[10px] uppercase tracking-wider border-b border-ink pb-1">Supporting records</div>
          {a.evidence_results.evidence_items.map((it, i) => (
            <div key={i} className="mt-2 text-sm"><strong>{it.title}</strong> <span className="font-mono text-[10px]">({it.date}, {it.source})</span><div className="text-[13px]">{it.snippet}</div></div>
          ))}
        </section>

        <footer className="mt-6 pt-4 border-t-2 border-ink flex flex-wrap items-center gap-4">
          <Monogram size={48} />
          <div className="flex-1 min-w-[200px]">
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase">About the creator</div>
            <div className="display text-2xl leading-tight">{CREATOR.name}</div>
            <div className="text-xs">{CREATOR.focus}</div>
          </div>
          <div className="font-mono text-[11px] space-y-0.5 text-right">
            <a className="block underline decoration-signal underline-offset-2" href={`mailto:${CREATOR.email}`}>{CREATOR.email}</a>
            <a className="block underline decoration-signal underline-offset-2" href={CREATOR.github} target="_blank" rel="noreferrer">github.com/Yashank11</a>
            <a className="block underline decoration-signal underline-offset-2" href={CREATOR.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </footer>
      </article>
    </Modal>
  );
};
