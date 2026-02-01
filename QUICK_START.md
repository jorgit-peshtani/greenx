# 🚀 Quick Start - Running GreeenX

## ✅ Installation Complete!

Dependencies have been installed for both backend and frontend.

## 📝 Before You Start

### Required Services

You need to have these running:

1. **PostgreSQL** (Database)
   - Default port: 5432
   - Create a database named: `greeenx_db`

2. **Redis** (Cache) - OPTIONAL for basic testing
   - Default port: 6379
   - Can skip for initial testing

### Configure Backend

Edit `backend/.env` file with your database credentials:

```env
# Minimum required configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=greeenx_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_secret_key_here_change_this

# Redis (optional for testing)
REDIS_HOST=localhost
REDIS_PORT=6379
```

## 🎯 Running the Application

### Option 1: Using PowerShell (Recommended)

**Step 1: Start Backend**
```powershell
# Open PowerShell Terminal 1
cd backend
npm run dev
```

**Step 2: Start Frontend**
```powershell
# Open PowerShell Terminal 2 (new window)
cd frontend
npm run dev
```

### Option 2: Using the Quick Start Script

Double-click `quick-start.bat` in the project root, or run:
```cmd
quick-start.bat
```

## 🌐 Access the Application

Once both servers are running:

- **Frontend (Web App)**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **OCPP Server**: ws://localhost:9000

## 🔧 Troubleshooting

### Database Connection Error

**Error**: "Unable to connect to the database"

**Solution**:
1. Make sure PostgreSQL is running
2. Create the database:
   ```sql
   CREATE DATABASE greeenx_db;
   ```
3. Update credentials in `backend/.env`

### Redis Connection Error (Can be ignored for testing)

**Error**: "Failed to connect to Redis"

**Solution**: 
- For testing, you can ignore this error
- The app will work without Redis (just slower)
- To fix: Install and start Redis server

### Port Already in Use

**Error**: "Port 3000/5000 is already in use"

**Solution**:
- Stop the process using that port
- Or change the port in the configuration

## 📱 Testing the Application

1. **Open Browser**: Navigate to http://localhost:3000
2. **Register**: Create a new account
3. **Login**: Sign in with your credentials
4. **Explore**: 
   - View the map page
   - Check your profile
   - Try the features

## 🎓 Without Database (Frontend Only)

If you don't have PostgreSQL installed, you can still run the frontend:

```powershell
cd frontend
npm run dev
```

Then visit http://localhost:3000

**Note**: Backend features won't work, but you can see the UI.

## 📞 Need Help?

Check these files:
- `GETTING_STARTED.md` - Detailed setup guide
- `README.md` - Full documentation
- `PROJECT_SUMMARY.md` - Project overview

## 🎉 Quick Commands Reference

```powershell
# Backend
cd backend
npm run dev          # Start development server
npm start            # Start production server

# Frontend  
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

---

**Ready to revolutionize EV charging! ⚡🚗💚**
