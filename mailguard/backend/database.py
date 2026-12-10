"""
MailGuard - Database Management Module
Handles SQLite storage, history queries, statistics aggregation, and seed data.
"""

import sqlite3
import json
import os
from datetime import datetime, timedelta, timezone

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mailguard.db")


def get_db_connection():
    """Returns a connection to the SQLite database with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initializes tables and seeds initial demonstration records if empty."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        subject TEXT,
        sender TEXT,
        body_preview TEXT,
        predicted_class TEXT NOT NULL,
        confidence REAL NOT NULL,
        risk_level TEXT NOT NULL,
        indicators_json TEXT,
        probabilities_json TEXT,
        execution_time_ms REAL DEFAULT 0.0
    );
    """)

    cursor.execute("CREATE INDEX IF NOT EXISTS idx_predicted_class ON analyses (predicted_class);")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_created_at ON analyses (created_at);")
    conn.commit()

    # Check if empty to seed realistic demo data
    cursor.execute("SELECT COUNT(*) FROM analyses")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_sample_history(cursor)
        conn.commit()

    conn.close()


def seed_sample_history(cursor):
    """Seeds realistic historical analysis records for the dashboard."""
    base_time = datetime.now(timezone.utc)

    samples = [
        {
            "offset_days": 4,
            "subject": "Urgent: Unusual sign-in activity on your Microsoft 365 Account",
            "sender": "Microsoft Security Team <security-alert@micros0ft-verify.top>",
            "body_preview": "We noticed unusual sign-in activity from an unfamiliar IP address (198.51.100.24). Your account will be suspended within 24 hours unless you verify your identity at http://198.51.100.24/auth/login.",
            "predicted_class": "Phishing",
            "confidence": 0.985,
            "risk_level": "Critical",
            "indicators": [
                {"category": "Suspicious URL", "title": "IP Address in URL", "severity": "Critical", "description": "Uses raw numerical IP address.", "evidence": "198.51.100.24"},
                {"category": "Suspicious TLD", "title": "High-Risk TLD (.top)", "severity": "High", "description": "High abuse top-level domain.", "evidence": "micros0ft-verify.top"},
                {"category": "Urgent Language", "title": "Account Suspension Threat", "severity": "Critical", "description": "Threatens immediate suspension.", "evidence": "account will be suspended"}
            ],
            "probabilities": {"Legitimate": 0.003, "Spam": 0.012, "Phishing": 0.985},
            "time_ms": 142.5
        },
        {
            "offset_days": 3,
            "subject": "Exclusive 70% Off Cyber Security Software - Limited Time Flash Sale!",
            "sender": "Cyber Deals Direct <promotions@bulkoffers-network.xyz>",
            "body_preview": "Exclusive flash sale! Get 70% off our premier VPN and malware protection suite. No risk guaranteed profit, claim your coupon code now before midnight.",
            "predicted_class": "Spam",
            "confidence": 0.962,
            "risk_level": "Medium",
            "indicators": [
                {"category": "Suspicious TLD", "title": "High-Risk TLD (.xyz)", "severity": "High", "description": "High-abuse top-level domain.", "evidence": "bulkoffers-network.xyz"},
                {"category": "Spam Pattern", "title": "Exaggerated Marketing Cliché", "severity": "Low", "description": "Heavy promotional discount buzzwords.", "evidence": "70% off"}
            ],
            "probabilities": {"Legitimate": 0.015, "Spam": 0.962, "Phishing": 0.023},
            "time_ms": 118.0
        },
        {
            "offset_days": 3,
            "subject": "Q3 Sprint Planning & Architecture Review Notes",
            "sender": "Sarah Jenkins <s.jenkins@company-internal.org>",
            "body_preview": "Hi Danush, please find attached the reviewed sprint backlog and API architecture diagrams for next Tuesday's engineering sync. Let me know your thoughts.",
            "predicted_class": "Legitimate",
            "confidence": 0.991,
            "risk_level": "Safe",
            "indicators": [],
            "probabilities": {"Legitimate": 0.991, "Spam": 0.006, "Phishing": 0.003},
            "time_ms": 95.2
        },
        {
            "offset_days": 2,
            "subject": "ACTION REQUIRED: Your PayPal account has been restricted",
            "sender": "PayPal Support <service-notice@paypal-resolution-center.click>",
            "body_preview": "Dear Customer, we detected suspicious debit card transactions. Please update your banking credentials and credit card CVV immediately to restore access.",
            "predicted_class": "Phishing",
            "confidence": 0.994,
            "risk_level": "Critical",
            "indicators": [
                {"category": "Sender Spoofing", "title": "Mismatched Sender Domain for Paypal", "severity": "Critical", "description": "Sender domain does not belong to authorized PayPal domains.", "evidence": "paypal-resolution-center.click"},
                {"category": "Credential Harvesting", "title": "Credit/Debit Card Data Harvesting", "severity": "Critical", "description": "Requests CVV and card numbers.", "evidence": "credit card CVV"},
                {"category": "Urgent Language", "title": "Coercive Action Demand", "severity": "High", "description": "Forces rapid compliance.", "evidence": "ACTION REQUIRED"}
            ],
            "probabilities": {"Legitimate": 0.001, "Spam": 0.005, "Phishing": 0.994},
            "time_ms": 135.8
        },
        {
            "offset_days": 2,
            "subject": "Weekly Tech Insights & Machine Learning Digest #142",
            "sender": "Data Science Weekly <digest@datascienceweekly.org>",
            "body_preview": "Here are this week's top curated articles on transformer models, explainable AI in cybersecurity, and recent open-source benchmark evaluations.",
            "predicted_class": "Legitimate",
            "confidence": 0.978,
            "risk_level": "Safe",
            "indicators": [],
            "probabilities": {"Legitimate": 0.978, "Spam": 0.018, "Phishing": 0.004},
            "time_ms": 102.4
        },
        {
            "offset_days": 1,
            "subject": "CONGRATULATIONS! You have been selected for the $5,000 Amazon Gift Card Lottery",
            "sender": "Reward Notification <claims@amazon-winner-direct.top>",
            "body_preview": "You have won! Claim your $5,000 gift card prize immediately by clicking our official partner link. No purchase necessary, 100% free claim.",
            "predicted_class": "Spam",
            "confidence": 0.971,
            "risk_level": "High",
            "indicators": [
                {"category": "Spam Pattern", "title": "Fake Prize / Lottery Lure", "severity": "Medium", "description": "Classic prize/lottery lure.", "evidence": "CONGRATULATIONS! You have been selected"},
                {"category": "Suspicious TLD", "title": "High-Risk TLD (.top)", "severity": "High", "description": "High abuse TLD.", "evidence": "amazon-winner-direct.top"}
            ],
            "probabilities": {"Legitimate": 0.008, "Spam": 0.971, "Phishing": 0.021},
            "time_ms": 110.1
        },
        {
            "offset_days": 1,
            "subject": "Project Milestone 2 Code Review Completed",
            "sender": "Alex Rivera <alex.rivera@techfirm.io>",
            "body_preview": "Thanks for submitting the PR. All unit tests and integration tests passed. I've approved the merge request into main branch.",
            "predicted_class": "Legitimate",
            "confidence": 0.995,
            "risk_level": "Safe",
            "indicators": [],
            "probabilities": {"Legitimate": 0.995, "Spam": 0.003, "Phishing": 0.002},
            "time_ms": 88.5
        },
        {
            "offset_days": 0,
            "subject": "DocuSign: Alex Sent You a Secure Document to Sign",
            "sender": "DocuSign Document Cloud <docusign-verification@docu-sign-auth.rest>",
            "body_preview": "Please review and sign the financial agreement. Document expires in 2 hours. Click here to authenticate with your company password: http://bit.ly/3x84jKl",
            "predicted_class": "Phishing",
            "confidence": 0.988,
            "risk_level": "Critical",
            "indicators": [
                {"category": "URL Shortener", "title": "Obfuscated Shortened Link", "severity": "Medium", "description": "Uses bit.ly to obscure target.", "evidence": "http://bit.ly/3x84jKl"},
                {"category": "Sender Spoofing", "title": "Mismatched Sender Domain for Docusign", "severity": "Critical", "description": "Sender domain is not docusign.com.", "evidence": "docu-sign-auth.rest"},
                {"category": "Credential Harvesting", "title": "Direct Password / PIN Solicitation", "severity": "Critical", "description": "Demands password entry.", "evidence": "company password"}
            ],
            "probabilities": {"Legitimate": 0.002, "Spam": 0.010, "Phishing": 0.988},
            "time_ms": 124.0
        }
    ]

    for sample in samples:
        created_time = (base_time - timedelta(days=sample["offset_days"], hours=sample.get("offset_days", 0) * 2 + 1)).isoformat()
        cursor.execute("""
            INSERT INTO analyses (
                created_at, subject, sender, body_preview, predicted_class,
                confidence, risk_level, indicators_json, probabilities_json, execution_time_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            created_time,
            sample["subject"],
            sample["sender"],
            sample["body_preview"],
            sample["predicted_class"],
            sample["confidence"],
            sample["risk_level"],
            json.dumps(sample["indicators"]),
            json.dumps(sample["probabilities"]),
            sample["time_ms"]
        ))


def save_analysis(subject: str, sender: str, body: str, predicted_class: str,
                  confidence: float, risk_level: str, indicators: list,
                  probabilities: dict, execution_time_ms: float = 0.0) -> int:
    """Inserts a new email analysis into SQLite and returns the inserted row ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    created_at = datetime.now(timezone.utc).isoformat()
    # Store first 300 characters as snippet
    body_preview = body[:300].strip() if body else ""

    cursor.execute("""
        INSERT INTO analyses (
            created_at, subject, sender, body_preview, predicted_class,
            confidence, risk_level, indicators_json, probabilities_json, execution_time_ms
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        created_at,
        subject or "(No Subject)",
        sender or "(Unknown Sender)",
        body_preview,
        predicted_class,
        confidence,
        risk_level,
        json.dumps(indicators),
        json.dumps(probabilities),
        execution_time_ms
    ))

    analysis_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return analysis_id


def get_history(limit: int = 50, offset: int = 0, search: str = None, category: str = None):
    """Retrieves paginated history records with optional search and category filters."""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM analyses WHERE 1=1"
    params = []

    if category and category.lower() != "all":
        query += " AND LOWER(predicted_class) = LOWER(?)"
        params.append(category)

    if search:
        search_param = f"%{search}%"
        query += " AND (subject LIKE ? OR sender LIKE ? OR body_preview LIKE ?)"
        params.extend([search_param, search_param, search_param])

    query += " ORDER BY id DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    cursor.execute(query, params)
    rows = cursor.fetchall()

    results = []
    for row in rows:
        item = dict(row)
        try:
            item["indicators"] = json.loads(item["indicators_json"] or "[]")
        except Exception:
            item["indicators"] = []
        try:
            item["probabilities"] = json.loads(item["probabilities_json"] or "{}")
        except Exception:
            item["probabilities"] = {}
        results.append(item)

    # Get total count matching filter
    count_query = "SELECT COUNT(*) FROM analyses WHERE 1=1"
    count_params = []
    if category and category.lower() != "all":
        count_query += " AND LOWER(predicted_class) = LOWER(?)"
        count_params.append(category)
    if search:
        search_param = f"%{search}%"
        count_query += " AND (subject LIKE ? OR sender LIKE ? OR body_preview LIKE ?)"
        count_params.extend([search_param, search_param, search_param])

    cursor.execute(count_query, count_params)
    total_count = cursor.fetchone()[0]

    conn.close()
    return {"items": results, "total": total_count, "limit": limit, "offset": offset}


def get_analysis_by_id(analysis_id: int):
    """Fetches full details of a specific analysis by ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM analyses WHERE id = ?", (analysis_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    item = dict(row)
    item["indicators"] = json.loads(item["indicators_json"] or "[]")
    item["probabilities"] = json.loads(item["probabilities_json"] or "{}")
    return item


def delete_analysis(analysis_id: int) -> bool:
    """Deletes a single analysis record by ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def clear_history() -> int:
    """Clears all historical analyses from the database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM analyses")
    count = cursor.rowcount
    conn.commit()
    conn.close()
    return count


def get_stats():
    """Aggregates dashboard metrics: totals, class counts, daily history, risk levels."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Overall counts
    cursor.execute("SELECT COUNT(*) FROM analyses")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM analyses WHERE LOWER(predicted_class) = 'legitimate'")
    legitimate = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM analyses WHERE LOWER(predicted_class) = 'spam'")
    spam = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM analyses WHERE LOWER(predicted_class) = 'phishing'")
    phishing = cursor.fetchone()[0]

    cursor.execute("SELECT AVG(confidence) FROM analyses")
    avg_conf_row = cursor.fetchone()[0]
    avg_confidence = round(float(avg_conf_row or 0.0) * 100, 1)

    # Risk level breakdown
    cursor.execute("SELECT risk_level, COUNT(*) FROM analyses GROUP BY risk_level")
    risk_rows = cursor.fetchall()
    risk_breakdown = {row[0]: row[1] for row in risk_rows}

    # Daily breakdown for the last 7 days
    cursor.execute("""
        SELECT SUBSTR(created_at, 1, 10) as day,
               SUM(CASE WHEN LOWER(predicted_class) = 'legitimate' THEN 1 ELSE 0 END) as legit_count,
               SUM(CASE WHEN LOWER(predicted_class) = 'spam' THEN 1 ELSE 0 END) as spam_count,
               SUM(CASE WHEN LOWER(predicted_class) = 'phishing' THEN 1 ELSE 0 END) as phish_count,
               COUNT(*) as total_day
        FROM analyses
        GROUP BY day
        ORDER BY day ASC
        LIMIT 14
    """)
    daily_rows = cursor.fetchall()
    daily_stats = [
        {
            "date": row["day"],
            "legitimate": row["legit_count"],
            "spam": row["spam_count"],
            "phishing": row["phish_count"],
            "total": row["total_day"]
        }
        for row in daily_rows
    ]

    conn.close()

    return {
        "total_analyzed": total,
        "legitimate_count": legitimate,
        "spam_count": spam,
        "phishing_count": phishing,
        "average_confidence": avg_confidence,
        "risk_breakdown": risk_breakdown,
        "daily_stats": daily_stats,
        "distribution": [
            {"name": "Legitimate", "value": legitimate, "color": "#10b981"},
            {"name": "Spam", "value": spam, "color": "#f59e0b"},
            {"name": "Phishing", "value": phishing, "color": "#ef4444"}
        ]
    }

