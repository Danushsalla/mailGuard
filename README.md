# MailGuard – AI-Powered Email Spam & Phishing Detection System

A complete full-stack web application designed for intelligent email security classification and explainable threat analysis.

## Quick Start

You can run MailGuard in one command:

```bash
./start.sh
```

Then open your browser to **`http://127.0.0.1:5001`**.

---

## Project Structure

```
mailguard/
├── frontend/             # React 18 + Vite + Tailwind CSS + Recharts + Lucide Icons
│   ├── src/
│   │   ├── components/   # UI widgets, badges, modals, charts, loaders
│   │   ├── pages/        # Dashboard, Analyze, History, Model Performance
│   │   ├── services/     # REST API service client
│   │   ├── App.jsx       # Root component & state orchestration
│   │   └── main.jsx
│   └── package.json
│
├── backend/              # Python + Flask REST API + SQLite
│   ├── app.py            # API routes and production SPA static server
│   ├── train_model.py    # Multi-class ML training pipeline (Scikit-learn)
│   ├── preprocessing.py  # Text normalization and feature extraction
│   ├── phishing_detector.py # Rule-based suspicious indicator heuristics
│   ├── database.py       # SQLite data management & telemetry stats
│   ├── requirements.txt  # Python package dependencies
│   ├── dataset/          # 3-Class benchmark email corpus (2,400+ samples)
│   └── model/            # Saved model.joblib, vectorizer.joblib & metrics.json
│
└── README.md             # In-depth architectural & academic documentation
```

For full architectural documentation, API specifications, and Machine Learning metrics, see the comprehensive [mailguard/README.md](file:///Users/danush/cf%20project/mailguard/README.md).

