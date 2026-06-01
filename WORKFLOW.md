# 🚦 NammaTraffic AI — Detailed Operational Workflow & Codebase Dossier

This document provides a highly detailed, file-by-file breakdown of the **NammaTraffic AI** codebase, along with step-by-step technical workflows explaining exactly how data flows through the React frontend, Node.js Express backend, and Python FastAPI AI microservice.

---

## 📂 1. Directory Tree & Codebase Map

The following map describes every key source file and its operational role in the platform:

```
NammaTraffic AI/
│
├── dataset/                        # Datasets (Tabular Regression)
│   ├── train.csv                   # Historical Bengaluru traffic (approx. 77k rows)
│   ├── test.csv                    # Evaluation dataset (approx. 41k rows)
│   ├── sample_submission.csv       # Sample submission output formatting template
│   └── submission.csv              # Generated predictions for evaluation
│
├── ai-service/                     # Python FastAPI AI service (Port 8000)
│   ├── run.py                      # Uvicorn startup launcher (forces UTF-8 console output)
│   ├── requirements.txt            # Python dependencies (packages LightGBM, XGBoost, CatBoost, SHAP, pygeohash)
│   │
│   ├── saved_models/               # Persisted machine learning assets (post-training)
│   │   ├── best_model.pkl          # Selected best performer model binary (LightGBM)
│   │   ├── lgbm_model.pkl          # Serialized LightGBM model
│   │   ├── xgb_model.pkl           # Serialized XGBoost model
│   │   ├── catboost_model.pkl      # Serialized CatBoost model
│   │   ├── model_metadata.json     # Statistics snapshot (R², MAE, RMSE, trained_at)
│   │   └── feature_columns.json    # Ordered list of training features
│   │
│   ├── training/                   # Model development scripts
│   │   ├── train.py                # Main training script (compares 3 models on 80/20 train/val split)
│   │   └── predict_test.py         # Batch prediction script that writes submission.csv
│   │
│   └── app/                        # FastAPI App Core Modules
│       ├── main.py                 # FastAPI application entry point, CORS config, lifespan loader
│       │
│       ├── features/
│       │   └── engineer.py         # Preprocessing pipeline (decodes geohash, temporal extraction, imputations)
│       │
│       ├── models/
│       │   ├── predictor.py        # Translates dict payloads into DataFrames & runs inference
│       │   ├── explainer.py        # Compiles SHAP values and maps raw outputs to human descriptions
│       │   ├── risk_scorer.py      # Thresholds demand values into Low | Medium | High | Critical categories
│       │   └── recommender.py      # Prioritizes operational countermeasures (Priority 1-4 list scripts)
│       │
│       ├── routers/
│       │   ├── predict.py          # GET/POST endpoints for single & batch predictions
│       │   ├── explain.py          # POST explanation mapping endpoint
│       │   ├── simulate.py         # POST delta scenario simulator comparison endpoint
│       │   ├── heatmap.py          # GET coordinate mapping endpoint for Bengaluru Digital Twin
│       │   ├── recommend.py        # POST recommendations retrieval endpoint
│       │   └── copilot.py          # POST chat router categorising natural language questions
│       │
│       └── utils/
│           ├── constants.py        # Center coordinates, mapping arrays, threshold limits
│           └── geohash_utils.py    # Standard geohash decoding helpers
│
├── backend/                        # Node.js Express Backend API (Port 5000)
│   ├── server.js                   # Node.js Express server initializer, middleware configuration, routes mount
│   ├── package.json                # Project dependencies (bcryptjs, Express, Mongoose, Axios, PDFKit)
│   ├── .env                        # Configuration (PORT, MONGO_URI, JWT_SECRET, AI_SERVICE_URL)
│   │
│   └── src/
│       ├── config/
│       │   └── db.js               # Mongoose connection wrapper with auto-retry on startup
│       │
│       ├── scripts/
│       │   └── seed.js             # Seeding script populating MongoDB with test user & mock data
│       │
│       ├── models/
│       │   ├── User.js             # User account schema with password hashing hooks and validations
│       │   ├── Prediction.js       # Logged predictions, SHAP weights, and action parameters
│       │   ├── SimulationResult.js # Saved What-If scenario compare outputs
│       │   ├── Analytics.js        # Aggregated daily traffic metrics documents
│       │   └── Report.js           # Compiled PDF reports buffer storage
│       │
│       ├── controllers/
│       │   ├── auth.controller.js  # Registration, sign-in, and JWT session validator
│       │   ├── prediction.ctrl.js  # Runs predict, requests SHAP, saves document, and returns output
│       │   ├── analytics.ctrl.js   # Generates metrics aggregates and trends
│       │   ├── simulation.ctrl.js  # Sends simulation configs to FastAPI, saves logs, and returns data
│       │   ├── report.ctrl.js      # Formulates PDF summaries of recent predictions using PDFKit
│       │   └── copilot.ctrl.js     # Extracts context history and feeds questions to FastAPI copilot
│       │
│       ├── middleware/
│       │   ├── auth.middleware.js  # Verifies bearer JWT header & attaches user to request context
│       │   └── errorHandler.js     # Global handler intercepting errors and mapping status codes
│       │
│       └── services/
│           ├── aiService.js        # Axios instance calling FastAPI with timeout interceptors
│           └── pdfService.js       # Generates formal PDF documents with structured layouts
│
└── frontend/                       # React Frontend SPA (Vite + Tailwind - Port 5174)
    ├── vite.config.js              # Vite React configurations
    ├── tailwind.config.js          # Tailwind CSS custom themes (custom primary, dark and risk colors)
    ├── index.html                  # HTML entry point (contains viewport scales and description metadata)
    │
    └── src/
        ├── main.jsx                # SPA renderer, initializes AuthContext and react-hot-toast alerts
        ├── index.css               # Imports Tailwind utilities and declares custom glassmorphism classes
        ├── App.jsx                 # Client-side routing table containing 9 routes and Route Guards
        │
        ├── api/                    # Axios instances routing to port 5000
        │   ├── index.js            # Interceptor appending localStorage JWT token
        │   ├── auth.js             # Login/register request wrappers
        │   ├── predictions.js      # Predict/explain/delete HTTP wrappers
        │   ├── analytics.js        # Analytics trends endpoints
        │   ├── simulation.js       # What-if comparison endpoints
        │   └── copilot.js          # Chat request endpoints
        │
        ├── context/
        │   └── AuthContext.jsx     # Controls global login sessions, JWT storage, and guest bypass
        │
        ├── components/
        │   ├── layout/             # Sidebar navigation, Navbars (real-time clock), App wrappers
        │   ├── cards/              # Metric Stat Cards, Risk Badges, warning cards
        │   ├── charts/             # Area trends charts, weather bar charts, road type radar graphs
        │   ├── map/                # Bengaluru map mapping geohashes using Leaflet
        │   ├── prediction/         # SHAP explanation visualizers & recommendation lists
        │   ├── simulation/         # What-If input controllers (lanes, weather dropdowns, temperature)
        │   └── copilot/            # Scrollable chat box component with micro-animations
        │
        └── pages/                  # LandingPage, Dashboard, PredictPage, Heatmap, Analytics, Simulation, Copilot, Reports, Admin
```

