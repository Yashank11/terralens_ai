from app.services.llm_engine import generate_llm_response
from app.services.satellite_service import geocode_location, generate_satellite_snapshot
from app.services.change_detection import analyze_image_pair
from app.services.evidence_service import fetch_external_evidence
import logging

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You are TerraLens AI — The Autonomous Earth Investigator Agent.
You combine satellite imagery, computer vision, geospatial metrics, and external evidence to deliver high-precision physical world intelligence.

Structure your final response clearly into:
1. 🎯 EXECUTIVE SUMMARY (Key finding, location, date range, change magnitude)
2. 🔍 OBSERVED PHYSICAL CHANGES (Surface area affected, concrete structures detected, road corridors, vegetation/water delta)
3. 🌿 ENVIRONMENTAL IMPACT ASSESSMENT (NDVI vegetation change %, NDWI water index delta, urbanization metric)
4. 📰 EXTERNAL EVIDENCE & CAUSE INVESTIGATION (Observed vs Inferred vs Confirmed findings)
5. 🛡 CONFIDENCE & AI ASSESSMENT (Confidence percentage and analysis model details)

Be authoritative, quantitative, objective, and precise.
"""

def run_investigation(user_query: str, default_location: str = "Bengaluru", from_date: str = "2023-01", to_date: str = "2026-07") -> dict:
    """
    Executes end-to-end AI Investigation workflow:
    Location geocoding -> Satellite imagery retrieval -> Computer vision change detection ->
    Environmental metrics -> Web evidence collection -> LLM Intelligence Synthesis.
    """
    # Step 1: Geocode location
    geo_info = geocode_location(user_query if len(user_query.strip().split()) <= 3 else default_location)
    location_name = geo_info["display_name"]
    lat, lon = geo_info["lat"], geo_info["lon"]
    
    # Step 2: Fetch satellite snapshot pair
    img_before = generate_satellite_snapshot(lat, lon, from_date)
    img_after = generate_satellite_snapshot(lat, lon, to_date)
    
    # Step 3: Run Computer Vision Change Engine
    cv_results = analyze_image_pair(img_before, img_after)
    
    # Step 4: Gather External Evidence
    primary_category = cv_results["events"][0]["category"] if cv_results["events"] else "Urban Construction"
    evidence_results = fetch_external_evidence(location_name, primary_category, f"{from_date} to {to_date}")
    
    # Step 5: LLM Synthesis with Multi-Model Redundancy
    prompt = f"""
    INVESTIGATION TARGET:
    Query: "{user_query}"
    Location: {location_name} (Lat: {lat}, Lon: {lon})
    Time Window: {from_date} vs {to_date}
    
    SATELLITE & COMPUTER VISION METRICS:
    - Overall Surface Change: {cv_results['overall_change_pct']}% ({cv_results['changed_area_km2']} km²)
    - Structural Similarity Index (SSIM): {cv_results['structural_similarity']}
    - Vegetation Coverage (NDVI): Before {cv_results['environmental_metrics']['vegetation_pct_before']}% ➔ After {cv_results['environmental_metrics']['vegetation_pct_after']}% (Delta: {cv_results['environmental_metrics']['vegetation_delta_pct']}%)
    - Water Body Coverage (NDWI): Before {cv_results['environmental_metrics']['water_pct_before']}% ➔ After {cv_results['environmental_metrics']['water_pct_after']}%
    - Built-up Concrete Index (NDBI): Delta +{cv_results['environmental_metrics']['builtup_delta_pct']}%
    - Detected Objects: {cv_results['object_detection']['new_structures_detected']} new structures, {cv_results['object_detection']['road_corridors_detected']} road corridors.
    
    EXTERNAL EVIDENCE:
    - Top Record: {evidence_results['evidence_items'][0]['title']} ({evidence_results['evidence_items'][0]['source']})
    - Snippet: {evidence_results['evidence_items'][0]['snippet']}
    - Evidence Confidence Score: {evidence_results['evidence_confidence_score']}%
    
    Synthesize an intelligence report answering the query based on this evidence.
    """
    
    analysis_text, provider = generate_llm_response(prompt, SYSTEM_PROMPT)
    
    return {
        "query": user_query,
        "location": {
            "name": location_name,
            "lat": lat,
            "lon": lon
        },
        "timeframe": {
            "from": from_date,
            "to": to_date
        },
        "intelligence_report": analysis_text,
        "ai_provider": provider,
        "cv_results": cv_results,
        "evidence_results": evidence_results
    }
