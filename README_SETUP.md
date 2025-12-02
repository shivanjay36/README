# Backend Setup Guide

## Common Python Environment Issues & Solutions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Check Installation

```bash
python setup_check.py
```

This will verify all dependencies are installed correctly.

### 3. Common Issues

#### Issue: FAISS Installation Fails (Windows)

**Solution**: FAISS can be tricky on Windows. Try:

```bash
# Option 1: Use conda (recommended for Windows)
conda install -c conda-forge faiss-cpu

# Option 2: Install without FAISS (RAG will use fallback mode)
pip install -r requirements.txt --no-deps
pip install fastapi uvicorn scikit-learn pandas numpy shap sentence-transformers pydantic joblib
```

The RAG system will work in fallback mode without FAISS (uses simple text matching).

#### Issue: Import Errors

**Solution**: Make sure you're in the backend directory:

```bash
cd backend
python main.py
```

Or set PYTHONPATH:

```bash
# Windows
set PYTHONPATH=%CD%\backend

# Linux/Mac
export PYTHONPATH=$PWD/backend
```

#### Issue: Pydantic Version Conflicts

**Solution**: The code now supports both Pydantic v1 and v2. If you have issues:

```bash
pip install "pydantic>=2.0.0,<3.0.0"
```

#### Issue: SHAP Installation Issues

**Solution**: SHAP might need additional dependencies:

```bash
pip install shap --upgrade
```

If that fails, try:

```bash
pip install shap --no-build-isolation
```

### 4. Generate Data

```bash
python generate_data.py
```

### 5. Train Models

Start the server first:

```bash
python main.py
```

Then in another terminal or browser:

```bash
curl -X POST http://localhost:8000/train
```

Or visit: http://localhost:8000/train

### 6. Run Server

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Troubleshooting

### Error: "Models not found"
- Run `/train` endpoint first
- Check that `backend/models/` directory exists
- Verify `backend/data/synthetic.csv` exists

### Error: "RAG engine failed to load"
- This is okay! RAG will use fallback text matching
- To enable full RAG: install FAISS (see above)

### Error: ModuleNotFoundError
- Run `python setup_check.py` to identify missing packages
- Install missing packages: `pip install <package-name>`

### Error: Port already in use
- Change port: `uvicorn main:app --port 8001`
- Or kill existing process on port 8000

## Minimal Setup (Without RAG)

If you only need predictions without RAG:

```bash
pip install fastapi uvicorn scikit-learn pandas numpy shap pydantic joblib
```

Skip FAISS and sentence-transformers - the prediction endpoints will work fine!