---

## 🔄 2. Step-by-Step Technical Execution Pipelines

### Step A: System Bootstrap & Service Initialization

1. **Model Loading Lifespan (FastAPI):**
   * Upon executing `python run.py`, FastAPI loads the `asynccontextmanager` lifespan.
   * It attempts to locate `saved_models/best_model.pkl`.
   * If found, `joblib.load()` loads the LightGBM model binary into the memory buffer of `app.state.model`.
   * Uvicorn starts listening on `http://0.0.0.0:8000`.

2. **Backend Mongoose Retry Cascade (Node):**
   * Executing `npm run dev` boots the Express server.
   * `connectDB()` reads the `MONGO_URI` from `.env`.
   * It attempts connection. If MongoDB is offline, it retries every 3 seconds up to 5 times.
   * Express listens on port `5000`.

3. **Vite Development Build (React):**
   * Vite boots on port `5174`. It maps routes using `react-router-dom`.
   * On index load, `AuthProvider` checks `localStorage` for `namma_token`.
   * If a valid JWT is present, it validates it by calling the backend GET `/api/auth/me` endpoint.

---

### Step B: The Traffic Demand Prediction Pipeline

```
[React Prediction Form Input Submission]
        │
        ▼ (POST to Express Backend: /api/predictions/predict)
[Mongoose verification & JWT authorization checks]
        │
        ▼ (Axios post to FastAPI: /predict)
[FastAPI parses fields & maps them to standard schema columns]
        │
        ▼ (engineer_features in features/engineer.py)
[Feature engineering sequence executes:]
   1. The timestamp (e.g. '8:30') is split into integer `hour` (8) and `minute` (30).
   2. `weekday` is computed as `day % 7` (e.g., day 49 becomes 0 = Monday).
   3. `is_weekend` is set to 1 if weekday is 5 (Sat) or 6 (Sun), else 0.
   4. `is_peak_hour` sets to 1 if hour falls in (7..10) or (17..21), else 0.
   5. `is_night` sets to 1 if hour is >= 22 or <= 5, else 0.
   6. Categoricals (Weather, RoadType, LargeVehicles, Landmarks) mapped to integers.
   7. Missing temperatures are imputed with 28.0.
   8. Geohash string is decoded to lat/lng decimal floats (e.g. 'qp02z1' -> 12.935, 77.624).
        │
        ▼ (predictor.py)
[LightGBM model runs predict() on the engineered 14-feature array]
        │
        ▼ 
[Demand prediction value is clipped to range [0.0, 1.0]]
        │
        ▼ (risk_scorer.py)
[Risk Scorer categorises output score:]
   - Demand < 0.30  --> Green (Low Risk, "Normal traffic flow", "Monitor")
   - Demand < 0.55  --> Yellow (Medium Risk, "Moderate congestion", "Advisory")
   - Demand < 0.75  --> Orange (High Risk, "High congestion", "Alert")
   - Demand >= 0.75 --> Red (Critical Risk, "Severe congestion", "Immediate Action")
        │
        ▼ (recommender.py)
[Generates action items based on risk & weather context]
        │
        ▼ (FastAPI returns prediction payload to Node Backend)
[Node Backend requests SHAP explanations from FastAPI /explain]
        │
        ▼ 
[FastAPI creates shap.TreeExplainer and extracts impact percentages]
        │
        ▼ 
[Node compiles and inserts the prediction document in MongoDB]
        │
        ▼ (Node returns complete payload to React frontend)
[React Dashboard updates dynamic widgets and gauges]
```

