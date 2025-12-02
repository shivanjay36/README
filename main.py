from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from contextlib import asynccontextmanager
import uvicorn
import sys
import os

# Add backend directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Setup logging first
try:
    from utils.logger import setup_logger
    logger = setup_logger()
except ImportError:
    import logging
    logger = logging.getLogger(__name__)
    logger.setLevel(logging.INFO)

try:
    from model_train import train_models
    from predict import PredictionEngine
    from rag_engine import RAGEngine
except ImportError as e:
    logger.error(f"Import error: {e}")
    logger.error("Make sure you're running from the backend directory or have proper Python path setup")
    raise

# Initialize engines
prediction_engine = None
rag_engine = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global prediction_engine, rag_engine
    logger.info("Starting Ocean Intelligence API...")
    
    try:
        prediction_engine = PredictionEngine()
        logger.info("✓ Prediction engine loaded successfully")
    except FileNotFoundError:
        logger.warning("Models not found. Train models using /train endpoint first.")
        prediction_engine = None
    except Exception as e:
        logger.error(f"Prediction engine failed to load: {e}")
        prediction_engine = None
    
    try:
        rag_engine = RAGEngine()
        logger.info("✓ RAG engine loaded successfully")
    except Exception as e:
        logger.warning(f"RAG engine failed to load: {e}")
        logger.info("RAG will be unavailable until dependencies are installed.")
        rag_engine = None
    
    logger.info("API startup complete")
    
    yield
    
    # Shutdown (if needed)
    pass

app = FastAPI(title="Ocean Intelligence API", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request models
class FloatData(BaseModel):
    latitude: float
    longitude: float
    temperature: float
    salinity: float
    oxygen: float
    nitrate: float
    phosphate: float
    chlorophyll: float
    depth: float

class BulkFloatData(BaseModel):
    id: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    temperature: float
    salinity: float
    oxygen: float
    nitrate: float
    phosphate: float
    chlorophyll: float
    depth: float

class RAGQuery(BaseModel):
    query: str

# Endpoints
@app.get("/")
async def root():
    return {"message": "Ocean Intelligence API", "status": "running"}

@app.post("/train")
async def train():
    """Train ML models"""
    try:
        results = train_models()
        # Reload prediction engine
        global prediction_engine
        prediction_engine = PredictionEngine()
        return {"status": "success", "scores": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict")
async def predict(float_data: FloatData):
    """Predict for a single float with robust error handling"""
    if prediction_engine is None:
        raise HTTPException(status_code=503, detail="Models not loaded. Please train models first.")
    
    try:
        # Handle both Pydantic v1 and v2
        if hasattr(float_data, 'model_dump'):
            data = float_data.model_dump()
        else:
            data = float_data.dict()
        
        # Additional validation
        if not all(key in data for key in ['temperature', 'salinity', 'oxygen', 'nitrate', 'phosphate', 'chlorophyll', 'depth']):
            raise HTTPException(status_code=400, detail="Missing required parameters")
        
        result = prediction_engine.predict_single(data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/bulk")
async def predict_bulk(floats: List[BulkFloatData]):
    """Predict for multiple floats with robust error handling"""
    if prediction_engine is None:
        raise HTTPException(status_code=503, detail="Models not loaded. Please train models first.")
    
    if not floats or len(floats) == 0:
        raise HTTPException(status_code=400, detail="Empty floats list")
    
    try:
        # Handle both Pydantic v1 and v2
        if hasattr(floats[0], 'model_dump'):
            floats_dict = [f.model_dump() for f in floats]
        else:
            floats_dict = [f.dict() for f in floats]
        
        # Validate all floats before processing
        for i, float_data in enumerate(floats_dict):
            required = ['temperature', 'salinity', 'oxygen', 'nitrate', 'phosphate', 'chlorophyll', 'depth']
            missing = [key for key in required if key not in float_data]
            if missing:
                raise HTTPException(
                    status_code=400,
                    detail=f"Float {i+1} missing required fields: {', '.join(missing)}"
                )
        
        results = prediction_engine.predict_bulk(floats_dict)
        return results
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Bulk prediction error: {str(e)}")

@app.post("/rag/query")
async def rag_query(query: RAGQuery):
    """Query the RAG system"""
    if rag_engine is None:
        raise HTTPException(status_code=503, detail="RAG engine not loaded.")
    
    try:
        result = rag_engine.query(query.query)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

