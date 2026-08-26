import cv2
import numpy as np
import io
import base64
from PIL import Image
from skimage.metrics import structural_similarity as ssim

def calculate_ndvi(img_arr: np.ndarray) -> np.ndarray:
    """Approximate Normalized Difference Vegetation Index from RGB (Green vs Red)."""
    red = img_arr[:, :, 0].astype(float)
    green = img_arr[:, :, 1].astype(float)
    denom = green + red + 1e-5
    ndvi = (green - red) / denom
    return ndvi

def calculate_ndwi(img_arr: np.ndarray) -> np.ndarray:
    """Approximate Normalized Difference Water Index from RGB (Blue vs Red)."""
    red = img_arr[:, :, 0].astype(float)
    blue = img_arr[:, :, 2].astype(float)
    denom = blue + red + 1e-5
    ndwi = (blue - red) / denom
    return ndwi

def calculate_ndbi(img_arr: np.ndarray) -> np.ndarray:
    """Approximate Built-up Index (Red vs Green)."""
    red = img_arr[:, :, 0].astype(float)
    green = img_arr[:, :, 1].astype(float)
    denom = red + green + 1e-5
    ndbi = (red - green) / denom
    return ndbi

def pil_to_base64(img: Image.Image) -> str:
    """Convert PIL Image to base64 data URL."""
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{img_str}"

