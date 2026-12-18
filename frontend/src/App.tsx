import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Navbar, LensMark } from './components/Navbar';
import { Ticker } from './components/Ticker';
import { MapView } from './components/MapView';
import { SitePanel } from './components/SitePanel';
import { ComparisonViewer } from './components/ComparisonViewer';
import { EarthTimeline } from './components/EarthTimeline';
import { EnvironmentalDashboard } from './components/EnvironmentalDashboard';
import { AIInvestigatorPanel, type ChatMsg } from './components/AIInvestigatorPanel';
import { Leaderboard, BriefingModal, FeedModal } from './components/GlobalFeedLeaderboard';
import { ReportModal } from './components/ReportModal';
import { CommandPalette, type Cmd } from './components/CommandPalette';
import { AboutModal, Monogram, CreatorLinks } from './components/About';
import { CREATOR } from './config/creator';
import type { LocationInfo, AnalysisResponse, TimelineResponse, ChangeFeedItem, LeaderboardItem, DailyBriefing } from './types';
import { api, changeIndex, download, slug } from './lib/api';
import { useWatchlist, readUrlState, writeUrlState } from './lib/hooks';

const PLACES: LocationInfo[] = [
  { name: 'Bengaluru, Karnataka, India', lat: 12.9716, lon: 77.5946 },
  { name: 'Aral Sea, Kazakhstan', lat: 45.0, lon: 59.5 },
  { name: 'Rondônia deforestation front, Brazil', lat: -9.95, lon: -63.03 },
  { name: 'Palm Jebel Ali, Dubai', lat: 25.0, lon: 54.99 },
  { name: 'Eko Atlantic, Lagos', lat: 6.41, lon: 3.41 },
  { name: 'Lake Mead, Nevada', lat: 36.13, lon: -114.45 },
  { name: 'Shenzhen Qianhai, China', lat: 22.53, lon: 113.9 },
  { name: 'New Administrative Capital, Egypt', lat: 30.02, lon: 31.76 },
];

const url = readUrlState();

