import math
import numpy as np
import pandas as pd
from typing import Any

def sanitize_for_json(obj: Any) -> Any:
    """
    Recursively sanitize objects for standard JSON serialization.
    Specifically:
    - NaN, NaT, pd.NA -> None (null)
    - Inf, -Inf -> None (null) as requested by user
    - numpy integer/float types -> native Python int/float
    - numpy bool_ -> native bool
    - datetime / Timestamp / date -> ISO format string
    - sets -> lists
    - dict and list -> recursively sanitized
    """
    if obj is None:
        return None

    # Handle collections first before scalar / pd.isna checks
    if isinstance(obj, dict):
        return {str(k): sanitize_for_json(v) for k, v in obj.items()}
        
    if isinstance(obj, (list, tuple, set, np.ndarray, pd.Series)):
        return [sanitize_for_json(item) for item in obj]

    # Check for pandas/numpy floating NA, NaN, or Inf
    if isinstance(obj, (float, np.floating)):
        if np.isnan(obj) or np.isinf(obj):
            return None
        return float(obj)
    
    if isinstance(obj, (int, np.integer)):
        return int(obj)
    
    if isinstance(obj, (bool, np.bool_)):
        return bool(obj)
    
    if isinstance(obj, (pd.Timestamp, np.datetime64)):
        try:
            return pd.to_datetime(obj).isoformat()
        except Exception:
            return str(obj)
            
    if hasattr(obj, 'isoformat') and callable(getattr(obj, 'isoformat')):
        try:
            return obj.isoformat()
        except Exception:
            return str(obj)

    # Check scalar pd.isna safely
    try:
        if pd.isna(obj):
            return None
    except Exception:
        pass
        
    return obj

def sanitize_dataframe_preview(df: pd.DataFrame, max_rows: int = 100) -> list[dict]:
    """
    Converts a slice of DataFrame into a list of row dicts safe for JSON response.
    """
    sub_df = df.head(max_rows).copy()
    sub_df = sub_df.replace([np.inf, -np.inf], np.nan)
    records = sub_df.to_dict(orient="records")
    return sanitize_for_json(records)
