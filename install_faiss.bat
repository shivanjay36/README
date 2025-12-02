@echo off
REM Script to install FAISS on Windows (optional dependency for RAG)

echo Installing FAISS...

pip install faiss-cpu

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠ pip install failed. Try using conda:
    echo    conda install -c conda-forge faiss-cpu
    echo.
    echo Note: RAG will work in fallback mode without FAISS
)

pause