export function App() {
  const [location, setLocation] = useState<LocationInfo>(url.location ?? PLACES[0]);
  const [fromDate, setFromDate] = useState(url.from ?? '2023-01');
  const [toDate, setToDate] = useState(url.to ?? '2026-07');

  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [feed, setFeed] = useState<ChangeFeedItem[]>([]);
  const [board, setBoard] = useState<LeaderboardItem[]>([]);
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);

  const [analyzing, setAnalyzing] = useState(false);
  const [tlLoading, setTlLoading] = useState(false);
  const [investigating, setInvestigating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [hazard, setHazard] = useState(false);
  const [modal, setModal] = useState<null | 'briefing' | 'feed' | 'report' | 'about'>(null);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [scanTick, setScanTick] = useState(0);

  const watch = useWatchlist();
  const notify = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(null), 2600); }, []);

  // Analysis: reruns when site or dates change; stale requests are aborted.
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    if (fromDate >= toDate) { abortRef.current?.abort(); setAnalyzing(false); notify('T₀ must be earlier than T₁'); return; }
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setAnalyzing(true);
    const t = setTimeout(() => {
      api.analyze(location.lat, location.lon, fromDate, toDate, location.name, ac.signal)
        .then((d) => { setAnalysis(d); if (watch.has(location)) watch.update(location, changeIndex(d)); })
        .catch((e) => { if (e.name !== 'AbortError') notify('Analysis failed. The server may be waking up, so try Re-scan.'); })
        .finally(() => { if (!ac.signal.aborted) setAnalyzing(false); });
    }, 350);
    writeUrlState(location, fromDate, toDate);
    return () => { clearTimeout(t); ac.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, fromDate, toDate, scanTick]);

  useEffect(() => {
    const ac = new AbortController();
    setTlLoading(true);
    api.timeline(location.lat, location.lon, location.name, ac.signal)
      .then(setTimeline)
      .catch(() => { /* non-fatal */ })
      .finally(() => { if (!ac.signal.aborted) setTlLoading(false); });
    return () => ac.abort();
  }, [location]);

  useEffect(() => {
    api.feed().then(setFeed).catch(() => {});
    api.leaderboard().then(setBoard).catch(() => {});
    api.briefing().then(setBriefing).catch(() => {});
  }, []);

  const goTo = useCallback((l: LocationInfo) => {
    setLocation((prev) => (prev.lat === l.lat && prev.lon === l.lon ? prev : l));
    setMessages([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const search = useCallback(async (q: string) => {
    setSearching(true);
    try {
      const d = await api.geocode(q);
      goTo({ name: d.display_name, lat: d.lat, lon: d.lon });
    } catch { notify(`Couldn't find “${q}”`); }
    finally { setSearching(false); }
  }, [goTo, notify]);

  const pick = (lat: number, lon: number) => {
    if (Math.abs(lat - location.lat) < 1e-6 && Math.abs(lon - location.lon) < 1e-6) { setScanTick((t) => t + 1); return; }
    // Keep the nearby place name as context (also gives the AI investigator something better than raw coords).
    const base = location.name.replace(/^Near\s+/, '').replace(/\s*\([-\d.,\s]+\)$/, '').split(',')[0];
    const near = Math.abs(lat - location.lat) < 1.5 && Math.abs(lon - location.lon) < 1.5 && !base.startsWith('Site ');
    const coords = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    goTo({ name: near ? `Near ${base} (${coords})` : `Site ${coords}`, lat, lon });
  };

  const ask = async (q: string) => {
    setMessages((m) => [...m, { role: 'user', text: q, at: Date.now() }]);
    setInvestigating(true);
    try {
      const d = await api.investigate(q, location.name, fromDate, toDate);
      setMessages((m) => [...m, { role: 'agent', text: d.intelligence_report, provider: d.ai_provider, at: Date.now() }]);
    } catch {
      setMessages((m) => [...m, { role: 'agent', text: 'The investigator could not reach the server. Try again in a moment.', error: true, at: Date.now() }]);
    } finally { setInvestigating(false); }
  };

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); notify('Link copied. It opens this exact site and time window'); }
    catch { notify(window.location.href); }
  };

  const exportJson = () => {
    if (!analysis) return;
    const { before_image_base64: _b, after_image_base64: _a, ...rest } = analysis;
    const out = { ...rest, cv_results: { ...rest.cv_results, change_mask_base64: undefined }, change_index: changeIndex(analysis), exported_at: new Date().toISOString(), generated_by: { tool: 'TerraLens', creator: CREATOR.name, contact: CREATOR.email, github: CREATOR.github } };
    download(`terralens_${slug(location.name)}_${fromDate}_${toDate}.json`, JSON.stringify(out, null, 2));
  };

  // ⌘K / Ctrl+K
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const commands: Cmd[] = useMemo(() => [
    ...PLACES.map((p) => ({ id: `p-${p.name}`, label: p.name, group: 'Places' as const, run: () => goTo(p) })),
    ...watch.items.map((w) => ({ id: `w-${w.lat},${w.lon}`, label: w.name, hint: w.lastIndex !== undefined ? `idx ${w.lastIndex}` : undefined, group: 'Watchlist' as const, run: () => goTo(w) })),
    { id: 'a-brief', label: 'Open daily briefing', group: 'Actions', run: () => setModal('briefing') },
    { id: 'a-feed', label: 'Open live anomaly feed', group: 'Actions', run: () => setModal('feed') },
    { id: 'a-report', label: 'Generate site dossier', group: 'Actions', run: () => setModal('report') },
    { id: 'a-hazard', label: `${hazard ? 'Disable' : 'Enable'} hazard watch`, group: 'Actions', run: () => setHazard((h) => !h) },
    { id: 'a-share', label: 'Copy share link', group: 'Actions', run: share },
    { id: 'a-about', label: `About the creator: ${CREATOR.name}`, group: 'Actions', run: () => setModal('about') },
    { id: 'a-span', label: 'Set window: last 5 years', group: 'Actions', run: () => { setFromDate('2021-07'); setToDate('2026-07'); } },
    { id: 'a-span2', label: 'Set window: 2018 → 2026', group: 'Actions', run: () => { setFromDate('2018-01'); setToDate('2026-07'); } },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [watch.items, hazard, goTo]);

  const onFeed = (i: ChangeFeedItem) => goTo({ name: i.location, lat: i.lat, lon: i.lon });

  return (
    <div className="contours grain min-h-screen flex flex-col">
      <Navbar
        onSearch={search} isSearching={searching}
        fromDate={fromDate} toDate={toDate} onFromDateChange={setFromDate} onToDateChange={setToDate}
        isDisasterMode={hazard} onToggleDisasterMode={() => setHazard(!hazard)}
        onOpenBriefing={() => setModal('briefing')} onOpenFeed={() => setModal('feed')} onOpenReport={() => setModal('report')}
        onOpenPalette={() => setPalette(true)}
        onOpenAbout={() => setModal('about')}
      />
      <Ticker items={feed} onSelect={onFeed} />

      <main className="relative z-10 flex-1 w-full max-w-[1500px] mx-auto px-4 md:px-6 py-6 space-y-6">
        {/* Hero intro */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="display text-5xl md:text-7xl leading-[0.9] tracking-tight max-w-3xl">
            Watch the planet <span className="italic text-signal">change</span>,<br className="hidden md:block" /> one site at a time.
          </h1>
          <div className="max-w-sm">
          <p className="text-sm text-bone-dim">
            Click anywhere on the map. TerraLens pulls imagery for <span className="font-mono text-bone">{fromDate}</span> and <span className="font-mono text-bone">{toDate}</span>, measures what moved, and lets you ask why.
          </p>
          </div>
        </div>

        <div className="label">01 · Survey</div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <MapView location={location} onSelectCoordinates={pick} feedItems={feed} onSelectFeedItem={onFeed} isDisasterMode={hazard} isAnalyzing={analyzing} />
          </div>
          <div className="lg:col-span-4">
            <SitePanel
              location={location} analysis={analysis} loading={analyzing}
              isWatched={watch.has(location)} onToggleWatch={() => { watch.toggle(location, analysis ? changeIndex(analysis) : undefined); notify(watch.has(location) ? 'Removed from watchlist' : 'Added to watchlist'); }}
              onShare={share} onExportJson={exportJson}
              watchlist={watch.items} onPickWatch={goTo} onRemoveWatch={watch.remove}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <ComparisonViewer beforeImg={analysis?.before_image_base64 ?? ''} afterImg={analysis?.after_image_base64 ?? ''} cvResults={analysis?.cv_results ?? null} fromDate={fromDate} toDate={toDate} loading={analyzing} />
            <EarthTimeline timelineData={timeline} isLoading={tlLoading} />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <AIInvestigatorPanel locationName={location.name} messages={messages} onAsk={ask} onClear={() => setMessages([])} evidence={analysis?.evidence_results ?? null} isInvestigating={investigating} />
            <EnvironmentalDashboard cvResults={analysis?.cv_results ?? null} />
            <Leaderboard items={board} onSelect={onFeed} />
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-line mt-10">
        <div className="max-w-[1500px] mx-auto px-4 md:px-6 py-8 grid gap-6 md:grid-cols-[1fr_auto] items-end">
          <div className="flex items-center gap-4">
            <Monogram size={52} />
            <div>
              <div className="label">Created by</div>
              <div className="display text-3xl leading-none mt-1">{CREATOR.name}</div>
              <div className="text-xs text-bone-dim mt-1">{CREATOR.focus}</div>
              <CreatorLinks className="mt-3" />
            </div>
          </div>
          <div className="md:text-right space-y-2">
            <div className="flex md:justify-end items-center gap-2">
              <LensMark className="w-6 h-6 text-bone-dim" />
              <span className="display italic text-xl text-bone-dim">Terralens</span>
            </div>
            <div className="font-mono text-[10px] text-mute">© {new Date().getFullYear()} {CREATOR.name} · Imagery: Esri, NASA GIBS · Geocoding: OSM Nominatim</div>
            <div className="font-mono text-[10px] text-mute">Press <kbd className="border border-line px-1">Ctrl K</kbd> to jump anywhere</div>
          </div>
        </div>
      </footer>

      {modal === 'briefing' && <BriefingModal b={briefing} onClose={() => setModal(null)} />}
      {modal === 'feed' && <FeedModal items={feed} onSelect={onFeed} onClose={() => setModal(null)} />}
      {modal === 'about' && <AboutModal onClose={() => setModal(null)} />}
      {modal === 'report' && <ReportModal analysis={analysis} onClose={() => setModal(null)} notify={notify} />}
      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={commands} onSearch={search} />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[4000] rise bg-bone text-ink text-xs font-medium px-4 py-2.5 rounded-[3px] shadow-2xl flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-signal rotate-45" />{toast}
        </div>
      )}
    </div>
  );
}
export default App;
