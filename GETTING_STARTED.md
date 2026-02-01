# Getting Started with GreeenX

This guide will help you set up and run the GreeenX platform locally.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **Redis** (v7 or higher) - [Download](https://redis.io/download/)
- **Git** - [Download](https://git-scm.com/)

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/greeenx.git
cd greeenx
```

### 2. Set Up PostgreSQL Database

```bash
# Create a new database
createdb greeenx_db

# Or using psql
psql -U postgres
CREATE DATABASE greeenx_db;
\q
```

### 3. Set Up Redis

```bash
# Start Redis server (if not already running)
redis-server

# Or on Windows with WSL
sudo service redis-server start
```

### 4. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
# Required variables:
# - DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
# - REDIS_HOST, REDIS_PORT
# - JWT_SECRET
# - GOOGLE_MAPS_API_KEY (optional for testing)
# - STRIPE_SECRET_KEY (optional for testing)

# Start the backend server
npm run dev
```

The backend will start on `http://localhost:5000`
The OCPP server will start on `ws://localhost:9000`

### 5. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:3000`

### 6. Verify Installation

1. Open your browser and navigate to `http://localhost:3000`
2. You should see the GreeenX home page
3. Try creating an account and logging in
4. Check the map page to see if the geolocation works

## Common Issues

### Database Connection Error

**Problem**: Cannot connect to PostgreSQL

**Solution**:
- Ensure PostgreSQL is running
- Check your database credentials in `.env`
- Verify the database exists: `psql -l`

### Redis Connection Error

**Problem**: Cannot connect to Redis

**Solution**:
- Ensure Redis is running: `redis-cli ping` (should return "PONG")
- Check Redis host and port in `.env`

### Port Already in Use

**Problem**: Port 3000 or 5000 is already in use

**Solution**:
- Change the port in `.env` (backend) or `vite.config.js` (frontend)
- Or stop the process using the port

### Module Not Found

**Problem**: Cannot find module errors

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Add Sample Data**: Create some charging stations for testing
2. **Configure Google Maps**: Add your API key to enable map features
3. **Set Up Stripe**: Add your Stripe keys for payment testing
4. **Explore the API**: Check out the API documentation in `docs/API.md`

## Development Workflow

### Running Both Servers

You can use two terminal windows:

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```

### Making Changes

- Backend changes will auto-reload with nodemon
- Frontend changes will hot-reload with Vite
- Database schema changes require server restart

## Testing the OCPP Server

To test the OCPP integration:

1. Use an OCPP simulator or WebSocket client
2. Connect to `ws://localhost:9000/ocpp/TEST_STATION_01`
3. Send OCPP messages (see OCPP documentation)

## Production Deployment

For production deployment instructions, see the main README.md file.

## Getting Help

- Check the [FAQ](docs/FAQ.md)
- Review the [API Documentation](docs/API.md)
- Open an issue on GitHub
- Contact the development team

## Useful Commands

```bash
# Backend
npm run dev          # Start development server
npm test             # Run tests
npm run lint         # Lint code

# Frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Database
psql greeenx_db      # Connect to database
npm run migrate      # Run migrations (if configured)
npm run seed         # Seed database (if configured)
```

---

Happy coding! 🚀⚡
