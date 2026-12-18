import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Copy, Check, ShieldCheck, MessagesSquare } from 'lucide-react';
import type { EvidenceResults } from '../types';

export interface ChatMsg { role: 'user' | 'agent'; text: string; provider?: string; at: number; error?: boolean }

/** Tiny markdown renderer: headings, bullets, bold. */
const Md: React.FC<{ text: string }> = ({ text }) => {
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') ? <strong key={i} className="text-bone font-semibold">{p.slice(2, -2)}</strong> : <React.Fragment key={i}>{p}</React.Fragment>);
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((ln, i) => {
        const t = ln.trim();
        if (!t) return <div key={i} className="h-1" />;
        if (/^#{1,4}\s/.test(t)) return <div key={i} className="label !text-signal pt-2">{t.replace(/^#+\s/, '')}</div>;
        if (/^[-*•]\s/.test(t)) return <div key={i} className="flex gap-2"><span className="text-signal">▸</span><span>{inline(t.replace(/^[-*•]\s/, ''))}</span></div>;
        if (/^\d+\.\s/.test(t)) return <div key={i} className="flex gap-2"><span className="font-mono text-signal">{t.match(/^\d+/)?.[0]}</span><span>{inline(t.replace(/^\d+\.\s/, ''))}</span></div>;
        return <p key={i}>{inline(t)}</p>;
      })}
    </div>
  );
};

const Steps = () => {
  const steps = ['Aligning satellite tiles', 'Running change mask', 'Cross-checking public records', 'Composing findings'];
  const [k, setK] = useState(0);
  useEffect(() => { const t = setInterval(() => setK((x) => Math.min(x + 1, steps.length - 1)), 1400); return () => clearInterval(t); }, []);
  return (
    <div className="space-y-1 font-mono text-[11px]">
      {steps.map((s, i) => (
        <div key={s} className={i < k ? 'text-lichen' : i === k ? 'text-bone animate-pulse' : 'text-mute'}>
          {i < k ? '✓' : i === k ? '◌' : '·'} {s}
        </div>
      ))}
    </div>
  );
};

const Bubble: React.FC<{ m: ChatMsg }> = ({ m }) => {
  const [copied, setCopied] = useState(false);
  if (m.role === 'user') return (
    <div className="flex justify-end rise"><div className="max-w-[85%] bg-bone text-ink text-xs px-3 py-2 rounded-[3px]">{m.text}</div></div>
  );
  return (
    <div className="rise group">
      <div className="flex items-center gap-2 mb-1">
        <span className="label !text-signal">Investigator</span>
        {m.provider && <span className="font-mono text-[9px] text-mute border border-line px-1">{m.provider}</span>}
        <button className="ml-auto opacity-0 group-hover:opacity-100 text-mute hover:text-bone cursor-pointer" onClick={() => { navigator.clipboard.writeText(m.text); setCopied(true); setTimeout(() => setCopied(false), 1200); }}>
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <div className={`text-xs leading-relaxed border-l-2 pl-3 ${m.error ? 'border-alarm text-alarm' : 'border-signal text-bone-dim'}`}><Md text={m.text} /></div>
      {m.provider && /offline|fallback/i.test(m.provider) && (
        <div className="mt-2 ml-3 font-mono text-[10px] text-ochre border border-ochre/40 bg-ochre/5 px-2 py-1">
          Canned reply: no live AI model answered. Set a GEMINI / GROQ / MISTRAL / OPENROUTER API key on the backend for real analysis.
        </div>
      )}
    </div>
  );
};

interface Props {
  locationName: string;
  messages: ChatMsg[];
  onAsk: (q: string) => void;
  onClear: () => void;
  evidence: EvidenceResults | null;
  isInvestigating: boolean;
}

