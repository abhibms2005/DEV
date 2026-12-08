import io
import uuid
from pathlib import Path
import pandas as pd
from typing import Optional, List, Dict, Any
from urllib.parse import quote
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, JSONResponse, HTMLResponse
from pydantic import BaseModel

from services.utils import sanitize_for_json, sanitize_dataframe_preview
from services.data_loader import inspect_excel_sheets, load_dataset, infer_column_types
from services.session_manager import (
    create_session, get_session, update_cleaned_df, reset_to_raw, delete_session
)
from services.cleaner import one_click_auto_clean, apply_granular_cleaning
from services.eda import (
    calculate_health_score, column_quality_audit, duplicate_summary,
    outlier_detection_summary, numeric_summary, categorical_summary, correlation_matrix
)
from services.chart_generator import generate_automated_charts, build_custom_chart
from services.insights import generate_insights_summary
from services.report_generator import generate_html_report

app = FastAPI(
    title="SmartData Analytics Engine",
    description="Schema-agnostic automated data exploration and visualization API",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models for Requests ---
class GranularCleanRequest(BaseModel):
    remove_duplicates: bool = False
    strip_whitespace: bool = False
    drop_columns: Optional[List[str]] = None
    type_overrides: Optional[Dict[str, str]] = None
    global_missing_strategy: str = "none" # "none", "drop_rows", "fill_median", "fill_mean", "fill_mode", "fill_custom"
    global_custom_value: Optional[str] = None
    column_missing_strategies: Optional[Dict[str, Dict[str, Any]]] = None

class CustomChartRequest(BaseModel):
    chart_type: str # "bar", "line", "scatter", "histogram", "box", "pie"
    x_col: str
    y_col: Optional[str] = None
    color_col: Optional[str] = None
    agg_func: str = "none" # "none", "sum", "mean", "median", "count", "min", "max"

# --- Utility session getter ---
def resolve_session(session_id: str):
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Dataset session not found or expired. Please upload your file.")
    return session

# --- Routes ---

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "SmartData Engine", "version": "1.0.0"}

@app.post("/api/upload/inspect")
async def inspect_sheets(file: UploadFile = File(...)):
    """
    Inspects an Excel file to return list of sheets if multi-sheet.
    """
    content = await file.read()
    filename = file.filename or "uploaded_file"
    file_lower = filename.lower()
    
    if file_lower.endswith((".xlsx", ".xls")):
        sheets = inspect_excel_sheets(content, filename)
        return {"filename": filename, "is_excel": True, "sheets": sheets}
    return {"filename": filename, "is_excel": False, "sheets": []}

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    sheet_name: Optional[str] = Form(None)
):
    """
    Uploads a dataset (.csv, .xlsx, .xls), initializes session and returns initial KPIs.
    """
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
        
    filename = file.filename or "dataset.csv"
    try:
        df, detected_format = load_dataset(content, filename, sheet_name)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")
        
    if df.empty or len(df.columns) == 0:
        raise HTTPException(status_code=400, detail="Uploaded dataset contains no rows or columns.")
        
    session_id = str(uuid.uuid4())
    session = create_session(session_id, filename, detected_format, df)
    
    col_types = session["column_types"]
    numeric_count = sum(1 for t in col_types.values() if t == "Numeric")
    cat_count = sum(1 for t in col_types.values() if t in ("Categorical", "Boolean"))
    dt_count = sum(1 for t in col_types.values() if t == "Datetime")
    
    return sanitize_for_json({
        "session_id": session_id,
        "filename": filename,
        "format": detected_format,
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "numeric_columns": numeric_count,
        "categorical_columns": cat_count,
        "datetime_columns": dt_count,
        "file_size_bytes": len(content),
        "column_types": col_types
    })

