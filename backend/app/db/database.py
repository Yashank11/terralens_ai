import sqlite3
import json
import os
from app.config import settings

def get_db():
    conn = sqlite3.connect(settings.DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Tracked Locations / Watchlist
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS watchlists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        lat REAL,
        lon REAL,
        alert_threshold REAL DEFAULT 5.0,
        status TEXT DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Global Change Feed Items
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS change_feed (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        location TEXT,
        lat REAL,
        lon REAL,
        change_pct REAL,
        category TEXT,
        severity TEXT,
        detected_date TEXT,
        description TEXT
    )
    """)
    
    # Populate default seed change feed if empty
    cursor.execute("SELECT COUNT(*) as count FROM change_feed")
    if cursor.fetchone()["count"] == 0:
        seed_items = [
            ("🏗 Major Urban & Infrastructure Corridor Expansion", "Bengaluru Tech Belt, India", 12.9716, 77.5946, 18.4, "Urban Development", "🔴 High", "2026-07-15", "2.4 km² of previously undeveloped land experienced rapid industrial park construction."),
            ("🌳 Critical Canopy & Vegetation Clearing Detected", "Amazon Basin Sector B, Brazil", -3.4653, -62.2159, 14.2, "Deforestation", "🔴 High", "2026-07-18", "Satellite spectral delta confirms forest clearance along feeder transport corridors."),
            ("🌊 Inland Water Reservoir & Shoreline Contraction", "Southern Karnataka Lakes, India", 12.2958, 76.6394, 9.8, "Water Body Shrinkage", "🟠 Moderate", "2026-07-10", "NDWI index shows 9.8% contraction in water boundary area over 12 months."),
            ("🏗 Coastal Logistics Canopy & Warehouse Construction", "Dubai South Precinct, UAE", 25.2048, 55.2708, 12.1, "Industrial Expansion", "🟠 Moderate", "2026-07-19", "43 new structural storage units and solar arrays detected near port corridors.")
        ]
        cursor.executemany("""
        INSERT INTO change_feed (title, location, lat, lon, change_pct, category, severity, detected_date, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, seed_items)
        
    conn.commit()
    conn.close()
