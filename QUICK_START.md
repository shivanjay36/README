# 🚀 Quick Start Guide

## Your Backend is Working! ✅

You successfully trained the models. Now let's start the frontend!

---

## Step-by-Step Instructions

### Option 1: Easy Way (Double-click script)

1. **Double-click** `start_frontend.bat` in the project root
2. Wait for it to install dependencies (first time only)
3. Open your browser to: **http://localhost:3000**

### Option 2: Manual Way (Command Line)

**Open a NEW terminal/command prompt** (keep your backend running in the other one!)

```powershell
# Navigate to frontend
cd C:\Users\Aishani\OneDrive\Desktop\SATHACK\frontend

# Install dependencies (first time only)
npm install

# Start the frontend server
npm run dev
```

Then open: **http://localhost:3000** in your browser!

---

## What You Need Running

You need **TWO things running at the same time**:

### Terminal 1: Backend (Already Running ✅)
```bash
# Your backend is already running on port 8000
# Keep this terminal open!
```

### Terminal 2: Frontend (Start This Now)
```bash
cd frontend
npm install    # Only needed first time
npm run dev   # Starts on port 3000
```

---

## Troubleshooting

### "npm is not recognized"
- **Install Node.js**: https://nodejs.org/
- Download the LTS version
- Restart your terminal after installation
- Try again

### "Port 3000 already in use"
- Another app is using port 3000
- Close that app or change the port in `frontend/vite.config.js`

### Frontend shows errors
- Make sure backend is still running on port 8000
- Check browser console (F12) for specific errors
- Verify models are trained (you already did this!)

### Blank page
- Open browser DevTools (F12)
- Check Console tab
- Make sure both servers are running

---

## What You'll See

Once the frontend starts, you'll see:
- 🌍 Interactive world map with ocean floats
- 🟢🟡🔴 Colored circles (quality indicators)
- 🔥 Heatmap (quantity visualization)
- 📊 Click any float to see predictions
- 💬 Ask questions in the RAG box

---

## Need Help?

1. Check `FRONTEND_SETUP.md` for detailed instructions
2. Make sure Node.js is installed: `node --version`
3. Make sure backend is running: http://localhost:8000/docs

---

**Ready? Run `start_frontend.bat` or follow Option 2 above!** 🚀

