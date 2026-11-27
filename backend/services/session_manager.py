import time
import uuid
import pandas as pd
from typing import Dict, Any, Optional
from services.data_loader import infer_column_types

# In-memory session store
# Key: session_id (str) -> Value: session_dict
_SESSIONS: Dict[str, Dict[str, Any]] = {}

def create_session(session_id: str, filename: str, detected_format: str, df: pd.DataFrame) -> Dict[str, Any]:
    """
    Creates a new session storing both raw and active cleaned DataFrames.
    """
    col_types = infer_column_types(df)
    now = time.time()
    
    session_data = {
        "session_id": session_id,
        "filename": filename,
        "detected_format": detected_format,
        "raw_df": df.copy(),
        "cleaned_df": df.copy(),
        "column_types": col_types,
        "cleaning_history": [],
        "initial_metrics": {
            "rows": len(df),
            "columns": len(df.columns),
            "missing_cells": int(df.isna().sum().sum()),
            "duplicate_rows": int(df.duplicated().sum())
        },
        "created_at": now,
        "last_accessed": now
    }
    
    _SESSIONS[session_id] = session_data
    return session_data

def get_session(session_id: str) -> Optional[Dict[str, Any]]:
    """
    Retrieves session by ID and updates its last_accessed time.
    """
    session = _SESSIONS.get(session_id)
    if session:
        session["last_accessed"] = time.time()
    return session

def update_cleaned_df(session_id: str, new_df: pd.DataFrame, action_summary: str) -> Dict[str, Any]:
    """
    Updates the active cleaned DataFrame in the session and logs the operation.
    """
    session = get_session(session_id)
    if not session:
        raise KeyError(f"Session {session_id} not found.")
        
    session["cleaned_df"] = new_df.copy()
    # Re-infer column types on the cleaned dataset
    session["column_types"] = infer_column_types(new_df)
    session["cleaning_history"].append({
        "timestamp": time.time(),
        "action": action_summary,
        "rows": len(new_df),
        "columns": len(new_df.columns),
        "missing_cells": int(new_df.isna().sum().sum())
    })
    return session

def reset_to_raw(session_id: str) -> Dict[str, Any]:
    """
    Restores the active cleaned DataFrame back to the original raw DataFrame.
    """
    session = get_session(session_id)
    if not session:
        raise KeyError(f"Session {session_id} not found.")
        
    session["cleaned_df"] = session["raw_df"].copy()
    session["column_types"] = infer_column_types(session["cleaned_df"])
    session["cleaning_history"].append({
        "timestamp": time.time(),
        "action": "Reset to Raw Data",
        "rows": len(session["cleaned_df"]),
        "columns": len(session["cleaned_df"].columns),
        "missing_cells": int(session["cleaned_df"].isna().sum().sum())
    })
    return session

def delete_session(session_id: str) -> bool:
    """
    Removes session from memory.
    """
    if session_id in _SESSIONS:
        del _SESSIONS[session_id]
        return True
    return False
