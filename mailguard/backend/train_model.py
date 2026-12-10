"""
MailGuard - ML Training Pipeline
Loads dataset, preprocesses text, extracts TF-IDF n-gram features,
trains a calibrated multi-class classifier, evaluates comprehensive metrics,
and persists model, vectorizer, and evaluation reports with Joblib & JSON.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)

from preprocessing import preprocess_text, extract_combined_text
from dataset.prepare_dataset import generate_dataset, CSV_PATH

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BACKEND_DIR, "model")
MODEL_PATH = os.path.join(MODEL_DIR, "model.joblib")
VECTORIZER_PATH = os.path.join(MODEL_DIR, "vectorizer.joblib")
METRICS_PATH = os.path.join(MODEL_DIR, "metrics.json")


def train_and_evaluate(csv_path: str = CSV_PATH) -> dict:
    """
    Executes full ML training workflow:
    1. Dataset load & validation
    2. Combined text preprocessing
    3. Stratified Train/Test split (80/20)
    4. TF-IDF vectorization (unigrams + bigrams, sublinear TF)
    5. Model training (Multi-class Logistic Regression with balanced weights)
    6. Performance metrics & confusion matrix computation
    7. Feature importance extraction
    8. Artifact serialization (joblib & json)
    """
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Starting MailGuard ML Model Training...")

    # Ensure dataset exists
    if not os.path.exists(csv_path):
        print(f"Dataset not found at {csv_path}. Generating benchmark dataset...")
        csv_path = generate_dataset(total_per_class=800)

    df = pd.read_csv(csv_path)
    print(f"Loaded {len(df)} samples from {csv_path}.")
    print("Class distribution:\n", df["label"].value_counts())

    # Preprocess texts
    print("Preprocessing text data (HTML stripping, token normalization, stopword filtering)...")
    combined_texts = [
        extract_combined_text(
            subject=str(row.get("subject", "")),
            body=str(row.get("body", "")),
            sender=str(row.get("sender", ""))
        )
        for _, row in df.iterrows()
    ]
    cleaned_texts = [preprocess_text(t) for t in combined_texts]

    y = df["label"].values
    classes = sorted(list(np.unique(y)))

    # Stratified Train/Test Split (80% Train, 20% Test)
    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        cleaned_texts, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"Training split: {len(X_train_raw)} samples | Test split: {len(X_test_raw)} samples")

    # TF-IDF Feature Extraction
    print("Fitting TF-IDF Vectorizer (ngram_range=(1, 2), max_features=5000)...")
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=5000,
        sublinear_tf=True,
        min_df=2
    )
    X_train = vectorizer.fit_transform(X_train_raw)
    X_test = vectorizer.transform(X_test_raw)

    print(f"Vocabulary size: {len(vectorizer.vocabulary_)} features")

    # Model Training: Multinomial / One-vs-Rest Logistic Regression with balanced class weights
    print("Training Multi-Class Classifier...")
    model = LogisticRegression(
        C=2.0,
        max_iter=1000,
        class_weight="balanced",
        random_state=42,
        solver="lbfgs"
    )
    model.fit(X_train, y_train)

    # Predictions & Probabilities on Test Set
    y_pred = model.predict(X_test)

    # Compute Detailed Metrics
    acc = float(accuracy_score(y_test, y_pred))
    p_macro = float(precision_score(y_test, y_pred, average="macro"))
    r_macro = float(recall_score(y_test, y_pred, average="macro"))
    f1_macro = float(f1_score(y_test, y_pred, average="macro"))

    p_weighted = float(precision_score(y_test, y_pred, average="weighted"))
    r_weighted = float(recall_score(y_test, y_pred, average="weighted"))
    f1_weighted = float(f1_score(y_test, y_pred, average="weighted"))

    # Confusion Matrix
    cm = confusion_matrix(y_test, y_pred, labels=classes)
    cm_list = cm.tolist()

    # Per-class metrics
    class_report = classification_report(y_test, y_pred, labels=classes, output_dict=True)
    per_class_metrics = {}
    for c in classes:
        per_class_metrics[c] = {
            "precision": round(class_report[c]["precision"] * 100, 2),
            "recall": round(class_report[c]["recall"] * 100, 2),
            "f1_score": round(class_report[c]["f1-score"] * 100, 2),
            "support": int(class_report[c]["support"])
        }

    # Extract Top Discriminating Keywords per class
    feature_names = np.array(vectorizer.get_feature_names_out())
    top_keywords_per_class = {}
    for i, c in enumerate(model.classes_):
        top_indices = np.argsort(model.coef_[i])[-12:][::-1]
        top_keywords_per_class[c] = [str(feature_names[idx]) for idx in top_indices]

    metrics_payload = {
        "model_type": "TF-IDF + Logistic Regression (Multi-Class)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "total_samples": len(df),
        "train_samples": len(X_train_raw),
        "test_samples": len(X_test_raw),
        "accuracy": round(acc * 100, 2),
        "precision_macro": round(p_macro * 100, 2),
        "recall_macro": round(r_macro * 100, 2),
        "f1_macro": round(f1_macro * 100, 2),
        "precision_weighted": round(p_weighted * 100, 2),
        "recall_weighted": round(r_weighted * 100, 2),
        "f1_weighted": round(f1_weighted * 100, 2),
        "classes": classes,
        "class_metrics": per_class_metrics,
        "confusion_matrix": cm_list,
        "top_keywords_per_class": top_keywords_per_class,
        "vocabulary_size": len(vectorizer.vocabulary_),
        "hyperparameters": {
            "C": 2.0,
            "solver": "lbfgs",
            "max_iter": 1000,
            "ngram_range": [1, 2],
            "max_features": 5000,
            "sublinear_tf": True
        }
    }

    # Save artifacts
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_payload, f, indent=2)

    print("\n" + "=" * 50)
    print("TRAINING & EVALUATION COMPLETE")
    print(f"Overall Accuracy: {metrics_payload['accuracy']}%")
    print(f"Macro F1-Score:   {metrics_payload['f1_macro']}%")
    print("Per-Class Performance:")
    for c, stats in per_class_metrics.items():
        print(f"  [{c}]: Precision={stats['precision']}%, Recall={stats['recall']}%, F1={stats['f1_score']}% (N={stats['support']})")
    print("Confusion Matrix:")
    print("           ", "  ".join(f"{c[:4]:>5}" for c in classes))
    for i, c in enumerate(classes):
        row_str = "  ".join(f"{val:>5}" for val in cm_list[i])
        print(f"  {c[:4]:>5}: {row_str}")
    print(f"Artifacts saved to {MODEL_DIR}/")
    print("=" * 50 + "\n")

    return metrics_payload


if __name__ == "__main__":
    train_and_evaluate()