def analyze_image_pair(before_pil: Image.Image, after_pil: Image.Image, bbox_area_km2: float = 25.0) -> dict:
    """
    Core CV Change Detection Pipeline:
    Compares before & after imagery, computes spectral metrics, change mask,
    classifies events, estimates object counts, and returns full analytics.
    """
    # Resize to uniform 512x512 array
    b_img = before_pil.resize((512, 512))
    a_img = after_pil.resize((512, 512))
    
    b_arr = np.array(b_img)
    a_arr = np.array(a_img)
    
    # 1. Spectral Index Analysis
    ndvi_before = calculate_ndvi(b_arr)
    ndvi_after = calculate_ndvi(a_arr)
    veg_delta = np.mean(ndvi_after) - np.mean(ndvi_before)
    veg_pct_before = max(0, min(100, float(np.mean(ndvi_before > 0.1) * 100)))
    veg_pct_after = max(0, min(100, float(np.mean(ndvi_after > 0.1) * 100)))
    
    ndwi_before = calculate_ndwi(b_arr)
    ndwi_after = calculate_ndwi(a_arr)
    water_pct_before = max(0, min(100, float(np.mean(ndwi_before > 0.15) * 100)))
    water_pct_after = max(0, min(100, float(np.mean(ndwi_after > 0.15) * 100)))
    
    ndbi_before = calculate_ndbi(b_arr)
    ndbi_after = calculate_ndbi(a_arr)
    built_pct_before = max(0, min(100, float(np.mean(ndbi_before > 0.05) * 100)))
    built_pct_after = max(0, min(100, float(np.mean(ndbi_after > 0.05) * 100)))
    
    # 2. SSIM & Multi-Band Change Delta Matrix
    gray_b = cv2.cvtColor(b_arr, cv2.COLOR_RGB2GRAY)
    gray_a = cv2.cvtColor(a_arr, cv2.COLOR_RGB2GRAY)
    
    score, diff_ssim = ssim(gray_b, gray_a, full=True)
    
    # Calculate Canny Structural Edge Deltas (detects new buildings / road corridors)
    edges_b = cv2.Canny(gray_b, 50, 130)
    edges_a = cv2.Canny(gray_a, 50, 130)
    edge_diff = cv2.absdiff(edges_a, edges_b)
    
    # Calculate Absolute Color & Luminance Deltas
    abs_lum = cv2.absdiff(gray_b, gray_a)
    ndvi_diff = np.abs(ndvi_after - ndvi_before)
    ndbi_diff = np.abs(ndbi_after - ndbi_before)
    
    # Detect real physical surface changes (new concrete, cleared ground, road corridors)
    # Triggered when structural edges mismatch (Canny delta) OR significant spectral band shift occurs
    change_mask = ((abs_lum > 35) & ((edge_diff > 0) | (ndvi_diff > 0.08) | (ndbi_diff > 0.08))).astype(np.uint8) * 255
    
    blurred = cv2.GaussianBlur(change_mask, (5, 5), 0)
    _, thresh = cv2.threshold(blurred, 20, 255, cv2.THRESH_BINARY)
    
    # Morphological cleaning to isolate real physical changes
    kernel_open = cv2.getStructuringElement(cv2.MORPH_RECT, (4, 4))
    kernel_close = cv2.getStructuringElement(cv2.MORPH_RECT, (6, 6))
    cleaned_mask = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel_open)
    cleaned_mask = cv2.morphologyEx(cleaned_mask, cv2.MORPH_CLOSE, kernel_close)
    
    # Calculate percentage of total area changed
    changed_pixels = np.count_nonzero(cleaned_mask)
    total_pixels = 512 * 512
    change_pct = round((changed_pixels / total_pixels) * 100, 2)
    changed_area_km2 = round((change_pct / 100.0) * bbox_area_km2, 2)

    
    # 3. Contour Detection & Object Segmentation
    contours, _ = cv2.findContours(cleaned_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    detected_events = []
    total_structures = 0
    total_roads = 0
    
    # Overlay canvas creation (Clean Cyan polygon fill & outline directly over changed pixels)
    mask_overlay = a_arr.copy()
    
    # Filter significant change clusters
    sorted_contours = sorted([c for c in contours if cv2.contourArea(c) >= 300], key=cv2.contourArea, reverse=True)
    
    for idx, c in enumerate(sorted_contours[:10]): # Top 10 major change events
        area = cv2.contourArea(c)
        x, y, w, h = cv2.boundingRect(c)
        aspect_ratio = float(w) / h if h > 0 else 1.0
        event_area_km2 = round((area / total_pixels) * bbox_area_km2, 3)
        
        sub_ndvi_b = np.mean(ndvi_before[y:y+h, x:x+w])
        sub_ndvi_a = np.mean(ndvi_after[y:y+h, x:x+w])
        sub_ndbi_a = np.mean(ndbi_after[y:y+h, x:x+w])
        
        if aspect_ratio > 3.0 or aspect_ratio < 0.33:
            cat = "Infrastructure Corridor"
            total_roads += 1
            confidence = 88
        elif sub_ndvi_b > 0.15 and sub_ndvi_a < 0.05:
            cat = "Vegetation Loss / Land Clearing"
            confidence = 92
        elif sub_ndbi_a > 0.05:
            cat = "Urban Construction"
            total_structures += max(1, int(area / 400))
            confidence = 90
        elif (water_pct_after - water_pct_before) > 2.0:
            cat = "Water Dynamics / Shrinkage"
            confidence = 85
        else:
            cat = "Surface Industrial Expansion"
            total_structures += 1
            confidence = 84
            
        detected_events.append({
            "id": f"event-{idx+1}",
            "category": cat,
            "area_km2": event_area_km2,
            "confidence": confidence,
            "bbox": [x, y, w, h],
            "center": [x + w//2, y + h//2]
        })
        
        # Draw sleek cyan contour outline around actual change polygons (NO red boxes!)
        cv2.drawContours(mask_overlay, [c], -1, (0, 242, 254), 2)
        
    # Semi-transparent cyan glow over actual changed pixels
    mask_indices = cleaned_mask > 0
    mask_overlay[mask_indices, 0] = np.clip(mask_overlay[mask_indices, 0] * 0.4 + 0, 0, 255)
    mask_overlay[mask_indices, 1] = np.clip(mask_overlay[mask_indices, 1] * 0.4 + 210, 0, 255)
    mask_overlay[mask_indices, 2] = np.clip(mask_overlay[mask_indices, 2] * 0.4 + 255, 0, 255)
    
    mask_pil = Image.fromarray(mask_overlay)
    mask_base64 = pil_to_base64(mask_pil)


    
    return {
        "overall_change_pct": change_pct,
        "changed_area_km2": changed_area_km2,
        "structural_similarity": round(float(score), 4),
        "environmental_metrics": {
            "vegetation_pct_before": round(veg_pct_before, 1),
            "vegetation_pct_after": round(veg_pct_after, 1),
            "vegetation_delta_pct": round(veg_pct_after - veg_pct_before, 1),
            "water_pct_before": round(water_pct_before, 1),
            "water_pct_after": round(water_pct_after, 1),
            "water_delta_pct": round(water_pct_after - water_pct_before, 1),
            "builtup_pct_before": round(built_pct_before, 1),
            "builtup_pct_after": round(built_pct_after, 1),
            "builtup_delta_pct": round(built_pct_after - built_pct_before, 1),
        },
        "object_detection": {
            "new_structures_detected": total_structures,
            "road_corridors_detected": total_roads,
            "total_change_clusters": len(detected_events)
        },
        "events": detected_events,
        "change_mask_base64": mask_base64
    }
