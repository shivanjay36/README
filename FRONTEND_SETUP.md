# Frontend Setup Guide

## Quick Start (3 Steps)

### Step 1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start Development Server
```bash
npm run dev
```

Then open your browser and go to: **http://localhost:3000**

---

## Detailed Instructions

### Prerequisites
- Node.js 18+ installed
- npm (comes with Node.js)
- Backend running on http://localhost:8000

### Full Setup

1. **Open a new terminal/command prompt** (keep backend running in the other terminal)

2. **Navigate to frontend:**
   ```bash
   cd C:\Users\Aishani\OneDrive\Desktop\SATHACK\frontend
   ```

3. **Install dependencies (first time only):**
   ```bash
   npm install
   ```
   This will install React, Leaflet, Chart.js, and other dependencies.

4. **Start the frontend server:**
   ```bash
   npm run dev
   ```

5. **Open browser:**
   - The terminal will show: `Local: http://localhost:3000`
   - Open that URL in your browser
   - You should see the Ocean Intelligence map interface!

### Troubleshooting

**Error: "npm is not recognized"**
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

**Error: "Port 3000 already in use"**
- Change port in `frontend/vite.config.js` (line 7: `port: 3001`)
- Or stop the process using port 3000

**Frontend can't connect to backend**
- Make sure backend is running on http://localhost:8000
- Check backend terminal for any errors
- Verify models are trained (you already did this!)

**Blank page or errors in browser console**
- Open browser DevTools (F12)
- Check Console tab for errors
- Make sure backend is running

---

## What You Should See

Once running, you'll see:
- 🌊 Interactive world map
- 🟢 Colored circles around float locations
- 🔥 Heatmap showing fish quantity
- 📊 Sidebar with predictions when you click a float
- 💬 RAG query box for asking questions

---

## Running Both Servers

You need **TWO terminals**:

**Terminal 1 (Backend):**
```bash
cd backend
python main.py
# Keep this running!
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
# Keep this running!
```

Then open: **http://localhost:3000** in your browser!