---

### Step C: SHAP Explanation Generation & Translation

1. When the backend triggers `POST /explain`, the AI service takes the feature dictionary.
2. It runs feature engineering and initializes a `shap.TreeExplainer(model)`.
3. It calculates the SHAP values array for that specific prediction row:
   $$\text{SHAP Value Vector} = [s_1, s_2, ..., s_{14}]$$
4. The absolute sum of all contributions is computed to get the total impact:
   $$\text{Sum} = \sum_{i=1}^{14} |s_i|$$
5. For each feature, the relative percentage impact is computed:
   $$\text{Impact \%} = \frac{|s_i|}{\text{Sum}} \times 100$$
6. Direction is set: `positive` if $s_i > 0$ (increasing traffic), `negative` if $s_i < 0$ (decreasing traffic).
7. Feature names are translated from raw column headers to friendly display names:
   * `is_peak_hour` $\rightarrow$ `"Peak Hour of Day"`
   * `weather_enc` $\rightarrow$ `"Weather Condition"`
   * `road_type_enc` $\rightarrow$ `"Road Network Type"`
   * `large_vehicles_enc` $\rightarrow$ `"Large Commercial Vehicles"`
   * `NumberofLanes` $\rightarrow$ `"Number of Lanes"`

---

### Step D: What-If Simulation Pipeline

1. In the React simulator UI, the user modifies input sliders/dropdowns.
2. React sends a JSON object containing `baseline` and `modified` datasets to Node.
3. Node forwards this to FastAPI `POST /simulate`.
4. FastAPI evaluates the baseline parameters using `predict_single`, yielding demand $d_1$ and risk $r_1$.
5. It evaluates the modified parameters using `predict_single`, yielding demand $d_2$ and risk $r_2$.
6. It computes the absolute difference:
   $$\Delta_{\text{abs}} = d_2 - d_1$$
7. It computes the percentage change:
   $$\Delta_{\%} = \frac{d_2 - d_1}{d_1} \times 100$$
8. It crafts a natural language summary explaining the modification:
   * *Example:* *"Changing weather from Sunny to Heavy Rain increases predicted traffic demand by 35.38% at Koramangala. The risk jumps from High to Critical."*
9. The combined comparison packet is saved to MongoDB (`SimulationResult` collection) and returned to React for visualization.

---

### Step E: AI Copilot Routing & Execution

1. The user inputs a chat question. React wraps the question and injects the user's recent prediction data as context.
2. The Node Copilot controller forwards this context to FastAPI `/copilot/chat`.
3. FastAPI runs a regular expression keyword-router:
   * **Intents checked:** Congestion Hotspots | Weather Impacts | Peak Hours | Custom Recommendations | Model Configurations | Specific Predictions.
4. The router builds a targeted response:
   * *Weather Intent:* Appends a detailed markdown table detailing average demand jumps for rain (+25%), cloudy (+8%), and fog (+18%).
   * *Hotspot Intent:* Details spatial coordinates of Bangalore bottlenecks (MG Road `qp02z1`, Whitefield `qp08gt`, Hebbal `qp09ms`).
5. FastAPI returns the response along with a set of contextual follow-up question chips.
6. The chat screen renders the response using `react-markdown` inside the dark-themed UI.
