# 🚀 START HERE - Running GreeenX

## ⚡ Quick Start (Easiest Way)

### Option 1: Start Everything (Recommended)
**Double-click this file:**
```
start-all.bat
```
This will automatically open both backend and frontend in separate windows.

### Option 2: Start Servers Separately
**For Backend:**
```
start-backend.bat
```

**For Frontend:**
```
start-frontend.bat
```

### Option 3: Frontend Only (No Database Needed)
**For UI demonstration only:**
```
start-frontend-only.bat
```

## 🌐 Access the Application

Once started, open your browser to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📋 Before First Run

1. Make sure you have Node.js installed
2. Edit `backend/.env` file:
   - Set your database password
   - Set a JWT secret

## 🔧 Manual Commands

If you prefer terminal commands:

### PowerShell/CMD:
```powershell
# Backend
cd backend
npm run dev

# Frontend (in another terminal)
cd frontend
npm run dev
```

## 🎓 For Presentation/Demo

Use `start-frontend-only.bat` to show the UI without needing a database.

## ❓ Troubleshooting

- **Port in use?** Close other applications using ports 3000 or 5000
- **Database error?** Check `backend/.env` configuration
- **Need help?** See `QUICK_START.md` for detailed guide

---

**Choose any option above and you're ready to go! 🚀**
