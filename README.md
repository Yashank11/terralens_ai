# TerraLens AI — Global Change Detection & Earth Intelligence Platform

TerraLens AI is a full-stack, autonomous geospatial change detection and Earth intelligence platform. Users can inspect any location on Earth across target dates (2000–2026), automatically align satellite images, detect structural/vegetation deltas, classify changes, query an autonomous AI Earth Investigator Agent, and export comprehensive PDF intelligence reports.

---

## 🚀 Key Platform Capabilities

1. **🗺️ Interactive Global Map**: Integrated with high-resolution satellite tiles and custom geocoding.
2. **🎛️ Before vs After Slider Comparison**: Real-time split-screen slider, side-by-side, and flickering comparison views.
3. **🌿 Environmental Indices**: Approximation of **NDVI** (Vegetation), **NDWI** (Water Bodies), and **NDBI** (Built-up Area) spectral deltas.
4. **🤖 Autonomous AI Investigator Agent**: A tool-executing AI agent featuring a fallback cascade across **Gemini**, **Groq**, **Mistral**, and **OpenRouter**.
5. **🛡️ Tripartite Evidence Engine**: Cross-references observations with public records to compute an overall **Evidence Confidence Score** (Observed vs Inferred vs Confirmed).
6. **📊 Live Anomaly Change Feed & Daily Earth Briefing**: Live global event updates and daily summaries.
7. **📄 Automated PDF Reports**: Instantly generates downloadable intelligence summaries.

---

## 🛠️ System Architecture

```
                               ┌───────────────────────────────────────────────┐
                               │           TerraLens AI Frontend               │
                               │  (Vite + React + TailwindCSS + Leaflet/Canvas)│
                               └──────────────────────┬────────────────────────┘
                                                      │ REST API
                                                      ▼
                               ┌───────────────────────────────────────────────┐
                               │            FastAPI Backend Engine             │
                               └──────┬───────────────────┬─────────────────┬──┘
                                      │                   │                 │
                ┌─────────────────────▼───┐     ┌─────────▼────────┐   ┌────▼────────────────┐
                │ Multi-Model AI Engine   │     │ Computer Vision  │   │ Satellite & Geo Data│
                │ (Gemini/Groq/Mistral/   │     │ Change Pipeline  │   │ (NASA GIBS / Esri / │
                │  OpenRouter Cascade)    │     │ (NDVI/NDWI/SSIM) │   │  OSM Nominatim)     │
                └─────────────────────────┘     └──────────────────┘   └─────────────────────┘
```

---

## 📦 Directory Structure & Code Modules

- **[`backend/app/main.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/main.py)**: FastAPI entry point exposing endpoints for change analysis, geocoding, timeline generation, and report downloading.
- **[`backend/app/services/satellite_service.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/services/satellite_service.py)**: Fetches and stitches NASA GIBS (MODIS/VIIRS) and Esri World Imagery satellite tiles.
- **[`backend/app/services/change_detection.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/services/change_detection.py)**: High-precision OpenCV change detection using SSIM, Canny structural edge delta, and spectral indices.
- **[`backend/app/services/llm_engine.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/services/llm_engine.py)**: Multi-model provider failover cascade (Gemini ➔ Groq ➔ Mistral ➔ OpenRouter).
- **[`backend/app/services/agent_investigator.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/services/agent_investigator.py)**: Orchestrates the autonomous multi-step investigation pipeline.
- **[`backend/app/services/report_generator.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/services/report_generator.py)**: Renders printable PDF reports using ReportLab.
- **[`backend/app/db/database.py`](file:///c:/Users/asus/Documents/Project/terralens/backend/app/db/database.py)**: SQLite database schema initializing watchlists and global change feeds.
- **[`frontend/src/App.tsx`](file:///c:/Users/asus/Documents/Project/terralens/frontend/src/App.tsx)**: Main workspace assembling navbar controls, map view, comparison sliders, dashboards, and AI panels.

---

## 🚀 Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Run the Backend FastAPI Server
Navigate to the `backend` directory, install dependencies, and start the development server:
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Run the Frontend React Application
Navigate to the `frontend` directory, install packages, and start Vite:
```bash
cd frontend
npm install
npm run dev
```
Once started, open `http://127.0.0.1:5173` in your browser.

---

## 📡 API Reference

### `POST /api/change-detection/analyze`
Compares Before vs After satellite snapshots and computes structural/spectral difference masks.
- **Request Body**:
  ```json
  {
    "lat": 12.9716,
    "lon": 77.5946,
    "from_date": "2018-01",
    "to_date": "2026-07",
    "location_name": "Bengaluru"
  }
  ```

### `POST /api/ai/investigate`
Executes autonomous agent query synthesis.
- **Request Body**:
  ```json
  {
    "query": "Find major environmental changes around Bengaluru since 2023.",
    "location_name": "Bengaluru",
    "from_date": "2023-01",
    "to_date": "2026-07"
  }
  ```
