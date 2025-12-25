# Ovia – Women’s Wellness & Risk Prediction Assistant

Ovia is a full‑stack wellness assistant focused on women’s health.  
It tracks menstrual cycles, screens for PCOS and thyroid risk, and analyzes fertility cycles using machine learning models served via a FastAPI backend and consumed by a React frontend.

---

## 1. Project goals

- Provide an accessible **wellness dashboard** for women to track cycles and key health parameters.
- Use **machine learning** to:
  - Screen for **PCOS risk** from hormone and metabolic markers.
  - Classify **thyroid condition** status (normal / hyper / hypo).
  - Analyze **fertility cycle** data to detect peak vs non‑peak cycles.
- Present results with clear, non‑diagnostic **risk insights** and educational context, emphasizing that final medical decisions rest with professionals.

---

## 2. Architecture overview

### Frontend (React)

- Single‑page application with pages for:
  - Home / overview.
  - Period tracker & current phase.
  - PCOS risk screening.
  - Thyroid analysis.
  - Fertility / FedCycle analysis.
- Uses Axios (or fetch) to call backend APIs and renders:
  - Risk labels and probabilities.
  - Color‑coded messages (e.g., low/medium/high risk).
  - Simple lifestyle and follow‑up suggestions.

### Backend (FastAPI)

- FastAPI service exposing REST endpoints, e.g.:
  - `GET /api/period/current-phase`
  - `GET /api/period/predict`
  - `GET /api/period/history`
  - `POST /api/pcos/predict`
  - `POST /api/thyroid/predict`
  - `POST /api/fedcycle/predict`
- On startup, loads pre‑trained XGBoost models and their scalers from a `models/` or `model_files/` directory.
- Validates input with Pydantic models and returns JSON containing:
  - Predicted class / risk label.
  - Probability scores.
  - Human‑readable explanation text.

### Machine learning layer (Python)

- Training script: `backend/app/preprocessing_and_training.py`.
- Trains **three** independent pipelines (PCOS, Thyroid, FedCycle), each with:
  - Its own feature set.
  - Its own `StandardScaler`.
  - Its own `XGBClassifier`.
- Saves models and scalers to disk using `joblib`:
  - `pcos_model.pkl`, `pcos_scaler.pkl`
  - `thyroid_model.pkl`, `thyroid_scaler.pkl`
  - `fedcycle_model.pkl`, `fedcycle_scaler.pkl`

### Data sources (local files)

> These datasets are stored locally and not necessarily committed to version control.

- PCOS risk:
  - `31625420_PCOS DATA.xlsx`
  - `31627232_PCOS DATA.xlsx`
- Thyroid disease:
  - `thyroid+disease/new-thyroid.data`
- Fertility / FedCycle:
  - `FedCycleData071012 (2).csv`

---

## 3. Machine learning details

### 3.1 PCOS risk prediction

**Goal:** Screen for higher vs lower risk of PCOS based on hormone profile and BMI.

- **Features used**

  ```
  Age, FH, LH, FSH, AMH, BMI, TT ng/dL
  ```

- **Target: `PCOS_risk`**

  - Derived from menstrual cycle regularity (`MC` column).
  - `PCOS_risk = 1` for irregular cycles, `0` for regular cycles.

- **Pipeline steps (in `preprocessing_and_training.py`):**

  1. Load both PCOS Excel files and concatenate them into a single DataFrame.
  2. Drop rows with missing values (or optionally use imputation).
  3. Create binary `PCOS_risk` from `MC`.
  4. Split into train/test (70% / 30%).
  5. Standardize features with a **PCOS‑specific `StandardScaler`**.
  6. Apply **SMOTE** on the scaled training data to handle class imbalance.
  7. Train **XGBClassifier** with **GridSearchCV** over:

     ```
     param_grid = {
         "learning_rate": [0.01, 0.1, 0.2],
         "max_depth": ,
         "n_estimators": ,
         "subsample": [0.8, 0.9, 1.0],
     }
     ```

  8. Evaluate using accuracy and a full classification report.
  9. Persist:

     ```
     models/pcos_model.pkl
     models/pcos_scaler.pkl
     ```

### 3.2 Thyroid condition classification

**Goal:** Classify thyroid status into three classes (normal / hyper / hypo).

- **Features used**

  ```
  Age, TSH, T3, T4U, Fti
  ```

- **Target:** `Class` remapped to {0, 1, 2}:

  ```
  y_thyroid = thyroid_df_filled["Class"].map({1: 0, 2: 1, 3: 2})
  ```

- **Pipeline steps:**

  1. Load `new-thyroid.data` with explicit column names.
  2. Fill missing values with column medians.
  3. Scale features with a **thyroid‑specific `StandardScaler`**.
  4. Split into train/test (70% / 30%).
  5. Train an **XGBClassifier** with `eval_metric="logloss"`.
  6. Evaluate via accuracy + classification report.
  7. Persist:

     ```
     models/thyroid_model.pkl
     models/thyroid_scaler.pkl
     ```