@app.get("/api/dataset/{session_id}/preview")
def get_dataset_preview(
    session_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=100),
    search: Optional[str] = Query(None),
    sort_by: Optional[str] = Query(None),
    sort_dir: Optional[str] = Query("asc")
):
    """
    Returns paginated, searchable, sortable view of the active cleaned dataset.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"].copy()
    
    # Text search across all columns
    if search:
        search_lower = search.lower().strip()
        mask = df.astype(str).apply(lambda row: row.str.lower().str.contains(search_lower, regex=False).any(), axis=1)
        df = df[mask]
        
    # Column sorting
    if sort_by and sort_by in df.columns:
        ascending = sort_dir.lower() == "asc"
        df = df.sort_values(by=sort_by, ascending=ascending)
        
    total_matching = len(df)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paged_slice = df.iloc[start_idx:end_idx]
    
    records = sanitize_dataframe_preview(paged_slice, max_rows=page_size)
    
    col_types = session["column_types"]
    columns_meta = [{"name": c, "type": col_types.get(c, "Categorical")} for c in df.columns]
    
    return sanitize_for_json({
        "columns": columns_meta,
        "total_rows": total_matching,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total_matching + page_size - 1) // page_size),
        "data": records
    })

@app.get("/api/dataset/{session_id}/quality")
def get_data_quality(session_id: str):
    """
    Data quality analysis: health score, column audit, duplicate analysis, outliers.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    
    health = calculate_health_score(df)
    audit = column_quality_audit(df, col_types)
    dups = duplicate_summary(df)
    outliers = outlier_detection_summary(df, col_types)
    
    return sanitize_for_json({
        "health": health,
        "audit": audit,
        "duplicates": dups,
        "outliers": outliers
    })

@app.post("/api/dataset/{session_id}/clean/auto")
def auto_clean_dataset(session_id: str):
    """
    Applies one-click auto cleaning and logs diff.
    """
    session = resolve_session(session_id)
    cleaned_df, diff = one_click_auto_clean(session["cleaned_df"])
    update_cleaned_df(session_id, cleaned_df, "One-Click Auto-Clean")
    
    return sanitize_for_json({
        "success": True,
        "diff": diff,
        "total_rows": len(cleaned_df),
        "total_columns": len(cleaned_df.columns),
        "column_types": session["column_types"]
    })

@app.post("/api/dataset/{session_id}/clean/granular")
def granular_clean_dataset(session_id: str, req: GranularCleanRequest):
    """
    Applies granular user-selected cleaning rules.
    """
    session = resolve_session(session_id)
    cleaned_df, diff = apply_granular_cleaning(
        session["cleaned_df"],
        remove_duplicates=req.remove_duplicates,
        strip_whitespace=req.strip_whitespace,
        drop_columns=req.drop_columns,
        type_overrides=req.type_overrides,
        global_missing_strategy=req.global_missing_strategy,
        global_custom_value=req.global_custom_value,
        column_missing_strategies=req.column_missing_strategies
    )
    update_cleaned_df(session_id, cleaned_df, "Granular Custom Cleaning")
    
    return sanitize_for_json({
        "success": True,
        "diff": diff,
        "total_rows": len(cleaned_df),
        "total_columns": len(cleaned_df.columns),
        "column_types": session["column_types"]
    })

@app.post("/api/dataset/{session_id}/reset")
def reset_dataset(session_id: str):
    """
    Resets active cleaned dataset back to original raw state.
    """
    session = reset_to_raw(session_id)
    return sanitize_for_json({
        "success": True,
        "total_rows": len(session["cleaned_df"]),
        "total_columns": len(session["cleaned_df"].columns),
        "column_types": session["column_types"]
    })

@app.get("/api/dataset/{session_id}/eda")
def get_eda_metrics(session_id: str):
    """
    Exploratory Data Analysis: numeric summary table, categorical summary cards, correlation matrix.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    
    num_stats = numeric_summary(df, col_types)
    cat_stats = categorical_summary(df, col_types)
    corr = correlation_matrix(df, col_types)
    
    return sanitize_for_json({
        "numeric_summary": num_stats,
        "categorical_summary": cat_stats,
        "correlation": corr
    })

@app.get("/api/dataset/{session_id}/charts/automated")
def get_automated_charts_endpoint(session_id: str):
    """
    Returns automated Plotly chart specifications.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    
    charts = generate_automated_charts(df, col_types)
    return sanitize_for_json({"charts": charts})

