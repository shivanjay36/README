#!/bin/bash
# Script to install FAISS (optional dependency for RAG)

echo "Installing FAISS..."

# Try pip first
pip install faiss-cpu

# If that fails on Windows, suggest conda
if [ $? -ne 0 ]; then
    echo ""
    echo "⚠ pip install failed. For Windows users, try:"
    echo "   conda install -c conda-forge faiss-cpu"
    echo ""
    echo "Note: RAG will work in fallback mode without FAISS"
fi

