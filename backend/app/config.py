import os

class Settings:
    PROJECT_NAME: str = "TerraLens AI — Global Change Detection Engine"
    version: str = "1.0.0"
    
    # API Keys loaded from environment variables
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    MISTRAL_API_KEY: str = os.getenv("MISTRAL_API_KEY", "")
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    
    # Free Satellite Tile Endpoints
    ESRI_TILE_URL: str = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
    NASA_GIBS_URL: str = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{layer}/default/{date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg"
    OSM_NOMINATIM_URL: str = "https://nominatim.openstreetmap.org/search"
    
    DB_PATH: str = os.path.join(os.path.dirname(__file__), "..", "terralens.db")

settings = Settings()
