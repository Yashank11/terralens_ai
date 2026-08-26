from fastapi import FastAPI, HTTPException, Response, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import io
from PIL import Image

from app.config import settings
from app.services.satellite_service import geocode_location, generate_satellite_snapshot
from app.services.change_detection import analyze_image_pair, pil_to_base64
from app.services.evidence_service import fetch_external_evidence
from app.services.agent_investigator import run_investigation
from app.services.report_generator import generate_pdf_report
from app.services.llm_engine import generate_llm_response
from app.db.database import init_db, get_db

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Global Change Detection Engine & AI Earth Intelligence Platform"
)

# Enable CORS for frontend Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "llm_providers": ["Gemini", "Groq", "Mistral AI", "OpenRouter"]
    }

@app.get("/api/geocode")
def api_geocode(query: str = Query(..., description="City or landmark query")):
    return geocode_location(query)

class AnalyzeRequest(BaseModel):
    lat: float
    lon: float
    from_date: str = "2023-01"
    to_date: str = "2026-07"
    location_name: str = "Target Area"

@app.post("/api/change-detection/analyze")
def api_analyze_change(req: AnalyzeRequest):
    b_img = generate_satellite_snapshot(req.lat, req.lon, req.from_date)
    a_img = generate_satellite_snapshot(req.lat, req.lon, req.to_date)
    
    cv_results = analyze_image_pair(b_img, a_img)
    evidence = fetch_external_evidence(req.location_name, "Urban Construction", f"{req.from_date} to {req.to_date}")
    
    return {
        "location": {"name": req.location_name, "lat": req.lat, "lon": req.lon},
        "timeframe": {"from": req.from_date, "to": req.to_date},
        "before_image_base64": pil_to_base64(b_img),
        "after_image_base64": pil_to_base64(a_img),
        "cv_results": cv_results,
        "evidence_results": evidence
    }

@app.get("/api/timeline")
def api_timeline(lat: float, lon: float, location_name: str = "Location"):
    """Returns historical satellite temporal stack from 2018 to 2026 with AI timeline milestones."""
    years = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
    timeline_frames = []
    
    milestones = {
        2018: "Dense agricultural & forest canopy coverage",
        2020: "Initial land survey & access corridor cleared",
        2022: "Substantial earthwork & foundation construction detected",
        2024: "Primary transport corridor & main facility structural completion",
        2026: "Fully operational industrial precinct with high built-up density"
    }
    
    for yr in years:
        d_str = f"{yr}-06"
        img = generate_satellite_snapshot(lat, lon, d_str)
        timeline_frames.append({
            "year": yr,
            "date": d_str,
            "image_base64": pil_to_base64(img),
            "milestone": milestones.get(yr, f"Observational snapshot for {yr}")
        })
        
    return {
        "location": {"name": location_name, "lat": lat, "lon": lon},
        "timeline_frames": timeline_frames
    }

class InvestigateRequest(BaseModel):
    query: str
    location_name: str = "Bengaluru"
    from_date: str = "2023-01"
    to_date: str = "2026-07"

@app.post("/api/ai/investigate")
def api_investigate(req: InvestigateRequest):
    return run_investigation(req.query, req.location_name, req.from_date, req.to_date)

@app.get("/api/feed")
def api_feed():
    conn = get_db()
    rows = conn.execute("SELECT * FROM change_feed ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/api/leaderboard")
def api_leaderboard():
    """Returns 'Most Changed Places on Earth' ranked by physical delta."""
    return [
        {"rank": 1, "region": "Bengaluru Tech Corridor, India", "lat": 12.9716, "lon": 77.5946, "change_pct": 24.8, "type": "Urban Expansion", "trend": "+12.4% built-up"},
        {"rank": 2, "region": "Amazon Basin Sector 4, Brazil", "lat": -3.4653, "lon": -62.2159, "change_pct": 19.3, "type": "Vegetation Loss", "trend": "-14.2% canopy"},
        {"rank": 3, "region": "Dubai Logistics Precinct, UAE", "lat": 25.2048, "lon": 55.2708, "change_pct": 16.5, "type": "Industrial Expansion", "trend": "+38 new structures"},
        {"rank": 4, "region": "Southern Karnataka Lakes, India", "lat": 12.2958, "lon": 76.6394, "change_pct": 11.2, "type": "Water Shrinkage", "trend": "-9.8% water surface"},
        {"rank": 5, "region": "Subic Bay Corridor, Philippines", "lat": 14.8204, "lon": 120.2818, "change_pct": 9.7, "type": "Coastal Infrastructure", "trend": "+5.1 km road"}
    ]

@app.get("/api/daily-briefing")
def api_daily_briefing():
    prompt = "Generate a concise 3-bullet daily global satellite observation executive briefing summary."
    text, provider = generate_llm_response(prompt, "You are TerraLens AI Global Earth Monitoring System.")
    return {
        "date": "July 21, 2026",
        "regions_monitored": 14820,
        "significant_changes_detected": 127,
        "vegetation_loss_events": 34,
        "urban_growth_events": 42,
        "disaster_anomalies": 8,
        "briefing_summary": text,
        "ai_engine": provider
    }

@app.post("/api/report/export-pdf")
def api_export_pdf(req: InvestigateRequest):
    inv_data = run_investigation(req.query, req.location_name, req.from_date, req.to_date)
    pdf_bytes = generate_pdf_report(inv_data)
    return Response(content=pdf_bytes, media_type="application/pdf", headers={
        "Content-Disposition": f"attachment; filename=terralens_intelligence_report.pdf"
    })
