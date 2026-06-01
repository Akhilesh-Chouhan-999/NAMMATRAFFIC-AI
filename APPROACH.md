# 🚦 NammaTraffic AI — Technical Approach & Methodology
**Flipkart Gridlock Hackathon 2.0 Submission Dossier**  
**Tagline:** Predict. Explain. Prevent.  
**Project Name:** NammaTraffic AI  

---

## 📖 1. Executive Summary & Problem Context
Bengaluru faces severe reactive traffic bottlenecks. Existing systems respond *after* traffic jams happen. **NammaTraffic AI** is a proactive full-stack traffic intelligence platform designed to predict, explain, and prevent congestion *before* it occurs.

Instead of submitting a simple Jupyter Notebook, we engineered a complete **three-tier operational software system**:
1. **React Frontend Dashboard:** Futuristic dark UI with real-time digital twins of Bengaluru, analytics trends, What-If simulation slides, and AI Co-pilot chat.
2. **Node.js Express Backend:** Handles MongoDB configurations, user authorization, historical trends compilation, and PDFKit report compilation.
3. **FastAPI AI Service:** Wraps the trained ML models, SHAP explainer calculations, and the rule-based copilot endpoint.

---

## 🛠️ 2. Feature Engineering Pipeline
The dataset (~120k rows) contains spatial geohashes, temporal timestamps, and categorical environmental indicators. The feature engineering pipeline (`ai-service/app/features/engineer.py`) transforms these inputs into **14 numerical ML-ready features**:

1. **Temporal Features:**
   * `hour` & `minute`: Extracted from the `timestamp` column (formatted as `HH:MM`).
   * `weekday`: Derived as `day % 7` (0=Monday, ..., 6=Sunday) to capture weekly commute behavior.
   * `is_weekend`: Binary flag (`1` for Saturday/Sunday, else `0`).
   * `is_peak_hour`: Binary flag (`1` for morning rush hours `7:00–11:00 AM` and evening rush hours `5:00–10:00 PM`).
   * `is_night`: Binary flag (`1` for late night windows `10:00 PM–5:00 AM`).

2. **Categorical Encodings:**
   * `weather_enc`: Mapped Sunny=0, Rainy=1, Cloudy=2, Foggy=3, Snowy=4 (defaults to 0 for missing values).
   * `road_type_enc`: Mapped Highway=0, Arterial=1, Collector=2, Residential=3 (defaults to 2 for missing values).
   * `large_vehicles_enc`: Mapped Allowed=1, Not Allowed=0.
   * `landmarks_enc`: Mapped Yes=1, No=0.

3. **Missing Value Imputation:**
   * `Temperature` missing values are filled with `28.0` (Bengaluru average temperature).

4. **Spatial Geohash Decoding:**
   * Used the `pygeohash` library to decode the 6-character spatial geohash (e.g. `qp02z1`) into decimal latitude (`lat`) and longitude (`lng`) coordinates. This allows trees to split spatially over Bengaluru's map coordinates.

---

## 🧠 3. ML Model Architecture & Training Results
We trained three distinct gradient boosting models using optimized hyperparameter grids, evaluating them on a stratified 20% validation split:

| Model | Algorithm | Hyperparameters | $R^2$ Score | MAE | RMSE |
|---|---|---|---|---|---|
| **LightGBM** | Histogram-based Gradient Boosting | `n_estimators=500, learning_rate=0.05, num_leaves=63, subsample=0.8` | **0.919804** | **0.027646** | **0.040283** |
| **XGBoost** | Histogram-optimized Trees | `n_estimators=500, learning_rate=0.05, max_depth=7, subsample=0.8, colsample_bytree=0.8` | 0.916208 | 0.028514 | 0.041176 |
| **CatBoost** | Categorical Gradient Boosting | `iterations=500, learning_rate=0.05, depth=7` | 0.874810 | 0.035664 | 0.050330 |

### Model Selection
**LightGBM** was selected as the primary production model because of its superior performance metrics ($R^2$ score of **91.98%**) and its incredibly fast inference speeds. All trained models were serialized as `.pkl` binaries using `joblib` inside `ai-service/saved_models/`.

---

## 🛰️ 4. Explainability & Simulation (Gridlock-Breaker Modules)
1. **Explainability (SHAP TreeExplainer):** 
   Using SHAP (SHapley Additive exPlanations) values computed on the LightGBM model, our application displays the exact feature contributions (positive or negative) that drive a prediction. (e.g. *"Heavy Rain increased demand by 18%, while 4 lanes decreased it by 12%"*).
2. **What-If Scenario Simulation:**
   Planners can modify lane counts, change weather states, or toggles commercial vehicle access to immediately observe how predicted demand shifts. This acts as a digital twin simulation sandpit.
3. **Contextual Recommendations:**
   Based on demand thresholds, the engine issues prioritized action scripts (Priority 1–4) for signal cycle alterations, police deployment, BMTC transit rerouting, or heavy vehicle restrictions.

---

## ⚙️ 5. Tools & Libraries Used
- **Machine Learning Layer:** Python, pandas, numpy, scikit-learn, joblib, XGBoost, LightGBM, CatBoost, SHAP, pygeohash.
- **AI Service Layer:** FastAPI, Uvicorn, Pydantic, httpx.
- **Node Backend Layer:** Node.js, Express.js, MongoDB (Mongoose ODM), JWT, BcryptJS, PDFKit, Helmet, Express-Rate-Limit.
- **Frontend Dashboard Layer:** React, Vite, Tailwind CSS v3, Framer Motion (micro-animations), Recharts (SVG trend lines), React-Leaflet (CartoDB map integration).

---

## 🚀 6. Setup & Verification
Run the system using three terminals starting from the root folder:

```bash
# Terminal 1: Python AI Service
cd ai-service
pip install -r requirements.txt
python training/train.py          # Regenerate model if needed
python run.py                     # Runs on :8000

# Terminal 2: Node.js Backend
cd backend
npm install
node src/scripts/seed.js          # Seed database with analyst account & metrics
npm run dev                       # Runs on :5000

# Terminal 3: React Frontend
cd frontend
npm install
npm run dev                       # Runs on :5174
```

*Pre-seeded login:* **`analyst@nammatraffic.in`** / **`password123`**
