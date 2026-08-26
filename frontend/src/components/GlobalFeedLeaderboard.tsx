import React from 'react';
import { Flame, Trophy, MapPin, Sparkles, X, ChevronRight } from 'lucide-react';
import type { ChangeFeedItem, LeaderboardItem, DailyBriefing } from '../types';

interface GlobalFeedLeaderboardProps {
  feedItems: ChangeFeedItem[];
  leaderboardItems: LeaderboardItem[];
  dailyBriefing: DailyBriefing | null;
  onSelectFeedItem: (item: ChangeFeedItem) => void;
  showBriefingModal: boolean;
  onCloseBriefingModal: () => void;
  showFeedModal: boolean;
  onCloseFeedModal: () => void;
}

export const GlobalFeedLeaderboard: React.FC<GlobalFeedLeaderboardProps> = ({
  feedItems,
  leaderboardItems,
  dailyBriefing,
  onSelectFeedItem,
  showBriefingModal,
  onCloseBriefingModal,
  showFeedModal,
  onCloseFeedModal
}) => {
  return (
    <>
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">MOST CHANGED PLACES ON EARTH</h3>
        </div>

        <div className="space-y-2">
          {leaderboardItems.map((item) => (
            <div
              key={item.rank}
              onClick={() => onSelectFeedItem({
                id: item.rank,
                title: item.type,
                location: item.region,
                lat: item.lat,
                lon: item.lon,
                change_pct: item.change_pct,
                category: item.type,
                severity: 'High',
                detected_date: '2026-07-21',
                description: item.trend
              })}
              className="group bg-slate-950/70 hover:bg-slate-900 p-2.5 rounded-xl border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                  item.rank === 1 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-400'
                }`}>
                  #{item.rank}
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">{item.region}</h4>
                  <span className="text-[10px] text-slate-400">{item.type} • {item.trend}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-xs font-extrabold text-cyan-400">{item.change_pct}%</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {showBriefingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl glass-panel-glow p-6 rounded-2xl border border-cyan-500/30 flex flex-col gap-4">
            <button
              onClick={onCloseBriefingModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                <Sparkles className="w-6 h-6 animate-spin-slow" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-100">AI DAILY EARTH BRIEFING</h2>
                <p className="text-xs text-slate-400">{dailyBriefing?.date || 'July 21, 2026'} • Autonomous Satellite Survey</p>
              </div>
            </div>

            {dailyBriefing && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Monitored</span>
                  <div className="font-extrabold text-slate-100 text-sm">{dailyBriefing.regions_monitored}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Anomalies</span>
                  <div className="font-extrabold text-cyan-400 text-sm">{dailyBriefing.significant_changes_detected}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Deforestation</span>
                  <div className="font-extrabold text-rose-400 text-sm">{dailyBriefing.vegetation_loss_events}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Urban Growth</span>
                  <div className="font-extrabold text-emerald-400 text-sm">{dailyBriefing.urban_growth_events}</div>
                </div>
              </div>
            )}

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
              <h4 className="font-bold text-cyan-400 mb-2">Executive Summary</h4>
              <p className="whitespace-pre-line">{dailyBriefing?.briefing_summary}</p>
            </div>

            <div className="text-right text-[10px] text-slate-500 font-mono">
              Engine: {dailyBriefing?.ai_engine || 'Multi-Model AI'}
            </div>
          </div>
        </div>
      )}

      {showFeedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col gap-4 max-h-[85vh]">
            <button
              onClick={onCloseFeedModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-rose-400 animate-bounce-subtle" />
              <h2 className="text-base font-bold text-slate-100">LIVE GLOBAL CHANGE ANOMALY FEED</h2>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1">
              {feedItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectFeedItem(item);
                    onCloseFeedModal();
                  }}
                  className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-colors flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100 text-xs">{item.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                      {item.severity}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{item.location}</span>
                    <span>•</span>
                    <span className="text-cyan-400 font-bold">{item.change_pct}% Surface Delta</span>
                  </div>

                  <p className="text-xs text-slate-300 mt-1">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
