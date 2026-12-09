import io
import os
import pandas as pd
import numpy as np
from typing import Tuple, List, Dict, Any, Optional

SUPPORTED_ENCODINGS = ["utf-8", "utf-8-sig", "latin1", "iso-8859-1", "cp1252"]

def inspect_excel_sheets(file_bytes: bytes, filename: str) -> List[str]:
    """
    Returns the list of sheet names in an Excel workbook.
    """
    file_lower = filename.lower()
    bio = io.BytesIO(file_bytes)
    if file_lower.endswith(".xlsx"):
        import openpyxl
        wb = openpyxl.load_workbook(bio, read_only=True)
        sheet_names = wb.sheetnames
        wb.close()
        return sheet_names
    elif file_lower.endswith(".xls"):
        import xlrd
        wb = xlrd.open_workbook(file_contents=file_bytes, on_demand=True)
        return wb.sheet_names()
    return []

def load_dataset(file_bytes: bytes, filename: str, sheet_name: Optional[str] = None) -> Tuple[pd.DataFrame, str]:
    """
    Loads dataset from raw bytes, handling CSV multi-encoding fallbacks and Excel sheets.
    Returns (DataFrame, detected_encoding_or_format).
    """
    file_lower = filename.lower()
    bio = io.BytesIO(file_bytes)
    
    if file_lower.endswith(".csv"):
        for encoding in SUPPORTED_ENCODINGS:
            try:
                bio.seek(0)
                df = pd.read_csv(bio, encoding=encoding)
                df = clean_column_names(df)
                return df, f"CSV ({encoding})"
            except (UnicodeDecodeError, Exception):
                continue
        # Fallback with replacement errors if all strict fail
        bio.seek(0)
        df = pd.read_csv(bio, encoding="latin1", encoding_errors="replace")
        df = clean_column_names(df)
        return df, "CSV (latin1-fallback)"

    elif file_lower.endswith(".xlsx"):
        bio.seek(0)
        target_sheet = sheet_name if sheet_name else 0
        df = pd.read_excel(bio, sheet_name=target_sheet, engine="openpyxl")
        df = clean_column_names(df)
        return df, f"Excel (.xlsx - {sheet_name or 'Sheet 1'})"

    elif file_lower.endswith(".xls"):
        bio.seek(0)
        target_sheet = sheet_name if sheet_name else 0
        df = pd.read_excel(bio, sheet_name=target_sheet, engine="xlrd")
        df = clean_column_names(df)
        return df, f"Excel (.xls - {sheet_name or 'Sheet 1'})"

    else:
        raise ValueError(f"Unsupported file format for {filename}. Only .csv, .xlsx, and .xls are supported.")

def clean_column_names(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans DataFrame column names:
    - Strips whitespace
    - Replaces empty column names with Column_X
    - Handles duplicate column names safely
    """
    new_cols = []
    seen = {}
    for i, col in enumerate(df.columns):
        c_str = str(col).strip()
        if not c_str or c_str.lower() in ("unnamed: 0", "none", "nan"):
            c_str = f"Column_{i+1}"
        
        count = seen.get(c_str, 0)
        if count > 0:
            final_name = f"{c_str}_{count+1}"
            seen[c_str] += 1
        else:
            final_name = c_str
            seen[c_str] = 1
        new_cols.append(final_name)
        
    df.columns = new_cols
    return df

def infer_column_types(df: pd.DataFrame) -> Dict[str, str]:
    """
    Dynamically infers data types for each column in the DataFrame.
    Categories: 'Numeric', 'Datetime', 'Boolean', 'Categorical'.

    Adjustment Rule 1:
    Only run pd.to_datetime inference on string/object columns (never on numeric columns
    so integers/floats aren't misread as 1970 timestamps).
    """
    inferred = {}
    for col in df.columns:
        s = df[col]
        non_null = s.dropna()
        if len(non_null) == 0:
            inferred[col] = "Categorical"
            continue

        # 1. Check if already boolean or binary values
        if pd.api.types.is_bool_dtype(s):
            inferred[col] = "Boolean"
            continue
            
        unique_vals = set(non_null.unique())
        if unique_vals.issubset({True, False, 1, 0, "True", "False", "true", "false", "TRUE", "FALSE", "yes", "no", "Y", "N"}):
            if len(unique_vals) <= 2:
                inferred[col] = "Boolean"
                continue

        # 2. Check if already native numeric
        if pd.api.types.is_numeric_dtype(s):
            inferred[col] = "Numeric"
            continue

        # 3. Check if already datetime
        if pd.api.types.is_datetime64_any_dtype(s):
            inferred[col] = "Datetime"
            continue

        # 4. For string/object columns: test if it can be parsed as Datetime or Numeric
        # Rule 1 strictly followed: ONLY run pd.to_datetime on string/object/categorical columns
        if s.dtype == object or pd.api.types.is_string_dtype(s):
            # First check if string representation of numbers (e.g. "$1,200.50" or "123.45")
            cleaned_num_s = pd.to_numeric(
                non_null.astype(str).str.replace(",", "", regex=False).str.replace("$", "", regex=False).str.strip(),
                errors="coerce"
            )
            num_success_ratio = cleaned_num_s.notna().sum() / len(non_null)
            if num_success_ratio >= 0.90:
                inferred[col] = "Numeric"
                continue

            # Second: test datetime parseability on string/object
            # Must look like dates (at least 4 chars long, usually containing '-', '/', ':', or words)
            sample_str = str(non_null.iloc[0]).strip()
            # Avoid single short letters or arbitrary numbers
            has_date_delimiters = any(sep in sample_str for sep in ["-", "/", ":", ",", " "])
            if has_date_delimiters and len(sample_str) >= 4:
                parsed_dt = pd.to_datetime(non_null.head(100), errors="coerce")
                dt_success_ratio = parsed_dt.notna().sum() / len(non_null.head(100))
                if dt_success_ratio >= 0.80:
                    inferred[col] = "Datetime"
                    continue

        # Default fallback: Categorical
        inferred[col] = "Categorical"
        
    return inferred