export const AIInvestigatorPanel: React.FC<Props> = ({ locationName, messages, onAsk, onClear, evidence, isInvestigating }) => {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'chat' | 'evidence'>('chat');
  const scroller = useRef<HTMLDivElement>(null);
  const short = locationName.startsWith('Site ') ? 'this site' : locationName.replace(/^Near\s+/, '').replace(/\s*\(.*\)$/, '').split(',')[0];

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [messages, isInvestigating]);

  const suggestions = [
    `What changed most around ${short}?`,
    `Is vegetation in ${short} recovering or declining?`,
    `Any signs of water stress near ${short}?`,
    `Summarise construction activity in ${short}`,
  ];
  const submit = (text: string) => { if (!text.trim() || isInvestigating) return; onAsk(text.trim()); setQ(''); setTab('chat'); };

  const ev = evidence;
  return (
    <section className="plate flex flex-col h-[640px]">
      <div className="p-4 pb-3 border-b border-line">
        <div className="flex items-center justify-between">
          <div className="label">05 · Field investigator</div>
          <div className="seg">
            <button data-on={tab === 'chat'} onClick={() => setTab('chat')}>Ask</button>
            <button data-on={tab === 'evidence'} onClick={() => setTab('evidence')}>Evidence</button>
          </div>
        </div>
        <h2 className="display text-3xl leading-none mt-1">Ask the <span className="italic text-signal">ground</span></h2>
      </div>

      <div ref={scroller} className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'chat' && (
          <>
            {messages.length === 0 && (
              <div className="text-center py-6">
                <MessagesSquare className="w-8 h-8 mx-auto text-mute" />
                <p className="text-xs text-mute mt-2">Ask anything about <span className="text-bone">{short}</span> between your T₀ and T₁ dates.</p>
              </div>
            )}
            {messages.map((m) => <Bubble key={m.at} m={m} />)}
            {isInvestigating && <div className="border-l-2 border-line pl-3"><Steps /></div>}
          </>
        )}

        {tab === 'evidence' && (!ev ? <p className="text-xs text-mute">Evidence appears after a site survey.</p> : (
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="label">Confidence</span>
                <span className="display text-5xl text-lichen leading-none">{ev.evidence_confidence_score}<span className="text-xl">%</span></span>
              </div>
              <div className="mt-3 space-y-2">
                {[
                  { k: 'Satellite', v: ev.breakdown.satellite_evidence_confidence, c: '#e9e7f2' },
                  { k: 'Computer vision', v: ev.breakdown.computer_vision_confidence, c: '#9d7bff' },
                  { k: 'Public records', v: ev.breakdown.external_evidence_confidence, c: '#d4ff3a' },
                ].map((b) => (
                  <div key={b.k}>
                    <div className="flex justify-between font-mono text-[10px] text-bone-dim"><span>{b.k}</span><span>{b.v}%</span></div>
                    <div className="h-1 bg-line mt-1"><div className="h-full" style={{ width: `${b.v}%`, background: b.c, transition: 'width 1s' }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-px bg-line border border-line">
              {[
                { k: 'Observed', v: ev.verification_status.observed, c: 'text-bone' },
                { k: 'Inferred', v: ev.verification_status.inferred, c: 'text-ochre' },
                { k: 'Confirmed', v: ev.verification_status.confirmed, c: 'text-lichen' },
              ].map((s) => (
                <div key={s.k} className="bg-ink-2 p-2.5">
                  <div className={`label !text-[9px] ${s.c}`}>{s.k}</div>
                  <div className="text-bone-dim mt-0.5">{s.v}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="label flex items-center gap-1"><ShieldCheck className="w-3 h-3" />Records</div>
              {ev.evidence_items.map((it, k) => (
                <div key={k} className="border border-line p-2.5">
                  <div className="flex justify-between gap-2"><span className="font-semibold text-bone">{it.title}</span><span className="font-mono text-[10px] text-signal shrink-0">{it.date}</span></div>
                  <p className="text-bone-dim mt-1">{it.snippet}</p>
                  <div className="font-mono text-[9px] text-mute mt-1">{it.source} · {it.type} · rel {Math.round(it.relevance_score * 100)}%</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-line">
        <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1">
          {suggestions.map((s) => (
            <button key={s} onClick={() => submit(s)} disabled={isInvestigating} className="shrink-0 text-[11px] border border-line px-2 py-1 rounded-[3px] text-bone-dim hover:text-bone hover:border-signal cursor-pointer disabled:opacity-40">{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); submit(q); }} className="flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about this site…" className="field flex-1 !py-2" />
          <button type="submit" className="btn-signal !px-2.5" disabled={isInvestigating || !q.trim()}><ArrowUp className="w-4 h-4" /></button>
        </form>
        {messages.length > 0 && <button onClick={onClear} className="font-mono text-[10px] text-mute hover:text-bone mt-2 cursor-pointer">Clear conversation</button>}
      </div>
    </section>
  );
};