### 3.3 FedCycle (fertility cycle) analysis

**Goal:** Classify whether a cycle has an ovulatory “peak” or not.

- **Features used**

  ```
  Age, Height, Weight, BMI,
  CycleNumber, LengthofCycle,
  MeanCycleLength, EstimatedDayofOvulation,
  LengthofLutealPhase
  ```

- **Target:** `CycleWithPeakorNot` (binary).

- **Pipeline steps:**

  1. Load `FedCycleData071012 (2).csv`.
  2. Convert object columns to numeric (`errors="coerce"`) to handle messy input.
  3. Fill missing numeric values with median per column.
  4. Split into train/test (70% / 30%).
  5. Standardize with a **FedCycle‑specific `StandardScaler`**.
  6. Train an **XGBClassifier** with `eval_metric="logloss"`.
  7. Evaluate via accuracy + classification report.
  8. Optionally lower classification threshold (e.g., 0.4) to improve recall and recompute metrics.
  9. Persist:

     ```
     models/fedcycle_model.pkl
     models/fedcycle_scaler.pkl
     ```

---

## 4. Repository structure (suggested)

```
Ovia/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── period_tracker.py
│   │   │   ├── pcos_predict.py
│   │   │   ├── thyroid_predict.py
│   │   │   └── fedcycle_predict.py
│   │   ├── data/
│   │   │   ├── 31625420_PCOS DATA.xlsx
│   │   │   ├── 31627232_PCOS DATA.xlsx
│   │   │   ├── thyroid+disease/new-thyroid.data
│   │   │   └── FedCycleData071012 (2).csv
│   │   ├── models/                  # *.pkl model + scaler files (generated)
│   │   ├── preprocessing_and_training.py
│   │   └── main.py                  # FastAPI entrypoint
│   ├── requirements.txt
│   └── ...
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── PeriodTracker.jsx
│   │   │   ├── PCOSPredict.jsx
│   │   │   ├── ThyroidPredict.jsx
│   │   │   └── FedCyclePredict.jsx
│   │   └── ...
│   ├── package.json
│   └── ...
└── README.md
```

You can keep large data files out of GitHub.

---

## 5. Setup and usage – backend

### 5.1 Create and activate virtual environment

```
cd backend

python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

### 5.2 Install dependencies

```
pip install -r requirements.txt
```

### 5.3 Train and save models (run when training or retraining)

From inside `backend/app`:

```
cd app
python preprocessing_and_training.py
```

This will:

- Load the PCOS, thyroid, and FedCycle datasets.
- Train three XGBoost models with appropriate preprocessing.
- Print classification reports for each.
- Save models and scalers into the `models/` directory.

### 5.4 Run the FastAPI server

From `backend`:

```
cd ..
uvicorn app.main:app --reload --port 8000
```

Open:

- API docs at `http://127.0.0.1:8000/docs`.

You can test:

- `POST /api/pcos/predict`
- `POST /api/thyroid/predict`
- `POST /api/fedcycle/predict`

by sending JSON bodies with the same feature names used during training.

---

## 6. Setup and usage – frontend

### 6.1 Install dependencies

```
cd frontend
npm install
```

### 6.2 Configure API base URL

Make sure your Axios/fetch client points to the backend:

```
// example src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

export default api;
```

### 6.3 Run frontend

```
npm start
```

The frontend will run on `http://localhost:3000`.

Key pages:

- **Home** – Overview of Ovia and cards linking to features.
- **Period Tracker** – Log cycles, view current phase, next period prediction, and history.
- **PCOS Prediction** – Form for Age, FH, LH, FSH, AMH, BMI, Testosterone; shows risk label + explanation.
- **Thyroid Analysis** – Form for Age, TSH, T3, T4U, FTI; returns thyroid class and simple recommendations.
- **FedCycle Analysis** – Form for cycle stats; classifies cycle as peak vs non‑peak.

---

## 7. Demo / portfolio workflow

When presenting Ovia:

1. **Start backend**

   ```
   cd backend
   .venv\Scripts\Activate.ps1
   uvicorn app.main:app --reload --port 8000
   ```

2. **Start frontend**

   ```
   cd frontend
   npm start
   ```

3. **Walkthrough**

   - Demonstrate the **Period Tracker** (logging cycles, seeing current phase and predicted next period).
   - Show **PCOS Prediction** with 1–2 test cases (low risk vs higher risk).
   - Show **Thyroid Analysis** for normal vs abnormal values.
   - Optionally show **FedCycle** where inputs flip the prediction from non‑peak to peak.

While demoing, emphasize:

- You built the **ML pipelines** yourself (feature engineering, scaling, SMOTE, XGBoost, thresholds).
- You integrated them into a **production‑style API**.
- You designed the **frontend UX** for clarity and non‑alarmist messaging.


---

## 8. Disclaimer

Ovia is a **technical and educational** project.  
It is **not** intended to replace professional medical advice, diagnosis, or treatment.  
All predictions are probabilistic and should always be interpreted in consultation with qualified healthcare professionals.
```


