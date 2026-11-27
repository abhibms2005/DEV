import datetime
import html
import pandas as pd
from typing import Dict, Any, List

def generate_html_report(
    filename: str,
    session_id: str,
    df: pd.DataFrame,
    col_types: Dict[str, str],
    health: Dict[str, Any],
    audit: List[Dict[str, Any]],
    outliers: List[Dict[str, Any]],
    numeric_stats: List[Dict[str, Any]],
    cat_stats: List[Dict[str, Any]],
    insights: Dict[str, Any],
    cleaning_history: List[Dict[str, Any]]
) -> str:
    """
    Generates a production-ready, beautiful, self-contained standalone HTML report
    with embedded styles and a 1-click 'Print / Save as PDF' button.
    """
    now_str = datetime.datetime.now().strftime("%B %d, %Y at %I:%M %p")
    total_rows = len(df)
    total_cols = len(df.columns)
    score = health.get("score", 0)
    rating = health.get("rating", "N/A")
    
    score_color = "#10b981" if score >= 80 else ("#f59e0b" if score >= 50 else "#ef4444")
    
    # Cleaning history items HTML
    cleaning_html = ""
    if cleaning_history:
        cleaning_html = "<div class='section-card'><h3>Data Cleansing Log</h3><ul class='bullet-list'>"
        for item in cleaning_history:
            cleaning_html += f"<li><strong>{html.escape(item.get('action', 'Action'))}</strong> &mdash; Resulting shape: {item.get('rows', 0):,} rows &times; {item.get('columns', 0)} cols ({item.get('missing_cells', 0):,} missing cells remaining)</li>"
        cleaning_html += "</ul></div>"
    else:
        cleaning_html = "<div class='section-card'><h3>Data Cleansing Log</h3><p class='text-muted'>No cleaning transformations were applied; reporting on original dataset state.</p></div>"

    # Insights bullets HTML
    def render_bullets(bullets: List[str]) -> str:
        if not bullets:
            return "<p class='text-muted'>None detected.</p>"
        res = "<ul class='bullet-list'>"
        for b in bullets:
            # Simple markdown bold replacement for readability
            formatted = b.replace("**", "<strong>", 1)
            while "**" in formatted:
                formatted = formatted.replace("**", "</strong>", 1)
                if "**" in formatted:
                    formatted = formatted.replace("**", "<strong>", 1)
            res += f"<li>{formatted}</li>"
        res += "</ul>"
        return res

    # Numeric table rows
    num_rows_html = ""
    for s in numeric_stats:
        num_rows_html += f"""
        <tr>
            <td><strong>{html.escape(s['column'])}</strong></td>
            <td>{s['count']:,}</td>
            <td>{s['mean']}</td>
            <td>{s['median']}</td>
            <td>{s['std']}</td>
            <td>{s['min']}</td>
            <td>{s['q25']}</td>
            <td>{s['q75']}</td>
            <td>{s['max']}</td>
            <td><span class='badge'>{s['skewness']} ({html.escape(s['skew_label'].split(' ')[0])})</span></td>
        </tr>
        """
        
    # Categorical cards HTML
    cat_cards_html = ""
    for c in cat_stats:
        cat_cards_html += f"""
        <div class='mini-card'>
            <div class='mini-card-title'>{html.escape(c['column'])}</div>
            <div class='mini-card-stat'>{c['unique_count']} unique categories</div>
            <div class='mini-card-desc'>Top: <strong>{html.escape(str(c['top_category']))}</strong> ({c['top_share']}%)</div>
        </div>
        """

    # Audit table rows
    audit_rows_html = ""
    for a in audit:
        flags_html = " ".join([f"<span class='flag-badge'>{html.escape(f)}</span>" for f in a.get("flags", [])]) or "<span class='text-muted'>None</span>"
        audit_rows_html += f"""
        <tr>
            <td><strong>{html.escape(a['name'])}</strong></td>
            <td><span class='badge'>{html.escape(a['detected_type'])}</span></td>
            <td>{a['missing_count']} ({a['missing_percentage']}%)</td>
            <td>{a['unique_count']} ({a['unique_percentage']}%)</td>
            <td>{flags_html}</td>
        </tr>
        """

    html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SmartData Analysis Report - {html.escape(filename)}</title>
    <style>
        :root {{
            --primary: #4f46e5;
            --primary-dark: #3730a3;
            --text-main: #1f2937;
            --text-muted: #6b7280;
            --bg-light: #f9fafb;
            --card-border: #e5e7eb;
        }}
        * {{
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: var(--text-main);
        }}
        body {{
            background-color: #f3f4f6;
            padding: 40px 20px;
            line-height: 1.5;
        }}
        .container {{
            max-width: 1000px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.06);
            padding: 40px;
        }}
        .header {{
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #f3f4f6;
            padding-bottom: 24px;
            margin-bottom: 30px;
        }}
        .brand {{
            font-size: 26px;
            font-weight: 800;
            color: var(--primary);
            letter-spacing: -0.5px;
        }}
        .subtitle {{
            color: var(--text-muted);
            font-size: 14px;
            margin-top: 4px;
        }}
        .print-btn {{
            background-color: var(--primary);
            color: #ffffff;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s ease;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }}
        .print-btn:hover {{
            background-color: var(--primary-dark);
        }}
        .kpi-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
            margin-bottom: 32px;
        }}
        .kpi-card {{
            background-color: var(--bg-light);
            border: 1px solid var(--card-border);
            border-radius: 10px;
            padding: 18px;
        }}
        .kpi-label {{
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            color: var(--text-muted);
            letter-spacing: 0.5px;
        }}
        .kpi-value {{
            font-size: 24px;
            font-weight: 700;
            margin-top: 6px;
            color: #111827;
        }}
        .health-badge {{
            color: {score_color};
        }}
        .section {{
            margin-bottom: 36px;
        }}
        .section-title {{
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 16px;
            color: #111827;
            display: flex;
            align-items: center;
            gap: 8px;
        }}
        .section-card {{
            background: #ffffff;
            border: 1px solid var(--card-border);
            border-radius: 10px;
            padding: 22px;
            margin-bottom: 16px;
        }}
        .section-card h3 {{
            font-size: 15px;
            font-weight: 600;
            margin-bottom: 12px;
            color: var(--primary);
        }}
        .bullet-list {{
            list-style-type: none;
        }}
        .bullet-list li {{
            position: relative;
            padding-left: 20px;
            margin-bottom: 10px;
            font-size: 14px;
            line-height: 1.6;
        }}
        .bullet-list li::before {{
            content: "•";
            position: absolute;
            left: 4px;
            color: var(--primary);
            font-size: 18px;
            line-height: 1;
        }}
        table {{
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
            margin-top: 10px;
        }}
        th, td {{
            text-align: left;
            padding: 10px 12px;
            border-bottom: 1px solid var(--card-border);
        }}
        th {{
            background-color: var(--bg-light);
            font-weight: 600;
            color: var(--text-muted);
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 0.5px;
        }}
        tr:hover td {{
            background-color: #fafafa;
        }}
        .badge {{
            display: inline-block;
            padding: 2px 8px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            background: #e0e7ff;
            color: #3730a3;
        }}
        .flag-badge {{
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 600;
            background: #fef3c7;
            color: #92400e;
            margin-right: 4px;
            margin-bottom: 2px;
        }}
        .cat-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 12px;
            margin-top: 10px;
        }}
        .mini-card {{
            background: var(--bg-light);
            border: 1px solid var(--card-border);
            border-radius: 8px;
            padding: 12px;
        }}
        .mini-card-title {{
            font-weight: 600;
            font-size: 13px;
        }}
        .mini-card-stat {{
            font-size: 12px;
            color: var(--text-muted);
            margin: 4px 0;
        }}
        .mini-card-desc {{
            font-size: 12px;
        }}
        .text-muted {{
            color: var(--text-muted);
            font-size: 13px;
        }}
        .footer {{
            text-align: center;
            font-size: 12px;
            color: var(--text-muted);
            border-top: 1px solid var(--card-border);
            padding-top: 20px;
            margin-top: 40px;
        }}
        @media print {{
            body {{
                background: #ffffff;
                padding: 0;
            }}
            .container {{
                box-shadow: none;
                padding: 0;
                max-width: 100%;
            }}
            .print-btn {{
                display: none !important;
            }}
            .section {{
                page-break-inside: avoid;
            }}
            tr {{
                page-break-inside: avoid;
            }}
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div>
                <div class="brand">SmartData Automated Report</div>
                <div class="subtitle">Generated on {now_str} &bull; File: <strong>{html.escape(filename)}</strong></div>
            </div>
            <button class="print-btn" onclick="window.print()">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"/>
                    <path d="M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2H5zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4V3zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2H5zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1z"/>
                </svg>
                Print / Save as PDF
            </button>
        </div>

        <!-- KPI Grid -->
        <div class="kpi-grid">
            <div class="kpi-card">
                <div class="kpi-label">Health Score</div>
                <div class="kpi-value health-badge">{score}/100 <span style="font-size: 14px; font-weight: normal;">({rating})</span></div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Active Rows</div>
                <div class="kpi-value">{total_rows:,}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Total Attributes</div>
                <div class="kpi-value">{total_cols}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Missing Cells</div>
                <div class="kpi-value">{health.get('missing_percentage', 0)}%</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Duplicate Rows</div>
                <div class="kpi-value">{health.get('duplicate_percentage', 0)}%</div>
            </div>
        </div>

        <!-- Executive Plain-English Insights -->
        <div class="section">
            <div class="section-title">Automated Executive Takeaways</div>
            <div class="section-card">
                <h3>{insights.get('overview', {}).get('title', 'Dataset Overview')}</h3>
                {render_bullets(insights.get('overview', {}).get('bullets', []))}
            </div>
            <div class="section-card">
                <h3>{insights.get('health_and_cleaning', {}).get('title', 'Data Health & Cleaning')}</h3>
                {render_bullets(insights.get('health_and_cleaning', {}).get('bullets', []))}
            </div>
            <div class="section-card">
                <h3>{insights.get('trends_and_relationships', {}).get('title', 'Key Trends & Relationships')}</h3>
                {render_bullets(insights.get('trends_and_relationships', {}).get('bullets', []))}
            </div>
            <div class="section-card">
                <h3>{insights.get('notable_anomalies', {}).get('title', 'Notable Anomalies')}</h3>
                {render_bullets(insights.get('notable_anomalies', {}).get('bullets', []))}
            </div>
        </div>

        <!-- Cleaning History -->
        <div class="section">
            {cleaning_html}
        </div>

        <!-- Numeric Summary -->
        {f'''
        <div class="section">
            <div class="section-title">Numerical Attributes Summary</div>
            <div class="section-card" style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>Column</th>
                            <th>Count</th>
                            <th>Mean</th>
                            <th>Median</th>
                            <th>Std Dev</th>
                            <th>Min</th>
                            <th>25%</th>
                            <th>75%</th>
                            <th>Max</th>
                            <th>Skewness</th>
                        </tr>
                    </thead>
                    <tbody>
                        {num_rows_html}
                    </tbody>
                </table>
            </div>
        </div>
        ''' if num_rows_html else ''}

        <!-- Categorical Breakdown -->
        {f'''
        <div class="section">
            <div class="section-title">Categorical Attributes Breakdown</div>
            <div class="cat-grid">
                {cat_cards_html}
            </div>
        </div>
        ''' if cat_cards_html else ''}

        <!-- Column Quality Audit -->
        <div class="section">
            <div class="section-title">Column Quality & Health Audit</div>
            <div class="section-card" style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>Column Name</th>
                            <th>Inferred Type</th>
                            <th>Missingness</th>
                            <th>Uniqueness</th>
                            <th>Quality Flags</th>
                        </tr>
                    </thead>
                    <tbody>
                        {audit_rows_html}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="footer">
            Generated autonomously by SmartData System &bull; 100% Schema-Agnostic Analytical Engine
        </div>
    </div>
</body>
</html>
"""
    return html_template
