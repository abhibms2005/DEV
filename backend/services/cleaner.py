import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional, Tuple

def compute_dataset_diff(before_df: pd.DataFrame, after_df: pd.DataFrame, actions: List[str]) -> Dict[str, Any]:
    """
    Computes summary differences between two DataFrame states.
    """
    rows_before = len(before_df)
    rows_after = len(after_df)
    cols_before = len(before_df.columns)
    cols_after = len(after_df.columns)
    
    missing_before = int(before_df.isna().sum().sum())
    missing_after = int(after_df.isna().sum().sum())
    
    dup_before = int(before_df.duplicated().sum())
    dup_after = int(after_df.duplicated().sum())
    
    dropped_cols = list(set(before_df.columns) - set(after_df.columns))
    
    return {
        "rows_before": rows_before,
        "rows_after": rows_after,
        "rows_removed": max(0, rows_before - rows_after),
        "cols_before": cols_before,
        "cols_after": cols_after,
        "cols_removed": len(dropped_cols),
        "dropped_columns": dropped_cols,
        "missing_before": missing_before,
        "missing_after": missing_after,
        "missing_fixed": max(0, missing_before - missing_after),
        "duplicates_removed": max(0, dup_before - dup_after),
        "actions_taken": actions
    }

def one_click_auto_clean(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Applies standard automated data cleansing:
    1. Trims whitespace from all text/string columns
    2. Drops exact duplicate rows
    3. Drops columns with > 90% missing values
    4. Imputes numeric columns with column median
    5. Imputes categorical columns with column mode (or 'Unknown')
    """
    before_df = df.copy()
    cleaned = df.copy()
    actions = []
    
    # 1. Trim whitespace
    text_cols = cleaned.select_dtypes(include=['object', 'string']).columns
    for col in text_cols:
        cleaned[col] = cleaned[col].astype(str).str.strip()
        # Restore None for string representations of null
        cleaned[col] = cleaned[col].replace(["nan", "None", "NULL", "null", "N/A", "n/a", ""], np.nan)
    if len(text_cols) > 0:
        actions.append(f"Trimmed whitespace and cleaned string nulls in {len(text_cols)} text columns")
        
    # 2. Drop duplicates
    dup_count = int(cleaned.duplicated().sum())
    if dup_count > 0:
        cleaned = cleaned.drop_duplicates().reset_index(drop=True)
        actions.append(f"Removed {dup_count} duplicate rows")
        
    # 3. Drop columns with > 90% missingness
    high_missing_cols = []
    for col in cleaned.columns:
        missing_pct = cleaned[col].isna().sum() / max(1, len(cleaned))
        if missing_pct > 0.90:
            high_missing_cols.append(col)
    if high_missing_cols:
        cleaned = cleaned.drop(columns=high_missing_cols)
        actions.append(f"Dropped {len(high_missing_cols)} columns with >90% missing values: {', '.join(high_missing_cols[:3])}")
        
    # 4. Impute numeric columns with median
    num_cols = cleaned.select_dtypes(include=[np.number]).columns
    num_imputed = 0
    for col in num_cols:
        if cleaned[col].isna().sum() > 0:
            med = cleaned[col].median()
            if pd.isna(med):
                med = 0
            cleaned[col] = cleaned[col].fillna(med)
            num_imputed += 1
    if num_imputed > 0:
        actions.append(f"Imputed missing numeric values with column median across {num_imputed} columns")
        
    # 5. Impute categorical / object columns with mode or 'Unknown'
    cat_cols = cleaned.select_dtypes(include=['object', 'string', 'category']).columns
    cat_imputed = 0
    for col in cat_cols:
        if cleaned[col].isna().sum() > 0:
            modes = cleaned[col].mode()
            fill_val = modes.iloc[0] if len(modes) > 0 and pd.notna(modes.iloc[0]) else "Unknown"
            cleaned[col] = cleaned[col].fillna(fill_val)
            cat_imputed += 1
    if cat_imputed > 0:
        actions.append(f"Imputed missing categorical values with mode/'Unknown' across {cat_imputed} columns")
        
    diff = compute_dataset_diff(before_df, cleaned, actions)
    return cleaned, diff

def apply_granular_cleaning(
    df: pd.DataFrame,
    remove_duplicates: bool = False,
    strip_whitespace: bool = False,
    drop_columns: Optional[List[str]] = None,
    type_overrides: Optional[Dict[str, str]] = None,
    global_missing_strategy: str = "none", # "none", "drop_rows", "fill_median", "fill_mean", "fill_mode", "fill_custom"
    global_custom_value: Optional[str] = None,
    column_missing_strategies: Optional[Dict[str, Dict[str, Any]]] = None
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Applies user-selected granular cleaning rules to the DataFrame.
    """
    before_df = df.copy()
    cleaned = df.copy()
    actions = []
    
    # 1. Drop specific columns
    if drop_columns:
        valid_drops = [c for c in drop_columns if c in cleaned.columns]
        if valid_drops:
            cleaned = cleaned.drop(columns=valid_drops)
            actions.append(f"Dropped {len(valid_drops)} columns: {', '.join(valid_drops)}")
            
    # 2. Strip whitespace
    if strip_whitespace:
        text_cols = cleaned.select_dtypes(include=['object', 'string']).columns
        for col in text_cols:
            cleaned[col] = cleaned[col].astype(str).str.strip()
            cleaned[col] = cleaned[col].replace(["nan", "None", "NULL", "null", "N/A", "n/a", ""], np.nan)
        actions.append(f"Trimmed leading/trailing whitespace across {len(text_cols)} text columns")
        
    # 3. Remove duplicates
    if remove_duplicates:
        dup_count = int(cleaned.duplicated().sum())
        cleaned = cleaned.drop_duplicates().reset_index(drop=True)
        actions.append(f"Removed {dup_count} duplicate rows")
        
    # 4. Type overrides (e.g. numeric, datetime, string)
    if type_overrides:
        for col, target_type in type_overrides.items():
            if col in cleaned.columns:
                target_type = target_type.lower()
                try:
                    if target_type == "numeric":
                        cleaned[col] = pd.to_numeric(cleaned[col].astype(str).str.replace(",", "").str.replace("$", "").str.strip(), errors="coerce")
                        actions.append(f"Converted '{col}' to Numeric")
                    elif target_type == "datetime":
                        cleaned[col] = pd.to_datetime(cleaned[col], errors="coerce")
                        actions.append(f"Converted '{col}' to Datetime")
                    elif target_type in ("string", "categorical"):
                        cleaned[col] = cleaned[col].astype(str)
                        actions.append(f"Converted '{col}' to Categorical/Text")
                    elif target_type == "boolean":
                        cleaned[col] = cleaned[col].astype(bool)
                        actions.append(f"Converted '{col}' to Boolean")
                except Exception as e:
                    actions.append(f"Could not convert '{col}' to {target_type}: {str(e)}")

    # 5. Column-specific missing value strategies
    if column_missing_strategies:
        for col, strat_info in column_missing_strategies.items():
            if col in cleaned.columns and cleaned[col].isna().sum() > 0:
                strat = strat_info.get("strategy")
                custom_val = strat_info.get("value")
                
                if strat == "drop_rows":
                    cleaned = cleaned.dropna(subset=[col]).reset_index(drop=True)
                    actions.append(f"Dropped rows with missing values in column '{col}'")
                elif strat == "median":
                    med = pd.to_numeric(cleaned[col], errors='coerce').median()
                    cleaned[col] = cleaned[col].fillna(med if pd.notna(med) else 0)
                    actions.append(f"Filled missing in '{col}' with median ({med})")
                elif strat == "mean":
                    mean_val = pd.to_numeric(cleaned[col], errors='coerce').mean()
                    cleaned[col] = cleaned[col].fillna(mean_val if pd.notna(mean_val) else 0)
                    actions.append(f"Filled missing in '{col}' with mean ({round(mean_val, 2) if pd.notna(mean_val) else 0})")
                elif strat == "mode":
                    modes = cleaned[col].mode()
                    mode_val = modes.iloc[0] if len(modes) > 0 and pd.notna(modes.iloc[0]) else "Unknown"
                    cleaned[col] = cleaned[col].fillna(mode_val)
                    actions.append(f"Filled missing in '{col}' with mode ('{mode_val}')")
                elif strat == "custom":
                    cleaned[col] = cleaned[col].fillna(custom_val if custom_val is not None else "Unknown")
                    actions.append(f"Filled missing in '{col}' with custom value '{custom_val}'")

    # 6. Global missing value strategy (if any remaining)
    if global_missing_strategy == "drop_rows":
        missing_rows = int(cleaned.isna().any(axis=1).sum())
        cleaned = cleaned.dropna().reset_index(drop=True)
        actions.append(f"Dropped {missing_rows} rows containing missing values")
    elif global_missing_strategy == "fill_median":
        num_cols = cleaned.select_dtypes(include=[np.number]).columns
        for c in num_cols:
            if cleaned[c].isna().sum() > 0:
                med = cleaned[c].median()
                cleaned[c] = cleaned[c].fillna(med if pd.notna(med) else 0)
        actions.append("Filled all remaining missing numeric values with column medians")
    elif global_missing_strategy == "fill_mean":
        num_cols = cleaned.select_dtypes(include=[np.number]).columns
        for c in num_cols:
            if cleaned[c].isna().sum() > 0:
                mean_val = cleaned[c].mean()
                cleaned[c] = cleaned[c].fillna(mean_val if pd.notna(mean_val) else 0)
        actions.append("Filled all remaining missing numeric values with column means")
    elif global_missing_strategy == "fill_mode":
        cat_cols = cleaned.select_dtypes(include=['object', 'string', 'category']).columns
        for c in cat_cols:
            if cleaned[c].isna().sum() > 0:
                modes = cleaned[c].mode()
                mode_val = modes.iloc[0] if len(modes) > 0 and pd.notna(modes.iloc[0]) else "Unknown"
                cleaned[c] = cleaned[c].fillna(mode_val)
        actions.append("Filled all remaining missing categorical values with column modes")
    elif global_missing_strategy == "fill_custom" and global_custom_value is not None:
        cleaned = cleaned.fillna(global_custom_value)
        actions.append(f"Filled all remaining missing cells with custom value '{global_custom_value}'")
        
    diff = compute_dataset_diff(before_df, cleaned, actions)
    return cleaned, diff
