import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from services.utils import sanitize_for_json

# Modern Tailwind-inspired Plotly color palettes
COLORS = [
    "#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", 
    "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1"
]

DEFAULT_LAYOUT = {
    "template": "plotly_white",
    "margin": {"l": 50, "r": 30, "t": 40, "b": 50},
    "font": {"family": "Inter, system-ui, sans-serif", "size": 12, "color": "#1f2937"},
    "paper_bgcolor": "rgba(0,0,0,0)",
    "plot_bgcolor": "rgba(0,0,0,0)",
    "hovermode": "closest",
    "autosize": True,
    "legend": {"orientation": "h", "yanchor": "bottom", "y": -0.25, "xanchor": "center", "x": 0.5}
}

def generate_automated_charts(df: pd.DataFrame, col_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """
    Automatically generates a diverse set of relevant, clean charts based on schema types.
    Returns a list of chart objects: { id, title, type, description, spec: { data, layout } }
    """
    charts = []
    num_cols = [c for c in df.columns if col_types.get(c) == "Numeric"]
    cat_cols = [c for c in df.columns if col_types.get(c) in ("Categorical", "Boolean")]
    dt_cols = [c for c in df.columns if col_types.get(c) == "Datetime"]
    
    # 1. Numeric Distributions (Histograms)
    for i, col in enumerate(num_cols[:3]):
        s = pd.to_numeric(df[col], errors="coerce").dropna()
        if len(s) > 0:
            hist_spec = {
                "data": [{
                    "x": s.tolist(),
                    "type": "histogram",
                    "marker": {"color": COLORS[i % len(COLORS)], "line": {"color": "#ffffff", "width": 1}},
                    "opacity": 0.85,
                    "name": col
                }],
                "layout": {
                    **DEFAULT_LAYOUT,
                    "title": {"text": f"Distribution of {col}", "font": {"size": 14, "weight": 600}},
                    "xaxis": {"title": col, "gridcolor": "#f3f4f6"},
                    "yaxis": {"title": "Frequency", "gridcolor": "#f3f4f6"}
                }
            }
            charts.append({
                "id": f"hist_{col}",
                "title": f"Distribution: {col}",
                "category": "Numeric Distribution",
                "description": f"Histogram showing the frequency distribution and spread of values in '{col}'.",
                "spec": sanitize_for_json(hist_spec)
            })

    # 2. Box Plots for Numeric Outliers & Spread
    if len(num_cols) > 0:
        box_data = []
        for i, col in enumerate(num_cols[:4]):
            s = pd.to_numeric(df[col], errors="coerce").dropna()
            if len(s) > 0:
                box_data.append({
                    "y": s.tolist(),
                    "type": "box",
                    "name": col,
                    "marker": {"color": COLORS[i % len(COLORS)]},
                    "boxpoints": "outliers"
                })
        box_spec = {
            "data": box_data,
            "layout": {
                **DEFAULT_LAYOUT,
                "title": {"text": "Quartile Spread & Outlier Comparison", "font": {"size": 14, "weight": 600}},
                "yaxis": {"title": "Value", "gridcolor": "#f3f4f6"}
            }
        }
        charts.append({
            "id": "box_summary",
            "title": "Quartiles & Outlier Spread",
            "category": "Numeric Comparison",
            "description": "Box plot displaying median, quartiles (IQR), and anomalous outlier data points.",
            "spec": sanitize_for_json(box_spec)
        })

    # 3. Categorical Bar Charts (Top categories, remainder into 'Other')
    for i, col in enumerate(cat_cols[:3]):
        s = df[col].dropna().astype(str)
        if len(s) > 0:
            val_counts = s.value_counts()
            if len(val_counts) > 10:
                top_10 = val_counts.head(9)
                other_sum = val_counts.iloc[9:].sum()
                x_labels = top_10.index.tolist() + ["Other"]
                y_values = top_10.values.tolist() + [int(other_sum)]
            else:
                x_labels = val_counts.index.tolist()
                y_values = val_counts.values.tolist()
                
            bar_spec = {
                "data": [{
                    "x": x_labels,
                    "y": y_values,
                    "type": "bar",
                    "marker": {"color": COLORS[(i + 2) % len(COLORS)]},
                    "text": [f"{v} ({round(v/len(s)*100, 1)}%)" for v in y_values],
                    "textposition": "auto"
                }],
                "layout": {
                    **DEFAULT_LAYOUT,
                    "title": {"text": f"Frequency: {col}", "font": {"size": 14, "weight": 600}},
                    "xaxis": {"title": col, "tickangle": -30, "gridcolor": "#f3f4f6"},
                    "yaxis": {"title": "Count", "gridcolor": "#f3f4f6"}
                }
            }
            charts.append({
                "id": f"bar_{col}",
                "title": f"Category Breakdown: {col}",
                "category": "Categorical Breakdown",
                "description": f"Frequency count and percentage share of top categories in '{col}'.",
                "spec": sanitize_for_json(bar_spec)
            })

    # 4. Scatter Plots for Correlated Numeric Pairs
    if len(num_cols) >= 2:
        clean_num_df = df[num_cols].apply(pd.to_numeric, errors='coerce').replace([np.inf, -np.inf], np.nan)
        valid_num_cols = [
            c for c in num_cols
            if clean_num_df[c].dropna().shape[0] > 5 and clean_num_df[c].std() > 0
        ]
        if len(valid_num_cols) >= 2:
            corr_mat = clean_num_df[valid_num_cols].corr().abs().fillna(0.0)
            corr_vals = corr_mat.to_numpy(copy=True)
            np.fill_diagonal(corr_vals, 0.0)
            corr_mat = pd.DataFrame(corr_vals, index=corr_mat.index, columns=corr_mat.columns)
            if corr_mat.max().max() > 0.2:
                # Find strongest correlated pair
                top_pair = corr_mat.unstack().idxmax()
                c1, c2 = top_pair
                pair_df = clean_num_df[[c1, c2]].dropna()
                if len(pair_df) > 2:
                    scatter_spec = {
                        "data": [{
                            "x": pair_df[c1].tolist(),
                            "y": pair_df[c2].tolist(),
                            "mode": "markers",
                            "type": "scatter",
                            "marker": {"color": "#4f46e5", "size": 7, "opacity": 0.7}
                        }],
                        "layout": {
                            **DEFAULT_LAYOUT,
                            "title": {"text": f"{c1} vs. {c2}", "font": {"size": 14, "weight": 600}},
                            "xaxis": {"title": c1, "gridcolor": "#f3f4f6"},
                            "yaxis": {"title": c2, "gridcolor": "#f3f4f6"}
                        }
                    }
                    charts.append({
                        "id": f"scatter_{c1}_{c2}",
                        "title": f"Correlation: {c1} vs {c2}",
                        "category": "Relationship",
                        "description": f"Scatter plot demonstrating the relationship and potential linear association between '{c1}' and '{c2}'.",
                        "spec": sanitize_for_json(scatter_spec)
                    })

    # 5. Categorical vs. Numeric Grouped Bar (Mean Comparison)
    if len(cat_cols) > 0 and len(num_cols) > 0:
        c_cat = cat_cols[0]
        c_num = num_cols[0]
        sub = df[[c_cat, c_num]].copy()
        sub[c_num] = pd.to_numeric(sub[c_num], errors="coerce")
        grouped = sub.groupby(c_cat)[c_num].agg(["mean", "median"]).dropna()
        if len(grouped) > 0:
            top_grouped = grouped.head(8)
            cat_num_spec = {
                "data": [
                    {
                        "x": top_grouped.index.astype(str).tolist(),
                        "y": [round(float(v), 2) for v in top_grouped["mean"].tolist()],
                        "name": "Mean",
                        "type": "bar",
                        "marker": {"color": "#4f46e5"}
                    },
                    {
                        "x": top_grouped.index.astype(str).tolist(),
                        "y": [round(float(v), 2) for v in top_grouped["median"].tolist()],
                        "name": "Median",
                        "type": "bar",
                        "marker": {"color": "#10b981"}
                    }
                ],
                "layout": {
                    **DEFAULT_LAYOUT,
                    "barmode": "group",
                    "title": {"text": f"Average {c_num} by {c_cat}", "font": {"size": 14, "weight": 600}},
                    "xaxis": {"title": c_cat, "tickangle": -25, "gridcolor": "#f3f4f6"},
                    "yaxis": {"title": f"{c_num} Average", "gridcolor": "#f3f4f6"}
                }
            }
            charts.append({
                "id": f"grouped_{c_cat}_{c_num}",
                "title": f"{c_num} by {c_cat}",
                "category": "Segmented Comparison",
                "description": f"Comparison of mean and median '{c_num}' across distinct segments of '{c_cat}'.",
                "spec": sanitize_for_json(cat_num_spec)
            })

    # 6. Datetime + Numeric Time Series Line Chart
    if len(dt_cols) > 0 and len(num_cols) > 0:
        dt_col = dt_cols[0]
        num_col = num_cols[0]
        ts_df = df[[dt_col, num_col]].copy()
        ts_df[dt_col] = pd.to_datetime(ts_df[dt_col], errors="coerce")
        ts_df[num_col] = pd.to_numeric(ts_df[num_col], errors="coerce")
        ts_df = ts_df.dropna().sort_values(by=dt_col)
        
        if len(ts_df) > 3:
            # Resample or aggregate if many points
            if len(ts_df) > 200:
                ts_df = ts_df.set_index(dt_col).resample('D').mean().reset_index().dropna()
                
            line_spec = {
                "data": [{
                    "x": [d.isoformat() if hasattr(d, 'isoformat') else str(d) for d in ts_df[dt_col]],
                    "y": [round(float(v), 2) for v in ts_df[num_col]],
                    "type": "scatter",
                    "mode": "lines+markers",
                    "marker": {"color": "#06b6d4", "size": 5},
                    "line": {"color": "#06b6d4", "width": 2}
                }],
                "layout": {
                    **DEFAULT_LAYOUT,
                    "title": {"text": f"Trend: {num_col} over Time", "font": {"size": 14, "weight": 600}},
                    "xaxis": {"title": dt_col, "gridcolor": "#f3f4f6"},
                    "yaxis": {"title": num_col, "gridcolor": "#f3f4f6"}
                }
            }
            charts.append({
                "id": f"ts_{dt_col}_{num_col}",
                "title": f"Time Series: {num_col}",
                "category": "Temporal Trend",
                "description": f"Chronological trajectory of '{num_col}' observed over '{dt_col}'.",
                "spec": sanitize_for_json(line_spec)
            })

    return charts

def build_custom_chart(
    df: pd.DataFrame,
    chart_type: str,
    x_col: str,
    y_col: Optional[str] = None,
    color_col: Optional[str] = None,
    agg_func: str = "none" # "none", "sum", "mean", "median", "count", "min", "max"
) -> Dict[str, Any]:
    """
    Builds a custom Plotly figure spec based on user selection.
    """
    chart_type = chart_type.lower()
    
    # Base layout
    layout = {
        **DEFAULT_LAYOUT,
        "title": {"text": f"{chart_type.capitalize()} Chart: {x_col}" + (f" vs. {y_col}" if y_col else ""), "font": {"size": 14, "weight": 600}},
        "xaxis": {"title": x_col, "gridcolor": "#f3f4f6"},
        "yaxis": {"title": y_col if y_col else "Count", "gridcolor": "#f3f4f6"}
    }
    
    # 1. Histogram
    if chart_type == "histogram":
        s = pd.to_numeric(df[x_col], errors='coerce').dropna() if pd.api.types.is_numeric_dtype(df[x_col]) else df[x_col].dropna()
        data = [{
            "x": s.tolist(),
            "type": "histogram",
            "marker": {"color": COLORS[0], "line": {"color": "#ffffff", "width": 1}},
            "opacity": 0.85
        }]
        return {"data": sanitize_for_json(data), "layout": layout}

    # 2. Box Plot
    if chart_type == "box":
        data = []
        if color_col and color_col in df.columns:
            for i, (grp_name, grp_df) in enumerate(df.groupby(color_col)):
                y_data = pd.to_numeric(grp_df[y_col or x_col], errors='coerce').dropna().tolist()
                data.append({
                    "y": y_data,
                    "type": "box",
                    "name": str(grp_name),
                    "marker": {"color": COLORS[i % len(COLORS)]}
                })
        else:
            y_data = pd.to_numeric(df[y_col or x_col], errors='coerce').dropna().tolist()
            data = [{
                "y": y_data,
                "type": "box",
                "name": y_col or x_col,
                "marker": {"color": COLORS[0]}
            }]
        return {"data": sanitize_for_json(data), "layout": layout}

    # 3. Pie Chart
    if chart_type == "pie":
        val_counts = df[x_col].dropna().astype(str).value_counts().head(10)
        data = [{
            "labels": val_counts.index.tolist(),
            "values": val_counts.values.tolist(),
            "type": "pie",
            "hole": 0.3,
            "marker": {"colors": COLORS}
        }]
        return {"data": sanitize_for_json(data), "layout": layout}

    # 4. Bar / Line / Scatter with Aggregation
    plot_df = df.dropna(subset=[x_col] + ([y_col] if y_col else [])).copy()
    
    if agg_func != "none" and y_col and y_col in plot_df.columns:
        plot_df[y_col] = pd.to_numeric(plot_df[y_col], errors="coerce")
        if agg_func == "sum":
            agg_series = plot_df.groupby(x_col)[y_col].sum()
        elif agg_func == "mean":
            agg_series = plot_df.groupby(x_col)[y_col].mean()
        elif agg_func == "median":
            agg_series = plot_df.groupby(x_col)[y_col].median()
        elif agg_func == "count":
            agg_series = plot_df.groupby(x_col)[y_col].count()
        elif agg_func == "min":
            agg_series = plot_df.groupby(x_col)[y_col].min()
        elif agg_func == "max":
            agg_series = plot_df.groupby(x_col)[y_col].max()
        else:
            agg_series = plot_df.groupby(x_col)[y_col].mean()
            
        x_vals = agg_series.index.astype(str).tolist()
        y_vals = [round(float(v), 2) for v in agg_series.values]
        
        trace = {
            "x": x_vals,
            "y": y_vals,
            "type": "bar" if chart_type == "bar" else "scatter",
            "mode": "lines+markers" if chart_type == "line" else ("markers" if chart_type == "scatter" else None),
            "marker": {"color": COLORS[0]}
        }
        return {"data": sanitize_for_json([trace]), "layout": layout}
        
    # Unaggregated Bar / Line / Scatter
    if chart_type == "bar":
        if y_col and y_col in plot_df.columns:
            plot_df[y_col] = pd.to_numeric(plot_df[y_col], errors="coerce")
            x_vals = plot_df[x_col].head(50).astype(str).tolist()
            y_vals = plot_df[y_col].head(50).tolist()
        else:
            vc = plot_df[x_col].value_counts().head(20)
            x_vals = vc.index.astype(str).tolist()
            y_vals = vc.values.tolist()
            
        data = [{
            "x": x_vals,
            "y": y_vals,
            "type": "bar",
            "marker": {"color": COLORS[0]}
        }]
    elif chart_type == "line":
        data = [{
            "x": plot_df[x_col].head(200).astype(str).tolist(),
            "y": pd.to_numeric(plot_df[y_col], errors='coerce').head(200).tolist() if y_col else plot_df.index.head(200).tolist(),
            "type": "scatter",
            "mode": "lines+markers",
            "marker": {"color": COLORS[1]}
        }]
    else: # scatter
        data = [{
            "x": pd.to_numeric(plot_df[x_col], errors='coerce').head(500).tolist() if pd.api.types.is_numeric_dtype(plot_df[x_col]) else plot_df[x_col].head(500).tolist(),
            "y": pd.to_numeric(plot_df[y_col], errors='coerce').head(500).tolist() if y_col else plot_df.index.head(500).tolist(),
            "type": "scatter",
            "mode": "markers",
            "marker": {"color": COLORS[2], "size": 8, "opacity": 0.75}
        }]
        
    return {"data": sanitize_for_json(data), "layout": layout}
