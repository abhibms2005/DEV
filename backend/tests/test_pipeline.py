import io
import os
import sys

# Ensure backend root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
import pandas as pd
from fastapi.testclient import TestClient

from main import app
from services.utils import sanitize_for_json
from services.data_loader import load_dataset, infer_column_types
from services.cleaner import one_click_auto_clean, apply_granular_cleaning
from services.eda import calculate_health_score, column_quality_audit, correlation_matrix
from services.chart_generator import generate_automated_charts, build_custom_chart
from services.insights import generate_insights_summary
from services.report_generator import generate_html_report

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_utils_sanitization():
    raw_data = {
        "nan_val": np.nan,
        "pos_inf": np.inf,
        "neg_inf": -np.inf,
        "float_val": 42.5,
        "int_val": np.int64(10),
        "nested": [np.nan, 1, np.inf]
    }
    sanitized = sanitize_for_json(raw_data)
    # Adjustment 2: NaN, Inf, and -Inf must be converted to None/null
    assert sanitized["nan_val"] is None
    assert sanitized["pos_inf"] is None
    assert sanitized["neg_inf"] is None
    assert sanitized["float_val"] == 42.5
    assert sanitized["int_val"] == 10
    assert sanitized["nested"] == [None, 1, None]

def test_data_loader_datetime_numeric_rule():
    # Adjustment 1: only run pd.to_datetime inference on string/object columns (never on numeric columns)
    df = pd.DataFrame({
        "Year": [2020, 2021, 2022, 2023],
        "Timestamp_Int": [1600000000, 1600000001, 1600000002, 1600000003],
        "Actual_Date_Str": ["2023-01-01", "2023-01-02", "2023-01-03", "2023-01-04"],
        "Category": ["A", "B", "A", "C"]
    })
    types = infer_column_types(df)
    assert types["Year"] == "Numeric"
    assert types["Timestamp_Int"] == "Numeric"
    assert types["Actual_Date_Str"] == "Datetime"
    assert types["Category"] == "Categorical"

def test_full_pipeline_via_api():
    # Create in-memory CSV
    csv_content = """Date,Category,Score,Value
2023-01-01,Tech,95.5,100
2023-01-02,Tech,85.0,200
2023-01-03,Finance,72.3,150
2023-01-04,Health,,300
2023-01-05,Health,91.0,400
2023-01-05,Health,91.0,400
"""
    files = {"file": ("test_data.csv", csv_content.encode("utf-8"), "text/csv")}
    
    # 1. Upload
    up_resp = client.post("/api/upload", files=files)
    assert up_resp.status_code == 200
    up_data = up_resp.json()
    session_id = up_data["session_id"]
    assert up_data["total_rows"] == 6
    assert up_data["total_columns"] == 4

    # 2. Preview
    prev_resp = client.get(f"/api/dataset/{session_id}/preview?page=1&page_size=10")
    assert prev_resp.status_code == 200
    assert len(prev_resp.json()["data"]) == 6

    # 3. Quality Analysis
    qual_resp = client.get(f"/api/dataset/{session_id}/quality")
    assert qual_resp.status_code == 200
    qual_data = qual_resp.json()
    assert qual_data["health"]["score"] > 0
    assert qual_data["duplicates"]["total_duplicates"] == 1

    # 4. Auto Clean
    clean_resp = client.post(f"/api/dataset/{session_id}/clean/auto")
    assert clean_resp.status_code == 200
    clean_data = clean_resp.json()
    assert clean_data["diff"]["duplicates_removed"] == 1
    assert clean_data["diff"]["missing_fixed"] >= 1

    # 5. EDA
    eda_resp = client.get(f"/api/dataset/{session_id}/eda")
    assert eda_resp.status_code == 200
    eda_data = eda_resp.json()
    assert len(eda_data["numeric_summary"]) > 0

    # 6. Automated Charts
    charts_resp = client.get(f"/api/dataset/{session_id}/charts/automated")
    assert charts_resp.status_code == 200
    assert len(charts_resp.json()["charts"]) > 0

    # 7. Custom Chart
    custom_resp = client.post(
        f"/api/dataset/{session_id}/charts/custom",
        json={"chart_type": "bar", "x_col": "Category", "y_col": "Score", "agg_func": "mean"}
    )
    assert custom_resp.status_code == 200
    assert "data" in custom_resp.json()["spec"]

    # 8. Patterns
    patterns_resp = client.get(f"/api/dataset/{session_id}/patterns")
    assert patterns_resp.status_code == 200

    # 9. Summary
    sum_resp = client.get(f"/api/dataset/{session_id}/summary")
    assert sum_resp.status_code == 200
    assert "overview" in sum_resp.json()["summary"]

    # 10. Report Export
    report_resp = client.get(f"/api/dataset/{session_id}/export/report")
    assert report_resp.status_code == 200
    assert "Print / Save as PDF" in report_resp.text

    # 11. CSV and Excel Export
    csv_exp = client.get(f"/api/dataset/{session_id}/export/csv")
    assert csv_exp.status_code == 200
    xlsx_exp = client.get(f"/api/dataset/{session_id}/export/excel")
    assert xlsx_exp.status_code == 200

if __name__ == "__main__":
    test_health_check()
    test_utils_sanitization()
    test_data_loader_datetime_numeric_rule()
    test_full_pipeline_via_api()
    print("ALL TESTS PASSED SUCCESSFULLY!")
