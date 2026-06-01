# 🚦 NammaTraffic AI

> **Predict. Explain. Prevent.**  
> An AI-powered Traffic Intelligence Platform for Bengaluru — Flipkart Gridlock Hackathon 2.0

---

## 🏆 About

NammaTraffic AI is a complete full-stack platform that goes beyond simple traffic prediction. It provides:

- **Demand Prediction** — XGBoost + LightGBM + CatBoost ensemble
- **AI Explainability** — SHAP values explain *why* congestion will occur
- **What-If Simulation** — Simulate weather/lane/vehicle changes
- **Smart Recommendations** — Actionable steps for traffic authorities
- **Interactive Heatmap** — Bengaluru city-wide congestion visualization
- **AI Copilot** — Natural language Q&A for city officials
- **PDF Reports** — Downloadable intelligence reports

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Train the AI Model (Do First!)
```bash
cd ai-service
pip install -r requirements.txt
python training/train.py
```

### 2. Start Python AI Service
```bash
cd ai-service
python run.py
# Running at http://localhost:8000
# Swagger: http://localhost:8000/docs
```

### 3. Start Node.js Backend
```bash
cd backend
npm install
cp .env.example .env     # Edit with your MongoDB URI + JWT secret
npm run dev
# Running at http://localhost:5000
```

### 4. Start React Frontend
```bash
cd frontend
npm install
npm run dev
# Running at http://localhost:5173
```

---

## 📁 Project Structure

```
NammaTraffic AI/
├── context/              ← 📖 Phase documentation (READ THESE)
│   ├── MASTER_CONTEXT_README.md
│   ├── phase01_ProjectSetup_DatasetAnalysis.md
│   ├── phase02_PythonAIService_Build.md
│   ├── phase03_NodeBackend_Build.md
│   ├── phase04_ReactFrontend_Build.md
│   ├── phase05_Integration_StartupGuide.md
│   ├── phase06_NextSteps_RemainingTasks.md
│   └── phase07_ModelTraining_IntegrationSuccess.md
│
├── dataset/
│   ├── train.csv          ← ~120k rows, target: demand (0-1)
│   ├── test.csv
│   └── sample_submission.csv
│
├── ai-service/            ← Python FastAPI (port 8000)
│   ├── requirements.txt
│   ├── run.py
│   ├── app/
│   │   ├── main.py
│   │   ├── features/engineer.py
│   │   ├── models/ (predictor, explainer, recommender, risk_scorer)
│   │   ├── routers/ (predict, explain, simulate, heatmap, recommend, copilot)
│   │   └── utils/ (constants, geohash_utils)
│   ├── training/train.py
│   └── saved_models/      ← Created after training
│
├── backend/               ← Node.js Express (port 5000)
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/db.js
│       ├── models/ (User, Prediction, SimulationResult, Report, Analytics)
│       ├── controllers/ (auth, prediction, analytics, simulation, report, copilot)
│       ├── routes/ (6 route files)
│       ├── middleware/ (auth, errorHandler)
│       └── services/ (aiService, pdfService)
│
└── frontend/              ← React Vite (port 5173)
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx          ← Routes
        ├── api/             ← Axios API clients
        ├── context/         ← AuthContext
        ├── components/      ← Layout, Cards, Charts, Map, Prediction, Simulation, Copilot
        └── pages/           ← Landing, Dashboard, Predict, Heatmap, Analytics, Simulation, Copilot, Reports, Admin
```

---

## 🧠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS v3 + Framer Motion + Recharts + React-Leaflet |
| Backend | Node.js + Express.js + MongoDB + Mongoose + JWT |
| AI/ML | Python + FastAPI + XGBoost + LightGBM + CatBoost + SHAP |
| Maps | React-Leaflet (CartoDB Dark tiles) |
| PDF | PDFKit |

---

## 📊 Dataset

Target variable: **`demand`** (normalized 0–1)

Features: `geohash`, `day`, `timestamp (HH:MM)`, `RoadType`, `NumberofLanes`, `LargeVehicles`, `Landmarks`, `Temperature`, `Weather`

Evaluation metric: **R² Score**

---

## 🔴 Risk Levels

| Demand | Level | Color |
|--------|-------|-------|
| 0.00–0.30 | Low | 🟢 |
| 0.30–0.55 | Medium | 🟡 |
| 0.55–0.75 | High | 🟠 |
| 0.75–1.00 | Critical | 🔴 |

---

## 📖 Documentation

For complete implementation details, read the context files:
- [`context/MASTER_CONTEXT_README.md`](context/MASTER_CONTEXT_README.md) — Start here
- [`context/phase05_Integration_StartupGuide.md`](context/phase05_Integration_StartupGuide.md) — Troubleshooting & startup
- [`context/phase07_ModelTraining_IntegrationSuccess.md`](context/phase07_ModelTraining_IntegrationSuccess.md) — Model training metrics & seeded databases

---

*Built for Flipkart Gridlock Hackathon 2.0 | NammaTraffic AI Team*
