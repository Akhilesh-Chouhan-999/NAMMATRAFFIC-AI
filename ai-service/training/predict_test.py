"""
NammaTraffic AI Service - Generate Submission Predictions
===========================================================
Loads the trained best model and runs predictions on dataset/test.csv,
generating the final dataset/submission.csv file in the required format.
"""

import sys
import os
import pandas as pd
import numpy as np
from pathlib import Path

# Force UTF-8 encoding for standard output on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Path setup
_TRAINING_DIR = Path(__file__).resolve().parent
_SERVICE_ROOT = _TRAINING_DIR.parent
_PROJECT_ROOT = _SERVICE_ROOT.parent

sys.path.insert(0, str(_SERVICE_ROOT))

from app.features.engineer import engineer_features, FEATURE_COLS

def main():
    print("🚦 Generating test predictions for NammaTraffic AI...")
    
    test_csv = _PROJECT_ROOT / "dataset" / "test.csv"
    model_path = _SERVICE_ROOT / "saved_models" / "best_model.pkl"
    submission_csv = _PROJECT_ROOT / "dataset" / "submission.csv"
    
    if not test_csv.exists():
        print(f"❌ Test dataset not found at: {test_csv}")
        sys.exit(1)
        
    if not model_path.exists():
        print(f"❌ Trained model not found at: {model_path}")
        print("   Please run training/train.py first.")
        sys.exit(1)
        
    # 1. Load test data
    print("📖 Loading test dataset...")
    df_test = pd.read_csv(test_csv)
    print(f"   Loaded {len(df_test):,} test rows.")
    
    # Keep track of the original index
    indices = df_test["Index"].values
    
    # 2. Engineer features
    print("🛠️  Engineering features for test dataset...")
    df_feat = engineer_features(df_test)
    
    # Fill any missing feature columns with 0
    for col in FEATURE_COLS:
        if col not in df_feat.columns:
            df_feat[col] = 0
            
    X_test = df_feat[FEATURE_COLS].values.astype(float)
    
    # 3. Load model and predict
    print("🧠 Loading model and generating predictions...")
    import joblib
    model = joblib.load(model_path)
    
    # Predict and clip to [0.0, 1.0]
    preds = model.predict(X_test)
    preds = np.clip(preds, 0.0, 1.0)
    
    # 4. Save submission
    print("💾 Formatting and saving submission file...")
    df_sub = pd.DataFrame({
        "Index": indices,
        "demand": preds
    })
    
    df_sub.to_csv(submission_csv, index=False)
    print(f"✅ Prediction file saved to: {submission_csv}")
    print(f"   Total rows: {len(df_sub):,}")
    print(f"   Head values:\n{df_sub.head()}")
    
if __name__ == "__main__":
    main()
