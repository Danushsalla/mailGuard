# MailGuard – AI-Powered Email Spam & Phishing Detection System

[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![React Version](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn-orange.svg)](https://scikit-learn.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**MailGuard** is an enterprise-grade cybersecurity web application designed to analyze incoming email streams and accurately classify them into three distinct categories:
- **Legitimate** – Safe and authentic business/personal emails.
- **Spam** – Unwanted marketing, bulk advertising, and promotional campaigns.
- **Phishing** – Malicious emails attempting to harvest credentials, exploit urgencies, or steal financial information.

Built with a hybrid defense architecture that combines **Natural Language Processing (NLP)** and **Machine Learning** with **Deterministic Rule-Based Threat Indicators**, MailGuard delivers transparent, explainable threat assessments with empirical confidence scores.

---

## Architecture Overview

```
                          ┌───────────────────────────┐
                          │   Incoming Email Input    │
                          │ (Subject, Sender, Body)   │
                          └─────────────┬─────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
        ┌────────────────────────────────┐ ┌────────────────────────────────┐
        │     ML Classification Path     │ │  Rule-Based Threat Indicator   │
        ├────────────────────────────────┤ ├────────────────────────────────┤
        │ 1. HTML Stripping & Entities   │ │ 1. Raw IP Host Detection       │
        │ 2. Token Normalization         │ │ 2. URL Shortener Identification│
        │    (URLs, IPs, Emails, Cash)   │ │ 3. High-Abuse TLD Heuristics   │
        │ 3. Punctuation & Stopwords     │ │ 4. Urgent / Coercive Language  │
        │ 4. TF-IDF (1-2 N-grams)        │ │ 5. Sensitive Credential Request│
        │ 5. Multi-Class Classifier      │ │ 6. Sender Display Spoofing     │
        │    (Logistic Regression)       │ │ 7. Deceptive Mismatched Links  │
        └───────────────┬────────────────┘ └───────────────┬────────────────┘
                        │                                  │
                        │ Class Probabilities              │ Detected Threat
                        │ (Legit, Spam, Phish)             │ Signatures & Severity
                        └───────────────┬──────────────────┘
                                        │
                                        ▼
                        ┌────────────────────────────────┐
                        │   Hybrid Security Arbiter      │
                        │ - Elevated Risk Classification │
                        │ - Unified Threat Index (0-100) │
                        │ - Explainable Top Features     │
                        └───────────────┬────────────────┘
                                        │
                                        ▼
                        ┌────────────────────────────────┐
                        │    SQLite Audit Database &     │
                        │  Interactive Cyber Dashboard   │
                        └────────────────────────────────┘
```

---

## Key Features

### 1. Cyber-Themed Glassmorphism Dashboard
- Dark charcoal & navy palette (`#080d1a`) with electric cyan (`#00f0ff`) and cyber blue accents.
- 5 real-time KPI telemetry cards:
  - Total Emails Scanned
  - Legitimate Email Count
  - Spam Detection Count
  - Phishing Threat Count
  - Evaluated ML Accuracy (empirical test set metric)
- **Interactive Recharts Visualizations**:
  - Classification distribution donut chart with glowing center indicator.
  - Daily scanning activity and category velocity bar chart.
- Recent analysis stream with one-click full inspection modals.

### 2. Interactive Email Threat Inspection Module
- Deep scan form accepting Subject, Sender Address, and Body Content.
- Pre-loaded one-click sample emails (Legitimate corporate sync, Spam discount blowout, Phishing Microsoft 365 lockout, Phishing PayPal debit scam).
- Dynamic multi-stage scanning animation simulating neural threat evaluation.
- Detailed verdict card with:
  - **Classification Verdict & Confidence Score** (calibrated probabilities).
  - **Threat Index Meter** (0 - 100 risk score).
  - **Section A: Machine Learning Decision** – Class probability distribution across all three categories and top influential keywords extracted from the text.
  - **Section B: Rule-Based Indicators** – Severity-tagged flags (Critical, High, Medium, Low) with exact matched signature evidence.
  - **Section C: Actionable Security Recommendations**.

### 3. Machine Learning Pipeline & Explainability
- **3-Class Stratified Dataset**: Balanced corpus with realistic vocabulary, email structures, and edge cases.
- **Preprocessing Engine**: HTML tag stripping, URL/IP/Email/Currency normalization, case folding, punctuation filtering, and domain-informed stopword handling.
- **Feature Extraction**: Sublinear TF-IDF vectorization with unigrams and bigrams (`ngram_range=(1, 2)`), min frequency filtering, and up to 5,000 features.
- **Multi-Class Classifier**: Balanced Logistic Regression with L-BFGS solver delivering calibrated probabilistic outputs (`predict_proba`).
- **Explainable AI (XAI)**: Identifies which words in an input email had the highest positive coefficients contributing to the final prediction.

### 4. Rule-Based Phishing & Suspicious Indicator Detector
- **IP in URL**: Detects links pointing to raw numerical IPv4 addresses (e.g. `http://192.168.1.50/login`).
- **URL Shorteners**: Flags obfuscated services (`bit.ly`, `tinyurl.com`, `t.co`, `is.gd`, `cutt.ly`, etc.).
- **High-Risk TLDs**: Analyzes suspicious top-level domains (`.xyz`, `.top`, `.click`, `.buzz`, `.rest`, `.tk`, `.zip`, `.mov`).
- **Urgent & Coercive Language**: Identifies psychological triggers ("account suspended", "expires in 24 hours", "unauthorized access", "immediate action required").
- **Credential & Financial Harvesting**: Scans for requests demanding passwords, PINs, SSNs, credit card numbers, CVVs, and banking routing details.
- **Sender Domain Spoofing**: Detects brand impersonation (e.g., sender name "Microsoft Security" or "PayPal" sent from mismatched domains or free webmail like `@gmail.com`).
- **Deceptive Links**: Detects HTML anchors where display text is a legitimate URL but `href` points to a malicious destination.

### 5. Persistent History & Audit Trail
- SQLite database (`mailguard.db`) storing all scans with full metadata, confidence, risk levels, and indicator snapshots.
- Real-time search by subject, sender, or content snippet.
- Multi-category filtering (All, Legitimate, Spam, Phishing).
- Detailed modal drawer showing full email content, probabilities, and triggers.
- Individual record deletion and complete history purge options.
- **CSV Report Export**: Download complete historical audit logs with a single click.

### 6. Model Performance Evaluation Page
- Academic-grade model benchmark report:
  - Overall Test Accuracy, Macro Precision, Macro Recall, Macro F1-Score.
  - Per-class evaluation metrics table (Precision, Recall, F1, Support).
  - **3x3 Interactive Confusion Matrix Heatmap** with color intensity and true vs. predicted counts.
  - Feature engineering and vectorizer specifications.
  - Top discriminating keywords learned by the model for each class.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React Icons, Recharts |
| **Backend** | Python 3.10+, Flask, Flask-CORS |
| **Machine Learning** | Scikit-learn, Pandas, NumPy, NLTK, Joblib |
| **Database** | SQLite3 with indexed queries |

---

## Directory Structure

```
mailguard/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HistoryDetailModal.jsx
│   │   │   ├── IndicatorCard.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProbabilityBar.jsx
│   │   │   ├── RiskBadge.jsx
│   │   │   ├── ScanningLoader.jsx
│   │   │   └── StatCard.jsx
│   │   ├── pages/
│   │   │   ├── AnalyzePage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   └── ModelPerformancePage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/
│   ├── app.py                  # Flask REST API and static server
│   ├── train_model.py          # ML training and evaluation pipeline
│   ├── preprocessing.py        # Text normalization and feature extraction
│   ├── phishing_detector.py    # Rule-based threat indicator heuristics
│   ├── database.py             # SQLite data access & statistics
│   ├── requirements.txt        # Backend Python dependencies
│   ├── dataset/
│   │   ├── prepare_dataset.py  # Benchmark 3-class dataset generator
│   │   └── emails.csv          # 2,400+ email dataset
│   └── model/
│       ├── model.joblib        # Trained Scikit-learn classifier
│       ├── vectorizer.joblib   # Fitted TF-IDF vectorizer
│       └── metrics.json        # Test evaluation metrics & confusion matrix
│
└── README.md
```

---

## Installation & Setup Instructions

### Prerequisites
- Python 3.10 or higher
- Node.js 18+ and npm

### Option 1: Quick Start (Single Command / Script)

From the project root:

```bash
# 1. Setup Backend
cd mailguard/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 2. Train the Model (if not already trained)
python train_model.py

# 3. Setup Frontend
cd ../frontend
npm install
npm run build

# 4. Start the Application
cd ../backend
python app.py
```

Open your browser to:
**`http://127.0.0.1:5001`**

The Flask server will automatically host both the REST API endpoints and the compiled React production frontend!

---

### Option 2: Full Development Mode (Live Hot Reloading)

If you wish to develop on both the frontend and backend simultaneously with live hot-reloading:

#### Terminal 1: Backend Server
```bash
cd mailguard/backend
source venv/bin/activate
python app.py
# Runs on http://127.0.0.1:5001
```

#### Terminal 2: Frontend Vite Dev Server
```bash
cd mailguard/frontend
npm run dev
# Runs on http://localhost:3000 (or http://localhost:3001)
# API requests are automatically proxied to http://127.0.0.1:5001
```

---

## REST API Specification

### 1. `POST /api/analyze`
Analyzes an email's subject, sender, and body using the hybrid ML and rule-based pipeline.

**Request Body:**
```json
{
  "subject": "URGENT: Microsoft 365 Account Suspension",
  "sender": "Microsoft Alert <no-reply@micros0ft-support.top>",
  "body": "Your account will be suspended within 24 hours. Verify your credentials at http://194.26.29.112/auth/login"
}
```

**Response:**
```json
{
  "id": 14,
  "predicted_class": "Phishing",
  "confidence": 98.5,
  "risk_level": "Critical",
  "risk_score": 94,
  "probabilities": {
    "Legitimate": 0.005,
    "Spam": 0.010,
    "Phishing": 0.985
  },
  "indicator_count": 5,
  "indicators": [
    {
      "category": "Suspicious URL",
      "title": "IP Address in URL",
      "severity": "Critical",
      "description": "The URL uses a raw numerical IP address.",
      "evidence": "194.26.29.112"
    }
  ],
  "influential_keywords": ["suspend", "urgent", "verify", "account", "login"],
  "recommendation": "CRITICAL WARNING: Do NOT click any links, open attachments, or disclose credentials.",
  "execution_time_ms": 112.4
}
```

### 2. `GET /api/history`
Retrieves past email analyses with search and category filtering.
- Query parameters: `limit` (int), `offset` (int), `search` (str), `category` (`all` | `Legitimate` | `Spam` | `Phishing`).

### 3. `GET /api/history/:id`
Retrieves full inspection details for a specific analysis.

### 4. `DELETE /api/history/:id`
Deletes an individual history record.

### 5. `DELETE /api/history`
Clears all historical analysis records.

### 6. `GET /api/history/export`
Downloads all recorded analyses as a structured CSV file.

### 7. `GET /api/stats`
Returns aggregated dashboard metrics (total counts, class distribution, daily activity, and model accuracy).

### 8. `GET /api/model-metrics`
Returns actual empirical model evaluation data (Accuracy, Precision, Recall, F1, Support, and Confusion Matrix).

### 9. `GET /api/samples`
Provides curated pre-configured test emails for one-click testing.

---

## Machine Learning Methodology

1. **Problem Formulation**: 3-Class text classification problem with classes $C \in \{\text{Legitimate}, \text{Spam}, \text{Phishing}\}$.
2. **Text Normalization**: Strips HTML tags, unescapes entities, tokenizes URLs/IPs/Emails/Currencies, removes punctuation, filters English stopwords while preserving domain-critical intent tokens.
3. **Feature Space**: Sublinear TF-IDF vectorization with unigrams and bigrams:
   $$\text{TF-IDF}(t, d) = (1 + \log(\text{tf}(t, d))) \times \log\left(\frac{1 + N}{1 + \text{df}(t)}\right)$$
4. **Classifier**: Multi-Class Logistic Regression optimized via L-BFGS with balanced class weights:
   $$P(Y = k \mid X) = \frac{e^{w_k^T X + b_k}}{\sum_{j=1}^{K} e^{w_j^T X + b_j}}$$
5. **Evaluation**: Evaluated using Stratified Train/Test split (80/20), calculating Accuracy, Macro Precision, Macro Recall, Macro F1-Score, and a complete 3x3 Confusion Matrix.

---

## Academic & Demonstration Guide

For a 3rd-year Computer Science Engineering capstone presentation:
1. **Showcase the Dashboard**: Walk through the KPI telemetry cards, classification distribution pie chart, and daily analysis velocity bar chart.
2. **Demonstrate Live Detection**:
   - Test a Legitimate email (e.g. Sprint Backlog review) -> Observe green badge, safe risk level, and 0 suspicious indicators.
   - Test a Spam email (e.g. 80% discount Swiss watches) -> Observe yellow badge, medium risk level, and promotional pattern tags.
   - Test a Phishing email (e.g. Microsoft 365 or PayPal credential trap) -> Observe crimson badge, critical risk level, IP address warning, URL shortener flag, and urgency warnings.
3. **Highlight Explainable AI (XAI)**: Show how the model highlights the influential keywords and breaks down calibrated class probabilities.
4. **Present Model Performance**: Navigate to the Model Performance page to walk through the confusion matrix heatmap and mathematical evaluation metrics.
5. **Demonstrate Audit Trail**: Filter, search, inspect detail modals, and download the CSV audit log.

---

## License
MIT License. Built for Computer Science Engineering Capstone & Cyber Defense Research.

