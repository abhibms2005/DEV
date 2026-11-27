import numpy as np
import pandas as pd
from scipy import stats
from typing import Dict, Any, List
from services.utils import sanitize_for_json

def calculate_health_score(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Computes a dataset health score from 0 to 100 based on completeness,
    uniqueness, and structural integrity.
    """
    total_rows = len(df)
    total_cols = len(df.columns)
    
    if total_rows == 0 or total_cols == 0:
        return {
            "score": 0,
            "rating": "Empty",
            "missing_penalty": 0,
            "duplicate_penalty": 0,
            "anomaly_penalty": 0,
            "summary": "Dataset contains no rows or columns."
        }
        
    total_cells = total_rows * total_cols
    missing_cells = int(df.isna().sum().sum())
    missing_ratio = missing_cells / total_cells
    
    duplicate_rows = int(df.duplicated().sum())
    duplicate_ratio = duplicate_rows / total_rows
    
    # Missingness penalty: up to 50 points
    missing_penalty = min(50.0, missing_ratio * 100.0)
    
    # Duplicate penalty: up to 30 points
    duplicate_penalty = min(30.0, duplicate_ratio * 60.0)
    
    # Anomaly penalty: up to 20 points
    anomaly_penalty = 0.0
    
    # Check for empty or constant columns
    for col in df.columns:
        s = df[col]
        non_null_count = s.notna().sum()
        if non_null_count == 0:
            anomaly_penalty += 5.0
        elif s.nunique(dropna=True) <= 1:
            anomaly_penalty += 2.0
            
    anomaly_penalty = min(20.0, anomaly_penalty)
    
    final_score = max(0, min(100, round(100.0 - (missing_penalty + duplicate_penalty + anomaly_penalty))))
    
    if final_score >= 85:
        rating = "Excellent"
        summary = "Dataset has high integrity with minimal missing values and no severe anomalies."
    elif final_score >= 70:
        rating = "Good"
        summary = "Dataset is generally clean, with minor missingness or duplicate rows that can be resolved."
    elif final_score >= 50:
        rating = "Fair"
        summary = "Dataset has moderate data quality issues such as high missing values, duplicates, or constant fields."
    else:
        rating = "Poor"
        summary = "Dataset has critical quality concerns requiring thorough data cleaning before modeling."
        
    return {
        "score": int(final_score),
        "rating": rating,
        "missing_percentage": round(missing_ratio * 100, 2),
        "duplicate_percentage": round(duplicate_ratio * 100, 2),
        "missing_penalty": round(missing_penalty, 1),
        "duplicate_penalty": round(duplicate_penalty, 1),
        "anomaly_penalty": round(anomaly_penalty, 1),
        "summary": summary
    }

def column_quality_audit(df: pd.DataFrame, col_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """
    Performs a column-by-column quality audit.
    Flags: High Missingness, Constant Column, High Cardinality, Potential ID, Outliers Detected.
    """
    audit = []
    total_rows = max(1, len(df))
    
    for col in df.columns:
        s = df[col]
        col_type = col_types.get(col, "Categorical")
        missing_count = int(s.isna().sum())
        missing_pct = round((missing_count / total_rows) * 100, 2)
        unique_count = int(s.nunique(dropna=True))
        unique_pct = round((unique_count / total_rows) * 100, 2)
        
        flags = []
        if missing_pct >= 20.0:
            flags.append(f"High Missingness ({missing_pct}%)")
        if unique_count == 1:
            flags.append("Constant Column")
        elif unique_count == 0:
            flags.append("Empty Column")
        elif col_type in ("Categorical", "Numeric") and unique_pct >= 95.0 and total_rows > 20:
            flags.append("Potential ID / Unique")
        elif col_type == "Categorical" and unique_count > 50 and unique_pct > 50.0:
            flags.append("High Cardinality")
            
        # Check outliers for numeric columns
        if col_type == "Numeric" and s.dropna().shape[0] > 4:
            clean_s = pd.to_numeric(s, errors="coerce").dropna()
            if len(clean_s) > 4:
                q1 = clean_s.quantile(0.25)
                q3 = clean_s.quantile(0.75)
                iqr = q3 - q1
                if iqr > 0:
                    outliers = clean_s[(clean_s < (q1 - 1.5 * iqr)) | (clean_s > (q3 + 1.5 * iqr))]
                    if len(outliers) > 0:
                        outlier_pct = round((len(outliers) / len(clean_s)) * 100, 1)
                        flags.append(f"Outliers Detected ({len(outliers)} rows, {outlier_pct}%)")

        sample_vals = [str(v) for v in s.dropna().unique()[:4]]
        
        audit.append({
            "name": col,
            "detected_type": col_type,
            "total_count": total_rows,
            "missing_count": missing_count,
            "missing_percentage": missing_pct,
            "unique_count": unique_count,
            "unique_percentage": unique_pct,
            "flags": flags,
            "sample_values": sample_vals
        })
        
    return audit

def duplicate_summary(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Summarizes duplicate rows and provides a preview of duplicate entries.
    """
    total_rows = len(df)
    dup_mask = df.duplicated(keep=False)
    dup_count = int(df.duplicated().sum())
    dup_pct = round((dup_count / max(1, total_rows)) * 100, 2)
    
    sample_dups = []
    if dup_count > 0:
        dup_rows = df[dup_mask].head(20).copy()
        sample_dups = sanitize_for_json(dup_rows.to_dict(orient="records"))
        
    return {
        "total_duplicates": dup_count,
        "duplicate_percentage": dup_pct,
        "sample_duplicates": sample_dups
    }

def outlier_detection_summary(df: pd.DataFrame, col_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """
    Performs IQR-based outlier detection for numeric columns.
    """
    outliers_list = []
    for col in df.columns:
        if col_types.get(col) == "Numeric":
            s = pd.to_numeric(df[col], errors="coerce").dropna()
            if len(s) < 5:
                continue
                
            q1 = float(s.quantile(0.25))
            q3 = float(s.quantile(0.75))
            iqr = q3 - q1
            if iqr <= 0:
                continue
                
            lower_bound = q1 - 1.5 * iqr
            upper_bound = q3 + 1.5 * iqr
            
            mask = (s < lower_bound) | (s > upper_bound)
            outlier_series = s[mask]
            outlier_count = int(len(outlier_series))
            
            if outlier_count > 0:
                outliers_list.append({
                    "column": col,
                    "count": outlier_count,
                    "percentage": round((outlier_count / len(s)) * 100, 2),
                    "q1": round(q1, 2),
                    "q3": round(q3, 2),
                    "iqr": round(iqr, 2),
                    "lower_bound": round(lower_bound, 2),
                    "upper_bound": round(upper_bound, 2),
                    "min_outlier": round(float(outlier_series.min()), 2),
                    "max_outlier": round(float(outlier_series.max()), 2)
                })
                
    return outliers_list

def numeric_summary(df: pd.DataFrame, col_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """
    Computes statistical summary for numeric columns:
    Count, Mean, Median, Std Dev, Min, 25%, 50%, 75%, Max, Skewness, Kurtosis.
    """
    stats_list = []
    for col in df.columns:
        if col_types.get(col) == "Numeric":
            s = pd.to_numeric(df[col], errors="coerce").dropna()
            if len(s) == 0:
                continue
                
            count_val = len(s)
            mean_val = float(s.mean())
            std_val = float(s.std(ddof=1)) if count_val > 1 else 0.0
            median_val = float(s.median())
            min_val = float(s.min())
            max_val = float(s.max())
            q25 = float(s.quantile(0.25))
            q75 = float(s.quantile(0.75))
            
            # Skewness and kurtosis
            try:
                skew_val = float(stats.skew(s, bias=False)) if count_val > 2 and std_val > 0 else 0.0
            except Exception:
                skew_val = 0.0
                
            if abs(skew_val) < 0.5:
                skew_label = "Symmetric"
            elif skew_val >= 0.5:
                skew_label = "Right-skewed (High positive tail)"
            else:
                skew_label = "Left-skewed (High negative tail)"

            stats_list.append({
                "column": col,
                "count": count_val,
                "mean": round(mean_val, 3),
                "median": round(median_val, 3),
                "std": round(std_val, 3),
                "min": round(min_val, 3),
                "q25": round(q25, 3),
                "q50": round(median_val, 3),
                "q75": round(q75, 3),
                "max": round(max_val, 3),
                "skewness": round(skew_val, 3),
                "skew_label": skew_label
            })
            
    return stats_list

def categorical_summary(df: pd.DataFrame, col_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """
    Computes summary for categorical and boolean columns:
    Unique count, top category, top frequency, percentage share, top 5 values.
    """
    cat_list = []
    for col in df.columns:
        if col_types.get(col) in ("Categorical", "Boolean"):
            s = df[col].dropna()
            total_valid = len(s)
            if total_valid == 0:
                continue
                
            val_counts = s.value_counts()
            unique_count = int(len(val_counts))
            top_val = str(val_counts.index[0]) if unique_count > 0 else "None"
            top_freq = int(val_counts.iloc[0]) if unique_count > 0 else 0
            top_share = round((top_freq / total_valid) * 100, 2)
            
            top_values = []
            for val, cnt in val_counts.head(5).items():
                top_values.append({
                    "label": str(val),
                    "count": int(cnt),
                    "percentage": round((cnt / total_valid) * 100, 1)
                })
                
            cat_list.append({
                "column": col,
                "total_valid": total_valid,
                "unique_count": unique_count,
                "top_category": top_val,
                "top_frequency": top_freq,
                "top_share": top_share,
                "top_values": top_values
            })
            
    return cat_list

def correlation_matrix(df: pd.DataFrame, col_types: Dict[str, str]) -> Dict[str, Any]:
    """
    Calculates Pearson correlation matrix for numeric columns.
    Safely handles zero variance columns.
    """
    num_cols = [c for c in df.columns if col_types.get(c) == "Numeric"]
    if len(num_cols) < 2:
        return {"columns": num_cols, "matrix": [], "pairs": []}
        
    # Convert and drop invariant columns
    valid_cols = []
    converted_data = {}
    for c in num_cols:
        s = pd.to_numeric(df[c], errors="coerce")
        if s.dropna().shape[0] > 1 and s.std() > 0:
            valid_cols.append(c)
            converted_data[c] = s
            
    if len(valid_cols) < 2:
        return {"columns": valid_cols, "matrix": [], "pairs": []}
        
    num_df = pd.DataFrame(converted_data)
    corr_df = num_df.corr(method="pearson").fillna(0.0)
    
    matrix = []
    for row in corr_df.values:
        matrix.append([round(float(v), 3) for v in row])
        
    # Extract strongest pairs (above diagonal)
    pairs = []
    for i in range(len(valid_cols)):
        for j in range(i + 1, len(valid_cols)):
            col1 = valid_cols[i]
            col2 = valid_cols[j]
            r = float(corr_df.loc[col1, col2])
            pairs.append({
                "col1": col1,
                "col2": col2,
                "r": round(r, 3),
                "abs_r": round(abs(r), 3)
            })
            
    pairs.sort(key=lambda x: x["abs_r"], reverse=True)
    
    return {
        "columns": valid_cols,
        "matrix": matrix,
        "strongest_pairs": pairs[:10]
    }
