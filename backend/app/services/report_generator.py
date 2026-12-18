import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

CREATOR = {
    "name": "Yashank Rajvanshi",
    "email": "yashank1103@gmail.com",
    "github": "github.com/Yashank11",
    "linkedin": "linkedin.com/in/yashank-rajvanshi-a562a1226",
}


def _footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#CBD5E1'))
    canvas.line(36, 30, doc.pagesize[0] - 36, 30)
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(colors.HexColor('#64748B'))
    canvas.drawString(36, 19, f"TerraLens, created by {CREATOR['name']} · {CREATOR['email']} · {CREATOR['github']}")
    canvas.drawRightString(doc.pagesize[0] - 36, 19, f"Page {doc.page}")
    canvas.restoreState()

def generate_pdf_report(investigation_data: dict) -> bytes:
    """Generates printable PDF Intelligence Report from investigation results."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    story = []
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0F172A')
    )
    
    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#2563EB'),
        spaceBefore=10,
        spaceAfter=6
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor('#334155')
    )
    
    # Title Header
    story.append(Paragraph("TERRALENS AI — EARTH INTELLIGENCE REPORT", title_style))
    story.append(Paragraph(f"Prepared with TerraLens · created by <b>{CREATOR['name']}</b>", body_style))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#2563EB'), spaceBefore=6, spaceAfter=12))
    
    loc = investigation_data.get("location", {})
    tf = investigation_data.get("timeframe", {})
    cv = investigation_data.get("cv_results", {})
    ev = investigation_data.get("evidence_results", {})
    
    # Summary Table
    meta_data = [
        [Paragraph("<b>Target Location:</b>", body_style), Paragraph(f"{loc.get('name', 'N/A')}", body_style)],
        [Paragraph("<b>Coordinates:</b>", body_style), Paragraph(f"Lat {loc.get('lat')}, Lon {loc.get('lon')}", body_style)],
        [Paragraph("<b>Analysis Window:</b>", body_style), Paragraph(f"{tf.get('from')} ➔ {tf.get('to')}", body_style)],
        [Paragraph("<b>Surface Change:</b>", body_style), Paragraph(f"{cv.get('overall_change_pct', 0)}% ({cv.get('changed_area_km2', 0)} km²)", body_style)],
        [Paragraph("<b>Evidence Confidence:</b>", body_style), Paragraph(f"{ev.get('evidence_confidence_score', 0)}%", body_style)]
    ]
    
    t = Table(meta_data, colWidths=[130, 400])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#E2E8F0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('PADDING', (0,0), (-1,-1), 6)
    ]))
    story.append(t)
    story.append(Spacer(1, 14))
    
    # Environmental Metrics Table
    story.append(Paragraph("1. SATELLITE & ENVIRONMENTAL ANALYTICS", h2_style))
    env = cv.get("environmental_metrics", {})
    obj = cv.get("object_detection", {})
    
    env_data = [
        ["Indicator Metric", "Before Snapshot", "After Snapshot", "Net Delta"],
        ["Vegetation Index (NDVI)", f"{env.get('vegetation_pct_before')}%", f"{env.get('vegetation_pct_after')}%", f"{env.get('vegetation_delta_pct')}%"],
        ["Water Bodies (NDWI)", f"{env.get('water_pct_before')}%", f"{env.get('water_pct_after')}%", f"{env.get('water_delta_pct')}%"],
        ["Built-up Area (NDBI)", f"{env.get('builtup_pct_before')}%", f"{env.get('builtup_pct_after')}%", f"+{env.get('builtup_delta_pct')}%"],
        ["New Concrete Structures", "-", "-", f"{obj.get('new_structures_detected')} detected"],
        ["Road Transport Corridors", "-", "-", f"{obj.get('road_corridors_detected')} detected"]
    ]
    
    t_env = Table(env_data, colWidths=[180, 110, 110, 130])
    t_env.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('PADDING', (0,0), (-1,-1), 5),
        ('ALIGN', (1,0), (-1,-1), 'CENTER')
    ]))
    story.append(t_env)
    story.append(Spacer(1, 14))
    
    # Executive Intelligence Text
    story.append(Paragraph("2. AI INVESTIGATOR EXECUTIVE ASSESSMENT", h2_style))
    report_text = investigation_data.get("intelligence_report", "No report text available.")
    for para in report_text.split("\n\n"):
        if para.strip():
            story.append(Paragraph(para.replace("\n", "<br/>"), body_style))
            story.append(Spacer(1, 6))

    # About the creator
    story.append(Paragraph("ABOUT THE CREATOR", h2_style))
    story.append(Paragraph(
        f"<b>{CREATOR['name']}</b><br/>"
        f"{CREATOR['email']} · {CREATOR['github']} · {CREATOR['linkedin']}",
        body_style,
    ))

    doc.build(story, onFirstPage=_footer, onLaterPages=_footer)
    buffer.seek(0)
    return buffer.getvalue()