@app.post("/api/dataset/{session_id}/charts/custom")
def get_custom_chart_endpoint(session_id: str, req: CustomChartRequest):
    """
    Generates a custom Plotly figure spec based on user configuration.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    
    if req.x_col not in df.columns:
        raise HTTPException(status_code=400, detail=f"X column '{req.x_col}' does not exist.")
    if req.y_col and req.y_col not in df.columns:
        raise HTTPException(status_code=400, detail=f"Y column '{req.y_col}' does not exist.")
        
    spec = build_custom_chart(
        df,
        chart_type=req.chart_type,
        x_col=req.x_col,
        y_col=req.y_col,
        color_col=req.color_col,
        agg_func=req.agg_func
    )
    return sanitize_for_json({"spec": spec})

@app.get("/api/dataset/{session_id}/patterns")
def get_patterns(session_id: str):
    """
    Identifies patterns: strong correlations, outliers, class imbalances, trends.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    
    corr = correlation_matrix(df, col_types)
    outliers = outlier_detection_summary(df, col_types)
    cat_stats = categorical_summary(df, col_types)
    
    strong_corrs = [p for p in corr.get("strongest_pairs", []) if p["abs_r"] >= 0.6]
    imbalances = [c for c in cat_stats if c["top_share"] >= 50.0]
    
    return sanitize_for_json({
        "strong_correlations": strong_corrs,
        "severe_outliers": outliers,
        "dominant_categories": imbalances
    })

@app.get("/api/dataset/{session_id}/summary")
def get_summary(session_id: str):
    """
    Returns natural language executive summary sections.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    history = session["cleaning_history"]
    
    summary = generate_insights_summary(df, col_types, history)
    return sanitize_for_json({"summary": summary})

def _content_disposition(filename: str) -> str:
    safe_ascii = filename.replace('"', "").replace("\r", "").replace("\n", "")
    encoded = quote(filename)
    return f'attachment; filename="{safe_ascii}"; filename*=UTF-8\'\'{encoded}'

@app.get("/api/dataset/{session_id}/export/csv")
def export_csv(session_id: str):
    """
    Downloads active cleaned dataset as CSV.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    stem = Path(session['filename']).stem
    
    csv_bytes = df.to_csv(index=False).encode("utf-8")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": _content_disposition(f"cleaned_{stem}.csv")}
    )

@app.get("/api/dataset/{session_id}/export/excel")
def export_excel(session_id: str):
    """
    Downloads active cleaned dataset as Excel (.xlsx).
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    stem = Path(session['filename']).stem
    
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Cleaned Data")
    output.seek(0)
    
    return Response(
        content=output.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": _content_disposition(f"cleaned_{stem}.xlsx")}
    )

@app.get("/api/dataset/{session_id}/export/report", response_class=HTMLResponse)
def export_report(session_id: str):
    """
    Generates downloadable / printable self-contained standalone HTML report.
    """
    session = resolve_session(session_id)
    df = session["cleaned_df"]
    col_types = session["column_types"]
    
    health = calculate_health_score(df)
    audit = column_quality_audit(df, col_types)
    outliers = outlier_detection_summary(df, col_types)
    num_stats = numeric_summary(df, col_types)
    cat_stats = categorical_summary(df, col_types)
    insights = generate_insights_summary(df, col_types, session["cleaning_history"])
    
    html_content = generate_html_report(
        filename=session["filename"],
        session_id=session_id,
        df=df,
        col_types=col_types,
        health=health,
        audit=audit,
        outliers=outliers,
        numeric_stats=num_stats,
        cat_stats=cat_stats,
        insights=insights,
        cleaning_history=session["cleaning_history"]
    )
    
    return HTMLResponse(content=html_content)
