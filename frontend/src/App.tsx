import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { MapView } from './components/MapView';
import { ComparisonViewer } from './components/ComparisonViewer';
import { EarthTimeline } from './components/EarthTimeline';
import { AIInvestigatorPanel } from './components/AIInvestigatorPanel';
import { EnvironmentalDashboard } from './components/EnvironmentalDashboard';
import { GlobalFeedLeaderboard } from './components/GlobalFeedLeaderboard';
import { ReportModal } from './components/ReportModal';
import type { LocationInfo, AnalysisResponse, TimelineResponse, ChangeFeedItem, LeaderboardItem, DailyBriefing } from './types';
import { RefreshCw } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export function App() {
  const [location, setLocation] = useState<LocationInfo>({
    name: 'Bengaluru, Karnataka, India',
    lat: 12.9716,
    lon: 77.5946
  });
  const [fromDate, setFromDate] = useState<string>('2023-01');
  const [toDate, setToDate] = useState<string>('2026-07');

  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [timelineData, setTimelineData] = useState<TimelineResponse | null>(null);
  const [feedItems, setFeedItems] = useState<ChangeFeedItem[]>([]);
  const [leaderboardItems, setLeaderboardItems] = useState<LeaderboardItem[]>([]);
  const [dailyBriefing, setDailyBriefing] = useState<DailyBriefing | null>(null);
  
  const [reportText, setReportText] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isTimelineLoading, setIsTimelineLoading] = useState<boolean>(false);
  const [isInvestigating, setIsInvestigating] = useState<boolean>(false);
  const [isDisasterMode, setIsDisasterMode] = useState<boolean>(false);

  const [showBriefingModal, setShowBriefingModal] = useState<boolean>(false);
  const [showFeedModal, setShowFeedModal] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);

  // 1. Fetch Change Analysis for Location & Date range
  const runAnalysis = useCallback(async (lat: number, lon: number, locName: string) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/change-detection/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat,
          lon,
          from_date: fromDate,
          to_date: toDate,
          location_name: locName
        })
      });
      if (res.ok) {
        const data: AnalysisResponse = await res.json();
        setAnalysisData(data);
      }
    } catch (e) {
      console.error('Analysis error:', e);
    } finally {
      setIsAnalyzing(false);
    }
  }, [fromDate, toDate]);

  // 2. Fetch Earth Timeline Stack (2018–2026)
  const fetchTimeline = useCallback(async (lat: number, lon: number, locName: string) => {
    setIsTimelineLoading(true);
    try {
      const res = await fetch(`${API_BASE}/timeline?lat=${lat}&lon=${lon}&location_name=${encodeURIComponent(locName)}`);
      if (res.ok) {
        const data: TimelineResponse = await res.json();
        setTimelineData(data);
      }
    } catch (e) {
      console.error('Timeline error:', e);
    } finally {
      setIsTimelineLoading(false);
    }
  }, []);

  // 3. Geocode Location Search
  const handleLocationSearch = async (query: string) => {
    try {
      const res = await fetch(`${API_BASE}/geocode?query=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        const newLoc: LocationInfo = {
          name: data.display_name,
          lat: data.lat,
          lon: data.lon
        };
        setLocation(newLoc);
        runAnalysis(newLoc.lat, newLoc.lon, newLoc.name);
        fetchTimeline(newLoc.lat, newLoc.lon, newLoc.name);
      }
    } catch (e) {
      console.error('Geocode error:', e);
    }
  };

  // 4. Click map point to trigger "What Happened Here?"
  const handleSelectCoordinates = (lat: number, lon: number) => {
    const customName = `Selected Site (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
    const newLoc: LocationInfo = { name: customName, lat, lon };
    setLocation(newLoc);
    runAnalysis(lat, lon, customName);
    fetchTimeline(lat, lon, customName);
  };

  // 5. Run AI Earth Investigator Agent query
  const handleRunAIQuery = async (query: string) => {
    setIsInvestigating(true);
    try {
      const res = await fetch(`${API_BASE}/ai/investigate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          location_name: location.name,
          from_date: fromDate,
          to_date: toDate
        })
      });
      if (res.ok) {
        const data = await res.json();
        setReportText(data.intelligence_report);
        setAiProvider(data.ai_provider);
      }
    } catch (e) {
      console.error('AI Investigator error:', e);
    } finally {
      setIsInvestigating(false);
    }
  };

  // 6. Initial Mount Data Fetching
  useEffect(() => {
    runAnalysis(location.lat, location.lon, location.name);
    fetchTimeline(location.lat, location.lon, location.name);

    fetch(`${API_BASE}/feed`)
      .then((res) => res.json())
      .then((data) => setFeedItems(data))
      .catch(console.error);

    fetch(`${API_BASE}/leaderboard`)
      .then((res) => res.json())
      .then((data) => setLeaderboardItems(data))
      .catch(console.error);

    fetch(`${API_BASE}/daily-briefing`)
      .then((res) => res.json())
      .then((data) => {
        setDailyBriefing(data);
        if (!reportText) {
          setReportText(data.briefing_summary);
          setAiProvider(data.ai_engine);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Navbar Header */}
      <Navbar
        onSearch={handleLocationSearch}
        fromDate={fromDate}
        toDate={toDate}
        onFromDateChange={(val) => {
          setFromDate(val);
          runAnalysis(location.lat, location.lon, location.name);
        }}
        onToDateChange={(val) => {
          setToDate(val);
          runAnalysis(location.lat, location.lon, location.name);
        }}
        isDisasterMode={isDisasterMode}
        onToggleDisasterMode={() => setIsDisasterMode(!isDisasterMode)}
        onOpenBriefing={() => setShowBriefingModal(true)}
        onOpenFeed={() => setShowFeedModal(true)}
        onOpenReport={() => setShowReportModal(true)}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN: Map, Comparison Viewer & Earth Timeline (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          
          {/* Interactive Global Map */}
          <MapView
            location={location}
            onSelectCoordinates={handleSelectCoordinates}
            feedItems={feedItems}
            onSelectFeedItem={(item) => {
              const newLoc: LocationInfo = { name: item.location, lat: item.lat, lon: item.lon };
              setLocation(newLoc);
              runAnalysis(item.lat, item.lon, item.location);
              fetchTimeline(item.lat, item.lon, item.location);
            }}
            isDisasterMode={isDisasterMode}
          />

          {/* Before vs After Split-Screen Comparison */}
          {isAnalyzing ? (
            <div className="glass-panel p-10 rounded-2xl border border-slate-800 flex items-center justify-center gap-3 text-cyan-400 text-sm">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Fetching Satellite Imagery & Computing Spectral Change Mask...</span>
            </div>
          ) : (
            <ComparisonViewer
              beforeImg={analysisData?.before_image_base64 || ''}
              afterImg={analysisData?.after_image_base64 || ''}
              cvResults={analysisData?.cv_results || null}
              fromDate={fromDate}
              toDate={toDate}
            />
          )}

          {/* Earth Evolution Timeline Slider */}
          <EarthTimeline timelineData={timelineData} isLoading={isTimelineLoading} />

          {/* Environmental Intelligence Metrics */}
          <EnvironmentalDashboard cvResults={analysisData?.cv_results || null} />

        </div>

        {/* RIGHT COLUMN: AI Agent Panel & Most Changed Leaderboard (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          
          {/* AI Autonomous Earth Investigator */}
          <AIInvestigatorPanel
            onRunQuery={handleRunAIQuery}
            reportText={reportText}
            aiProvider={aiProvider}
            evidence={analysisData?.evidence_results || null}
            isInvestigating={isInvestigating}
          />

          {/* Leaderboard of Most Changed Places */}
          <GlobalFeedLeaderboard
            feedItems={feedItems}
            leaderboardItems={leaderboardItems}
            dailyBriefing={dailyBriefing}
            onSelectFeedItem={(item) => {
              const newLoc: LocationInfo = { name: item.location, lat: item.lat, lon: item.lon };
              setLocation(newLoc);
              runAnalysis(item.lat, item.lon, item.location);
              fetchTimeline(item.lat, item.lon, item.location);
            }}
            showBriefingModal={showBriefingModal}
            onCloseBriefingModal={() => setShowBriefingModal(false)}
            showFeedModal={showFeedModal}
            onCloseFeedModal={() => setShowFeedModal(false)}
          />

        </div>

      </main>

      {/* PDF Export Report Modal */}
      {showReportModal && (
        <ReportModal analysis={analysisData} onClose={() => setShowReportModal(false)} />
      )}

      {/* Footer */}
      <footer className="w-full glass-panel border-t border-slate-800 py-3 text-center text-xs text-slate-500 mt-6">
        TerraLens AI — Earth Intelligence Platform • Built with Multi-Model AI & Computer Vision • 2026
      </footer>
    </div>
  );
}
export default App;
