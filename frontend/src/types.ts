export interface LocationInfo {
  name: string;
  lat: number;
  lon: number;
}

export interface TimeframeInfo {
  from: string;
  to: string;
}

export interface EnvironmentalMetrics {
  vegetation_pct_before: number;
  vegetation_pct_after: number;
  vegetation_delta_pct: number;
  water_pct_before: number;
  water_pct_after: number;
  water_delta_pct: number;
  builtup_pct_before: number;
  builtup_pct_after: number;
  builtup_delta_pct: number;
}

export interface ObjectDetection {
  new_structures_detected: number;
  road_corridors_detected: number;
  total_change_clusters: number;
}

export interface ChangeEvent {
  id: string;
  category: string;
  area_km2: number;
  confidence: number;
  bbox: number[];
  center: number[];
}

export interface CVResults {
  overall_change_pct: number;
  changed_area_km2: number;
  structural_similarity: number;
  environmental_metrics: EnvironmentalMetrics;
  object_detection: ObjectDetection;
  events: ChangeEvent[];
  change_mask_base64: string;
}

export interface EvidenceItem {
  source: string;
  title: string;
  date: string;
  relevance_score: number;
  type: string;
  snippet: string;
}

export interface EvidenceResults {
  evidence_confidence_score: number;
  breakdown: {
    satellite_evidence_confidence: number;
    computer_vision_confidence: number;
    external_evidence_confidence: number;
  };
  evidence_items: EvidenceItem[];
  verification_status: {
    observed: string;
    inferred: string;
    confirmed: string;
  };
}

export interface AnalysisResponse {
  location: LocationInfo;
  timeframe: TimeframeInfo;
  before_image_base64: string;
  after_image_base64: string;
  cv_results: CVResults;
  evidence_results: EvidenceResults;
}

export interface TimelineFrame {
  year: number;
  date: string;
  image_base64: string;
  milestone: string;
}

export interface TimelineResponse {
  location: LocationInfo;
  timeline_frames: TimelineFrame[];
}

export interface ChangeFeedItem {
  id: number;
  title: string;
  location: string;
  lat: number;
  lon: number;
  change_pct: number;
  category: string;
  severity: string;
  detected_date: string;
  description: string;
}

export interface LeaderboardItem {
  rank: number;
  region: string;
  lat: number;
  lon: number;
  change_pct: number;
  type: string;
  trend: string;
}

export interface DailyBriefing {
  date: string;
  regions_monitored: number;
  significant_changes_detected: number;
  vegetation_loss_events: number;
  urban_growth_events: number;
  disaster_anomalies: number;
  briefing_summary: string;
  ai_engine: string;
}
