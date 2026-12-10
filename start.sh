#!/bin/bash
# MailGuard - One-Click Application Launcher
# Starts Flask Backend and opens MailGuard in your browser

set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR/mailguard/backend"

echo "=================================================="
echo " Starting MailGuard - AI Spam & Phishing Detection"
echo "=================================================="

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    ./venv/bin/pip install --upgrade pip
    ./venv/bin/pip install -r requirements.txt
fi

# Check if model exists
if [ ! -f "model/model.joblib" ]; then
    echo "Training ML Classifier..."
    ./venv/bin/python train_model.py
fi

echo "Starting Flask Server on http://127.0.0.1:5001..."
./venv/bin/python app.py

