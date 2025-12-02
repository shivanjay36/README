import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib
import shap
import os

def train_models():
    """Train RandomForest models for fish_quality and fish_quantity"""
    
    # Load data - try multiple paths
    script_dir = os.path.dirname(os.path.abspath(__file__))
    data_paths = [
        os.path.join(script_dir, 'data', 'synthetic.csv'),
        'backend/data/synthetic.csv',
        'data/synthetic.csv'
    ]
    
    data_path = None
    for path in data_paths:
        if os.path.exists(path):
            data_path = path
            break
    
    if not data_path:
        raise FileNotFoundError(f"Data file not found. Tried: {data_paths}")
    
    df = pd.read_csv(data_path)
    
    # Features (excluding targets and location)
    feature_cols = ['temperature', 'salinity', 'oxygen', 'nitrate', 'phosphate', 'chlorophyll', 'depth']
    X = df[feature_cols]
    y_quality = df['fish_quality']
    y_quantity = df['fish_quantity']
    
    # Split data
    X_train, X_test, y_quality_train, y_quality_test, y_quantity_train, y_quantity_test = train_test_split(
        X, y_quality, y_quantity, test_size=0.2, random_state=42
    )
    
    # Train quality model with improved parameters
    print("Training fish_quality model...")
    model_quality = RandomForestRegressor(
        n_estimators=200,
        random_state=42,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features='sqrt',
        n_jobs=-1,
        verbose=0
    )
    model_quality.fit(X_train, y_quality_train)
    quality_score = model_quality.score(X_test, y_quality_test)
    quality_train_score = model_quality.score(X_train, y_quality_train)
    
    # Cross-validation for quality model
    kfold = KFold(n_splits=5, shuffle=True, random_state=42)
    quality_cv_scores = cross_val_score(model_quality, X_train, y_quality_train, cv=kfold, scoring='r2')
    quality_cv_rmse = cross_val_score(model_quality, X_train, y_quality_train, cv=kfold, scoring='neg_root_mean_squared_error')
    
    print(f"Quality model R² score (test): {quality_score:.4f}")
    print(f"Quality model R² score (train): {quality_train_score:.4f}")
    print(f"Quality model CV R²: {quality_cv_scores.mean():.4f} (+/- {quality_cv_scores.std() * 2:.4f})")
    print(f"Quality model CV RMSE: {-quality_cv_rmse.mean():.4f} (+/- {quality_cv_rmse.std() * 2:.4f})")
    
    # Train quantity model with improved parameters
    print("Training fish_quantity model...")
    model_quantity = RandomForestRegressor(
        n_estimators=200,
        random_state=42,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features='sqrt',
        n_jobs=-1,
        verbose=0
    )
    model_quantity.fit(X_train, y_quantity_train)
    quantity_score = model_quantity.score(X_test, y_quantity_test)
    quantity_train_score = model_quantity.score(X_train, y_quantity_train)
    
    # Cross-validation for quantity model
    quantity_cv_scores = cross_val_score(model_quantity, X_train, y_quantity_train, cv=kfold, scoring='r2')
    quantity_cv_rmse = cross_val_score(model_quantity, X_train, y_quantity_train, cv=kfold, scoring='neg_root_mean_squared_error')
    
    print(f"Quantity model R² score (test): {quantity_score:.4f}")
    print(f"Quantity model R² score (train): {quantity_train_score:.4f}")
    print(f"Quantity model CV R²: {quantity_cv_scores.mean():.4f} (+/- {quantity_cv_scores.std() * 2:.4f})")
    print(f"Quantity model CV RMSE: {-quantity_cv_rmse.mean():.4f} (+/- {quantity_cv_rmse.std() * 2:.4f})")
    
    # Create SHAP explainers
    print("Creating SHAP explainers...")
    explainer_quality = shap.TreeExplainer(model_quality)
    explainer_quantity = shap.TreeExplainer(model_quantity)
    
    # Save models
    models_dir = os.path.join(script_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    # Also try backend/models for root-level execution
    alt_models_dir = 'backend/models'
    if os.path.exists('backend') or os.path.exists(os.path.join(os.path.dirname(script_dir), 'backend')):
        os.makedirs(alt_models_dir, exist_ok=True)
    
    joblib.dump(model_quality, os.path.join(models_dir, 'quality_model.pkl'))
    joblib.dump(model_quantity, os.path.join(models_dir, 'quantity_model.pkl'))
    joblib.dump(explainer_quality, os.path.join(models_dir, 'quality_explainer.pkl'))
    joblib.dump(explainer_quantity, os.path.join(models_dir, 'quantity_explainer.pkl'))
    joblib.dump(feature_cols, os.path.join(models_dir, 'feature_cols.pkl'))
    
    # Also save to alt location if different
    if models_dir != alt_models_dir and os.path.exists(alt_models_dir):
        joblib.dump(model_quality, os.path.join(alt_models_dir, 'quality_model.pkl'))
        joblib.dump(model_quantity, os.path.join(alt_models_dir, 'quantity_model.pkl'))
        joblib.dump(explainer_quality, os.path.join(alt_models_dir, 'quality_explainer.pkl'))
        joblib.dump(explainer_quantity, os.path.join(alt_models_dir, 'quantity_explainer.pkl'))
        joblib.dump(feature_cols, os.path.join(alt_models_dir, 'feature_cols.pkl'))
    
    print("Models saved successfully!")
    return {
        'quality_score': quality_score,
        'quantity_score': quantity_score,
        'quality_cv_mean': float(quality_cv_scores.mean()),
        'quality_cv_std': float(quality_cv_scores.std()),
        'quantity_cv_mean': float(quantity_cv_scores.mean()),
        'quantity_cv_std': float(quantity_cv_scores.std())
    }

if __name__ == '__main__':
    train_models()

