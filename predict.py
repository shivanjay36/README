import numpy as np
import joblib
import os
from typing import Dict, List
import sys

# Add utils to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
try:
    from utils.logger import setup_logger
    logger = setup_logger()
except ImportError:
    import logging
    logger = logging.getLogger(__name__)
    logger.setLevel(logging.INFO)

class PredictionEngine:
    def __init__(self):
        self.quality_model = None
        self.quantity_model = None
        self.quality_explainer = None
        self.quantity_explainer = None
        self.feature_cols = None
        self.load_models()
    
    def load_models(self):
        """Load trained models and explainers"""
        script_dir = os.path.dirname(os.path.abspath(__file__))
        model_paths = [
            os.path.join(script_dir, 'models', 'quality_model.pkl'),
            'backend/models/quality_model.pkl',
            'models/quality_model.pkl'
        ]
        
        model_path = None
        for path in model_paths:
            if os.path.exists(path):
                model_dir = os.path.dirname(path)
                model_path = model_dir
                break
        
        if not model_path:
            logger.error("Models not found in any expected location")
            raise FileNotFoundError("Models not found. Please train models first using /train endpoint.")
        
        try:
            logger.info(f"Loading models from: {model_path}")
            self.quality_model = joblib.load(os.path.join(model_path, 'quality_model.pkl'))
            self.quantity_model = joblib.load(os.path.join(model_path, 'quantity_model.pkl'))
            self.quality_explainer = joblib.load(os.path.join(model_path, 'quality_explainer.pkl'))
            self.quantity_explainer = joblib.load(os.path.join(model_path, 'quantity_explainer.pkl'))
            self.feature_cols = joblib.load(os.path.join(model_path, 'feature_cols.pkl'))
            logger.info("Models loaded successfully")
        except FileNotFoundError as e:
            logger.error(f"Model file not found: {e}")
            raise FileNotFoundError("Models not found. Please train models first using /train endpoint.") from e
        except Exception as e:
            logger.error(f"Error loading models: {e}")
            raise
    
    def predict_single(self, data: Dict) -> Dict:
        """Predict for a single float with validation and error handling"""
        try:
            # Validate input data
            required_fields = ['temperature', 'salinity', 'oxygen', 'nitrate', 'phosphate', 'chlorophyll', 'depth']
            for field in required_fields:
                if field not in data:
                    raise ValueError(f"Missing required field: {field}")
                if not isinstance(data[field], (int, float)):
                    raise ValueError(f"Invalid type for {field}: expected number")
            
            # Validate ranges
            if not (-5 <= data['temperature'] <= 35):
                raise ValueError(f"Temperature out of range: {data['temperature']}")
            if not (25 <= data['salinity'] <= 40):
                raise ValueError(f"Salinity out of range: {data['salinity']}")
            if not (0 <= data['oxygen'] <= 10):
                raise ValueError(f"Oxygen out of range: {data['oxygen']}")
            if not (0 <= data['nitrate'] <= 10):
                raise ValueError(f"Nitrate out of range: {data['nitrate']}")
            if not (0 <= data['phosphate'] <= 5):
                raise ValueError(f"Phosphate out of range: {data['phosphate']}")
            if not (0 <= data['chlorophyll'] <= 10):
                raise ValueError(f"Chlorophyll out of range: {data['chlorophyll']}")
            if not (0 <= data['depth'] <= 3000):
                raise ValueError(f"Depth out of range: {data['depth']}")
            
            # Extract features in correct order
            features = np.array([[
                float(data['temperature']),
                float(data['salinity']),
                float(data['oxygen']),
                float(data['nitrate']),
                float(data['phosphate']),
                float(data['chlorophyll']),
                float(data['depth'])
            ]])
            
            # Predictions with confidence intervals (using std from trees)
            quality_pred = self.quality_model.predict(features)[0]
            quantity_pred = self.quantity_model.predict(features)[0]
            
            # Get prediction intervals from trees
            quality_trees = [tree.predict(features)[0] for tree in self.quality_model.estimators_]
            quantity_trees = [tree.predict(features)[0] for tree in self.quantity_model.estimators_]
            
            quality_std = np.std(quality_trees)
            quantity_std = np.std(quantity_trees)
            
            quality = float(quality_pred)
            quantity = float(quantity_pred)
            
            # Clip to valid ranges
            quality = max(0, min(100, quality))
            quantity = max(0, min(500, quantity))
            
            # SHAP explanations with error handling
            try:
                shap_values_quality = self.quality_explainer.shap_values(features[0])
                shap_values_quantity = self.quantity_explainer.shap_values(features[0])
            except Exception as e:
                logger.warning(f"SHAP calculation failed: {e}")
                # Return zero contributions if SHAP fails
                shap_values_quality = np.zeros(len(self.feature_cols))
                shap_values_quantity = np.zeros(len(self.feature_cols))
            
            # Create feature contributions
            feature_contributions_quality = {
                col: float(val) for col, val in zip(self.feature_cols, shap_values_quality)
            }
            feature_contributions_quantity = {
                col: float(val) for col, val in zip(self.feature_cols, shap_values_quantity)
            }
            
            return {
                'fish_quality': round(quality, 2),
                'fish_quantity': round(quantity, 2),
                'quality_confidence': round(float(quality_std), 2),
                'quantity_confidence': round(float(quantity_std), 2),
                'shap_quality': feature_contributions_quality,
                'shap_quantity': feature_contributions_quantity
            }
        except ValueError as e:
            logger.error(f"Validation error in prediction: {e}")
            raise
        except Exception as e:
            logger.error(f"Prediction failed: {e}")
            raise ValueError(f"Prediction failed: {str(e)}")
    
    def predict_bulk(self, floats: List[Dict]) -> List[Dict]:
        """Predict for multiple floats with error handling"""
        results = []
        errors = []
        
        logger.info(f"Processing bulk prediction for {len(floats)} floats")
        
        for i, float_data in enumerate(floats):
            try:
                # Convert lat/lon to latitude/longitude if needed
                data = {
                    'temperature': float_data.get('temperature'),
                    'salinity': float_data.get('salinity'),
                    'oxygen': float_data.get('oxygen'),
                    'nitrate': float_data.get('nitrate'),
                    'phosphate': float_data.get('phosphate'),
                    'chlorophyll': float_data.get('chlorophyll'),
                    'depth': float_data.get('depth')
                }
                
                prediction = self.predict_single(data)
                
                result = {
                    'id': float_data.get('id', f'float_{i+1}'),
                    'latitude': float_data.get('lat') or float_data.get('latitude'),
                    'longitude': float_data.get('lon') or float_data.get('longitude'),
                    **prediction
                }
                results.append(result)
            except Exception as e:
                logger.warning(f"Failed to predict for float {i+1} ({float_data.get('id', 'unknown')}): {e}")
                errors.append(f"Float {float_data.get('id', i+1)}: {str(e)}")
                # Continue with other floats even if one fails
                continue
        
        if errors and len(results) == 0:
            raise ValueError(f"All predictions failed: {', '.join(errors)}")
        elif errors:
            logger.warning(f"Some predictions failed: {len(errors)}/{len(floats)}")
        
        logger.info(f"Successfully predicted {len(results)}/{len(floats)} floats")
        return results

