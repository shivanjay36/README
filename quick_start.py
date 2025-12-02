#!/usr/bin/env python3
"""
Quick start script to set up and run the Ocean Intelligence backend
"""
import os
import sys
import subprocess

def run_command(cmd, description):
    """Run a command and handle errors"""
    print(f"\n{'='*60}")
    print(f"Step: {description}")
    print(f"Command: {cmd}")
    print('='*60)
    
    try:
        result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
        if result.stdout:
            print(result.stdout)
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error: {e}")
        if e.stderr:
            print(f"Error output: {e.stderr}")
        return False

def main():
    print("🌊 Ocean Intelligence - Backend Setup")
    print("="*60)
    
    # Check Python version
    python_version = sys.version_info
    print(f"Python version: {python_version.major}.{python_version.minor}.{python_version.micro}")
    
    if python_version.major < 3 or (python_version.major == 3 and python_version.minor < 8):
        print("⚠ Warning: Python 3.8+ recommended")
    
    # Step 1: Check dependencies
    print("\n1. Checking dependencies...")
    if not run_command("python setup_check.py", "Check installed packages"):
        print("\n⚠ Some dependencies are missing.")
        response = input("Install missing dependencies? (y/n): ")
        if response.lower() == 'y':
            if not run_command("pip install -r requirements.txt", "Install dependencies"):
                print("❌ Failed to install dependencies")
                return False
    
    # Step 2: Generate data
    print("\n2. Generating synthetic data...")
    if not os.path.exists('data/synthetic.csv'):
        if not run_command("python generate_data.py", "Generate dataset"):
            print("❌ Failed to generate data")
            return False
    else:
        print("✓ Data file already exists")
    
    # Step 3: Check if models exist
    print("\n3. Checking models...")
    models_exist = (
        os.path.exists('models/quality_model.pkl') and
        os.path.exists('models/quantity_model.pkl')
    )
    
    if not models_exist:
        print("⚠ Models not found. You'll need to train them.")
        print("   Start the server and visit: http://localhost:8000/train")
        print("   Or use: curl -X POST http://localhost:8000/train")
    else:
        print("✓ Models found")
    
    # Step 4: Start server
    print("\n4. Starting FastAPI server...")
    print("   Server will be available at: http://localhost:8000")
    print("   API docs at: http://localhost:8000/docs")
    print("\n   Press Ctrl+C to stop the server\n")
    
    try:
        run_command("python main.py", "Start FastAPI server")
    except KeyboardInterrupt:
        print("\n\n✓ Server stopped")
        return True
    
    return True

if __name__ == '__main__':
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nInterrupted by user")
        sys.exit(1)

