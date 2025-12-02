# 🌊 Ocean Intelligence – Fish Quality & Quantity Prediction

A comprehensive system that predicts fish habitat quality and fish quantity from Argo float ocean parameters, with interactive map visualization and RAG-powered explanations.

## 📋 Features

- **ML Predictions**: RandomForest models for fish quality (0-100) and quantity (0-500)
- **SHAP Explanations**: Feature contribution analysis for model interpretability
- **Interactive Map**: 
  - Colored circles based on fish quality (Green >70, Yellow 40-70, Red <40)
  - Heatmap visualization for fish quantity
  - Clickable markers with float details
- **RAG System**: Query ocean intelligence documentation with semantic search
- **Real-time Predictions**: Bulk prediction API for multiple floats

## 🛠️ Tech Stack

### Backend
- FastAPI
- scikit-learn (RandomForest)
- SHAP for explainability
- sentence-transformers + FAISS for RAG
- pandas, numpy

### Frontend
- React with Vite
- react-leaflet for maps
- Chart.js for visualizations
- axios for API calls

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment (recommended):**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Generate synthetic dataset:**
   ```bash
   python generate_data.py
   ```
   This creates `backend/data/synthetic.csv` with ~1000 rows.

5. **Start the FastAPI server:**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

6. **Train the models (in a new terminal):**
   ```bash
   curl -X POST http://localhost:8000/train
   ```
   Or visit `http://localhost:8000/train` in your browser.

   Models will be saved to `backend/models/`:
   - `quality_model.pkl`
   - `quantity_model.pkl`
   - `quality_explainer.pkl`
   - `quantity_explainer.pkl`
   - `feature_cols.pkl`

### Frontend Setup

**Easy Way (Windows):**
1. Double-click `start_frontend.bat` in the project root
2. Open browser to `http://localhost:3000`

**Manual Way:**
1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies (first time only):**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

**Note:** You need BOTH backend and frontend running:
- Backend: `http://localhost:8000` (already running ✅)
- Frontend: `http://localhost:3000` (start this now!)

## 📡 API Endpoints

### `POST /train`
Train the ML models using the synthetic dataset.

**Response:**
```json
{
  "status": "success",
  "scores": {
    "quality_score": 0.95,
    "quantity_score": 0.92
  }
}
```

### `POST /predict`
Predict for a single float.

**Request:**
```json
{
  "latitude": -12.1,
  "longitude": 32.9,
  "temperature": 18,
  "salinity": 35,
  "oxygen": 5,
  "nitrate": 1.2,
  "phosphate": 0.4,
  "chlorophyll": 1.1,
  "depth": 800
}
```

**Response:**
```json
{
  "fish_quality": 72.5,
  "fish_quantity": 145.3,
  "shap_quality": {
    "temperature": -2.3,
    "salinity": 0.1,
    "oxygen": 5.2,
    "nitrate": 0.8,
    "phosphate": -0.2,
    "chlorophyll": 4.1,
    "depth": -1.5
  },
  "shap_quantity": {
    "temperature": 1.2,
    "salinity": 0.0,
    "oxygen": 2.1,
    "nitrate": 8.5,
    "phosphate": 0.3,
    "chlorophyll": 6.2,
    "depth": -3.1
  }
}
```

### `POST /predict/bulk`
Predict for multiple floats.

**Request:**
```json
[
  {
    "id": "float_1",
    "lat": -12.2,
    "lon": 62.3,
    "temperature": 18.4,
    "salinity": 35.1,
    "oxygen": 4.8,
    "nitrate": 0.9,
    "phosphate": 0.6,
    "chlorophyll": 1.2,
    "depth": 900
  }
]
```

**Response:** Array of predictions with `id`, `latitude`, `longitude`, `fish_quality`, `fish_quantity`, and SHAP values.

### `POST /rag/query`
Query the RAG system.

**Request:**
```json
{
  "query": "Why is low oxygen harmful for fish?"
}
```

**Response:**
```json
{
  "answer": "Based on the available ocean intelligence documentation...",
  "context": ["Retrieved context chunks..."],
  "distances": [0.12, 0.15, 0.18]
}
```

## 🗂️ Project Structure

```
SATHACK/
├── backend/
│   ├── data/
│   │   └── synthetic.csv          # Generated dataset
│   ├── docs/
│   │   ├── basics.md
│   │   ├── argo_overview.md
│   │   ├── fish_ocean_relations.md
│   │   └── water_quality.md
│   ├── models/                     # Trained models (generated)
│   ├── main.py                     # FastAPI app
│   ├── model_train.py              # Model training script
│   ├── predict.py                  # Prediction engine
│   ├── rag_engine.py               # RAG system
│   ├── generate_data.py            # Dataset generator
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FloatMap.jsx        # Map with markers, circles, heatmap
│   │   │   ├── Sidebar.jsx         # Float details sidebar
│   │   │   ├── PredictionChart.jsx # SHAP visualizations
│   │   │   └── RagQuery.jsx        # RAG query interface
│   │   ├── data/
│   │   │   └── floats.json         # Sample float data
│   │   ├── App.jsx
│   │   ├── api.js                  # API client
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🐳 Docker Deployment

### Backend

```bash
cd backend
docker build -t ocean-intelligence-backend .
docker run -p 8000:8000 ocean-intelligence-backend
```

## 📊 Data Generation

The synthetic dataset is generated using realistic formulas:

- **fish_quality** = 50 + 5×oxygen - 2×|temperature-15| + 4×chlorophyll + noise
- **fish_quantity** = 100 + 30×nitrate + 20×chlorophyll - depth×0.02 + noise

Ranges:
- Temperature: -2 to 30°C
- Salinity: 30 to 38 PSU
- Oxygen: 1 to 8 mg/L
- Nitrate: 0 to 5 mg/L
- Phosphate: 0 to 3 mg/L
- Chlorophyll: 0 to 5 mg/L
- Depth: 0 to 2000 m

## 🎨 Frontend Features

### Map Visualization
- **Markers**: Click to view float details
- **Colored Circles**: 
  - Green: Quality > 70
  - Yellow: Quality 40-70
  - Red: Quality < 40
- **Heatmap**: Intensity based on fish quantity

### Sidebar
- Ocean parameters table
- Prediction cards (quality & quantity)
- SHAP bar charts for feature contributions
- RAG query interface

## 🔧 Troubleshooting

### Models not found
If you see "Models not found" error:
1. Ensure `backend/data/synthetic.csv` exists
2. Run `/train` endpoint to train models
3. Check that `backend/models/` contains `.pkl` files

### RAG not working
1. Ensure documentation files exist in `backend/docs/`
2. Check that sentence-transformers model downloads correctly
3. Verify FAISS index builds on startup

### Frontend can't connect to backend
1. Ensure backend is running on `http://localhost:8000`
2. Check CORS settings in `backend/main.py`
3. Verify API URL in `frontend/src/api.js`

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Built with ❤️ for Ocean Intelligence**

