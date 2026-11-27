import pandas as pd
import numpy as np
from typing import Dict, Any, List
from services.eda import calculate_health_score, outlier_detection_summary, correlation_matrix

def generate_insights_summary(df: pd.DataFrame, col_types: Dict[str, str], cleaning_history: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Transforms statistical findings into structured plain-English insights
    across four thematic areas:
    1. Dataset Overview
    2. Data Health & Cleaning
    3. Key Trends & Relationships
    4. Notable Anomalies
    """
    total_rows = len(df)
    total_cols = len(df.columns)
    
    num_cols = [c for c in df.columns if col_types.get(c) == "Numeric"]
    cat_cols = [c for c in df.columns if col_types.get(c) == "Categorical"]
    dt_cols = [c for c in df.columns if col_types.get(c) == "Datetime"]
    bool_cols = [c for c in df.columns if col_types.get(c) == "Boolean"]
    
    health = calculate_health_score(df)
    corr_info = correlation_matrix(df, col_types)
    outliers = outlier_detection_summary(df, col_types)
    
    # --- 1. Dataset Overview ---
    overview_bullets = []
    overview_bullets.append(
        f"The active dataset contains **{total_rows:,} records** across **{total_cols} columns**."
    )
    type_breakdown = []
    if num_cols: type_breakdown.append(f"{len(num_cols)} Numeric")
    if cat_cols: type_breakdown.append(f"{len(cat_cols)} Categorical")
    if dt_cols: type_breakdown.append(f"{len(dt_cols)} Datetime")
    if bool_cols: type_breakdown.append(f"{len(bool_cols)} Boolean")
    
    overview_bullets.append(
        f"Detected schema composition: **{', '.join(type_breakdown) if type_breakdown else 'None'}**."
    )
    if dt_cols:
        dt_col = dt_cols[0]
        parsed_dates = pd.to_datetime(df[dt_col], errors="coerce").dropna()
        if len(parsed_dates) > 0:
            min_date = parsed_dates.min().strftime('%Y-%m-%d')
            max_date = parsed_dates.max().strftime('%Y-%m-%d')
            overview_bullets.append(
                f"Temporal coverage span: Records in column **'{dt_col}'** extend from **{min_date}** to **{max_date}**."
            )
            
    # --- 2. Data Health & Cleaning ---
    health_bullets = []
    health_bullets.append(
        f"Overall Data Health Score is **{health['score']}/100** ({health['rating']}). {health['summary']}"
    )
    missing_cells = int(df.isna().sum().sum())
    dup_rows = int(df.duplicated().sum())
    
    if missing_cells == 0:
        health_bullets.append("Completeness is optimal: **0 missing cells** detected across the entire active dataset.")
    else:
        health_bullets.append(f"Contains **{missing_cells:,} missing values** ({health['missing_percentage']}% of all cells).")
        
    if dup_rows == 0:
        health_bullets.append("Uniqueness is intact: **0 duplicate rows** found.")
    else:
        health_bullets.append(f"Contains **{dup_rows:,} duplicate records** ({health['duplicate_percentage']}% of dataset).")
        
    if cleaning_history:
        health_bullets.append(
            f"**{len(cleaning_history)} cleaning operation(s)** applied so far (e.g. {cleaning_history[-1].get('action', 'Data update')})."
        )
    else:
        health_bullets.append("Currently viewing the original raw upload with no cleaning transformations applied.")

    # --- 3. Key Trends & Relationships ---
    trend_bullets = []
    strong_corrs = [p for p in corr_info.get("strongest_pairs", []) if p["abs_r"] >= 0.6]
    moderate_corrs = [p for p in corr_info.get("strongest_pairs", []) if 0.4 <= p["abs_r"] < 0.6]
    
    if strong_corrs:
        for p in strong_corrs[:3]:
            direction = "positive" if p["r"] > 0 else "negative"
            meaning = "both increase together" if p["r"] > 0 else "one increases as the other decreases"
            trend_bullets.append(
                f"Strong {direction} correlation between **'{p['col1']}'** and **'{p['col2']}'** ($r = {p['r']}$), meaning {meaning}."
            )
    elif moderate_corrs:
        p = moderate_corrs[0]
        trend_bullets.append(
            f"Moderate correlation between **'{p['col1']}'** and **'{p['col2']}'** ($r = {p['r']}$). Potential relationship worth monitoring."
        )
    else:
        trend_bullets.append("No strong linear correlations ($|r| \\ge 0.6$) were observed between the numerical attributes.")

    # Check for dominant categories
    for col in cat_cols[:3]:
        s = df[col].dropna()
        if len(s) > 0:
            top_cat = s.value_counts().index[0]
            top_pct = round((s.value_counts().iloc[0] / len(s)) * 100, 1)
            if top_pct >= 50.0:
                trend_bullets.append(
                    f"Class concentration in **'{col}'**: Category **'{top_cat}'** dominates, accounting for **{top_pct}%** of all entries."
                )

    # Time series trajectory check
    if dt_cols and num_cols:
        dt_col = dt_cols[0]
        num_col = num_cols[0]
        ts = df[[dt_col, num_col]].dropna().copy()
        ts[dt_col] = pd.to_datetime(ts[dt_col], errors='coerce')
        ts[num_col] = pd.to_numeric(ts[num_col], errors='coerce')
        ts = ts.dropna().sort_values(by=dt_col)
        if len(ts) >= 10:
            first_val = ts[num_col].head(max(1, int(len(ts)*0.1))).mean()
            last_val = ts[num_col].tail(max(1, int(len(ts)*0.1))).mean()
            if first_val > 0:
                pct_change = round(((last_val - first_val) / first_val) * 100, 1)
                trend_str = "upward growth" if pct_change > 5 else ("downward decline" if pct_change < -5 else "stable trajectory")
                trend_bullets.append(
                    f"Overall chronological trend: Metric **'{num_col}'** showed a {trend_str} ({'+' if pct_change>0 else ''}{pct_change}%) over the timeline."
                )

    # --- 4. Notable Anomalies ---
    anomaly_bullets = []
    if outliers:
        total_outlier_instances = sum(o["count"] for o in outliers)
        affected_cols = [o["column"] for o in outliers]
        anomaly_bullets.append(
            f"**{total_outlier_instances} statistical outliers** detected via the IQR rule across {len(affected_cols)} numeric columns: {', '.join(affected_cols[:4])}."
        )
        # Highlight most severe outlier column
        worst_outlier = max(outliers, key=lambda x: x["percentage"])
        anomaly_bullets.append(
            f"Highest outlier concentration is in **'{worst_outlier['column']}'** with **{worst_outlier['percentage']}%** of its data points exceeding statistical boundaries [Boundaries: {worst_outlier['lower_bound']} to {worst_outlier['upper_bound']}]."
        )
    else:
        anomaly_bullets.append("No severe numerical outliers detected using standard 1.5 IQR bounds.")

    # Check for constant or quasi-constant columns
    constant_cols = [col for col in df.columns if df[col].nunique(dropna=True) <= 1]
    if constant_cols:
        anomaly_bullets.append(
            f"Constant / Zero Variance Columns: **{', '.join(constant_cols)}** provide no variance and can likely be safely dropped."
        )

    # Return structured categories
    return {
        "overview": {
            "title": "Dataset Overview",
            "bullets": overview_bullets
        },
        "health_and_cleaning": {
            "title": "Data Health & Cleaning",
            "bullets": health_bullets
        },
        "trends_and_relationships": {
            "title": "Key Trends & Relationships",
            "bullets": trend_bullets
        },
        "notable_anomalies": {
            "title": "Notable Anomalies",
            "bullets": anomaly_bullets
        }
    }
