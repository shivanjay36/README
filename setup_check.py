"""
Script to check if all dependencies are installed correctly
"""
import sys

def check_imports():
    """Check if all required packages can be imported"""
    errors = []
    warnings = []
    
    packages = {
        'fastapi': 'FastAPI',
        'uvicorn': 'Uvicorn',
        'pandas': 'Pandas',
        'numpy': 'NumPy',
        'sklearn': 'scikit-learn',
        'joblib': 'Joblib',
        'shap': 'SHAP',
        'sentence_transformers': 'sentence-transformers',
        'faiss': 'FAISS (faiss-cpu)',
        'pydantic': 'Pydantic'
    }
    
    print("Checking dependencies...\n")
    
    for module, name in packages.items():
        try:
            __import__(module)
            print(f"✓ {name}")
        except ImportError as e:
            if module == 'faiss':
                # FAISS is optional for basic functionality
                warnings.append(f"⚠ {name} not found: {e}")
                print(f"⚠ {name} (optional - needed for RAG)")
            else:
                errors.append(f"✗ {name} not found: {e}")
                print(f"✗ {name}: {e}")
    
    print("\n" + "="*50)
    
    if warnings:
        print("\nWarnings:")
        for w in warnings:
            print(f"  {w}")
        print("\nNote: RAG functionality will be unavailable without FAISS")
    
    if errors:
        print("\nErrors found:")
        for e in errors:
            print(f"  {e}")
        print("\nPlease install missing packages:")
        print("  pip install -r requirements.txt")
        return False
    else:
        print("\n✓ All required dependencies are installed!")
        return True

if __name__ == '__main__':
    success = check_imports()
    sys.exit(0 if success else 1)

