import React, { useState } from 'react';
import { Bot, Send, ShieldCheck, Sparkles, AlertCircle, FileText, CheckCircle2, Search, Cpu } from 'lucide-react';
import type { EvidenceResults } from '../types';

interface AIInvestigatorPanelProps {
  onRunQuery: (query: string) => void;
  reportText: string | null;
  aiProvider: string | null;
  evidence: EvidenceResults | null;
  isInvestigating: boolean;
}

export const AIInvestigatorPanel: React.FC<AIInvestigatorPanelProps> = ({
  onRunQuery,
  reportText,
  aiProvider,
  evidence,
  isInvestigating
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'report' | 'evidence'>('report');

  const suggestedQueries = [
    "What major environmental changes occurred around Bengaluru since 2023?",
    "Find areas where forests disappeared in the Amazon sector.",
    "Has the Dubai logistics corridor expanded?",
    "Detect lake shrinkage and water body changes in Karnataka."
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputQuery.trim()) {
      onRunQuery(inputQuery.trim());
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col gap-4 h-full">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Bot className="w-5 h-5 animate-bounce-subtle" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">AI EARTH INVESTIGATOR AGENT</h3>
            <p className="text-xs text-slate-400">Autonomous Geospatial Analysis & Evidence Verification</p>
          </div>
        </div>

        {aiProvider && (
          <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800 text-[11px] text-cyan-400 font-mono">
            <Cpu className="w-3.5 h-3.5" />
            <span>{aiProvider}</span>
          </div>
        )}
      </div>

      {/* Suggested Prompt Pills */}
      <div className="flex flex-wrap gap-1.5">
        {suggestedQueries.map((q, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputQuery(q);
              onRunQuery(q);
            }}
            className="text-[11px] bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 px-2.5 py-1 rounded-lg border border-slate-800 transition-colors text-left"
          >
            💡 {q}
          </button>
        ))}
      </div>

      {/* Query Input Box */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask the AI agent any earth investigation question..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <button
          type="submit"
          disabled={isInvestigating}
          className="flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{isInvestigating ? 'Analyzing...' : 'Investigate'}</span>
        </button>
      </form>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800 text-xs pt-1">
        <button
          onClick={() => setActiveTab('report')}
          className={`flex items-center gap-1.5 pb-2 border-b-2 font-medium transition-colors ${
            activeTab === 'report' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Intelligence Report</span>
        </button>

        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex items-center gap-1.5 pb-2 border-b-2 font-medium transition-colors ${
            activeTab === 'evidence' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Evidence Verification</span>
        </button>
      </div>

      {/* Content Display Area */}
      <div className="flex-1 overflow-y-auto max-h-[340px] pr-1">
        
        {isInvestigating && (
          <div className="flex flex-col items-center justify-center p-8 gap-3 text-slate-400 text-xs">
            <Sparkles className="w-6 h-6 text-cyan-400 animate-spin" />
            <span>AI Agent executing geospatial tools, satellite tile alignment, and news evidence cross-check...</span>
          </div>
        )}

        {!isInvestigating && activeTab === 'report' && reportText && (
          <div className="prose prose-invert prose-xs max-w-none space-y-3">
            {reportText.split('\n\n').map((paragraph, i) => (
              <div key={i} className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-slate-300 text-xs leading-relaxed">
                {paragraph}
              </div>
            ))}
          </div>
        )}

        {!isInvestigating && activeTab === 'evidence' && evidence && (
          <div className="flex flex-col gap-3 text-xs">
            {/* Confidence Score Bar */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <span className="font-bold text-slate-100">Evidence Confidence Score</span>
                  <p className="text-[11px] text-slate-400">Satellite + Computer Vision + Public Records</p>
                </div>
              </div>
              <span className="text-lg font-extrabold text-emerald-400">{evidence.evidence_confidence_score}%</span>
            </div>

            {/* Tripartite Verification Status */}
            <div className="grid grid-cols-1 gap-2">
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5" />
                <div>
                  <span className="font-bold text-cyan-300 text-[11px]">OBSERVED (Satellite CV)</span>
                  <p className="text-slate-300 text-[11px] mt-0.5">{evidence.verification_status.observed}</p>
                </div>
              </div>

              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300 text-[11px]">INFERRED (AI Reasoning)</span>
                  <p className="text-slate-300 text-[11px] mt-0.5">{evidence.verification_status.inferred}</p>
                </div>
              </div>

              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-300 text-[11px]">CONFIRMED (Public Media & News)</span>
                  <p className="text-slate-300 text-[11px] mt-0.5">{evidence.verification_status.confirmed}</p>
                </div>
              </div>
            </div>

            {/* External News Items */}
            <div className="space-y-2 mt-1">
              <h4 className="font-bold text-slate-400 text-[11px] uppercase tracking-wider">Supporting Public Evidence Records</h4>
              {evidence.evidence_items.map((item, idx) => (
                <div key={idx} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-slate-200 text-xs">
                    <span>{item.title}</span>
                    <span className="text-[10px] text-cyan-400">{item.date}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{item.snippet}</p>
                  <div className="text-[10px] text-slate-500 mt-1">Source: {item.source} ({item.type})</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
