# FuelEU Maritime - Complete Setup Guide

This guide will walk you through setting up and running the FuelEU Maritime Compliance Platform.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** v20 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** v14 or higher ([Download](https://www.postgresql.org/download/))
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

### Verify Installation

```bash
node --version    # Should show v20.x.x or higher
npm --version     # Should show v9.x.x or higher
psql --version    # Should show PostgreSQL 14.x or higher
```

---

## 🗄️ Database Setup

### Step 1: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE fueleu_maritime;

# Create user (optional, if not using postgres user)
CREATE USER fueleu_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE fueleu_maritime TO fueleu_user;

# Exit psql
\q
```

### Step 2: Verify Database Connection

```bash
psql -U postgres -d fueleu_maritime -c "SELECT version();"
```

---

## 🔧 Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- express
- pg (PostgreSQL client)
- typescript
- jest (testing)
- and more...

### Step 3: Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env file with your settings
nano .env  # or use your preferred editor
```

Update the following values in `.env`:

```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=fueleu_maritime
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

### Step 4: Run Database Migrations

```bash
npm run db:migrate
```

This creates all necessary tables:
- routes
- ship_compliance
- bank_entries
- pools
- pool_members

### Step 5: Seed Database with Sample Data

```bash
npm run db:seed
```

This loads 5 sample routes (R001-R005) into the database.

### Step 6: Start Backend Server

```bash
npm run dev
```

You should see:
```
🚀 FuelEU Maritime Backend running on port 3001
📊 Health check: http://localhost:3001/health
🔗 API endpoints: http://localhost:3001/api
```

### Step 7: Test Backend

Open a new terminal and test the API:

```bash
# Health check
curl http://localhost:3001/health

# Get all routes
curl http://localhost:3001/api/routes

# Get routes with filter
curl "http://localhost:3001/api/routes?vesselType=Container"
```

---

## 💻 Frontend Setup

### Step 1: Navigate to Frontend Directory

Open a **new terminal** (keep backend running) and:

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- react
- react-router-dom
- tailwindcss
- recharts
- axios
- vite
- and more...

### Step 3: Start Frontend Development Server

```bash
npm run dev
```

You should see:
```
  VITE v5.0.11  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### Step 4: Open in Browser

Visit: **http://localhost:3000**

You should see the FuelEU Maritime Compliance Dashboard with 4 tabs:
1. Routes
2. Compare
3. Banking
4. Pooling

---

## ✅ Verification Checklist

### Backend Verification

- [ ] Backend server running on port 3001
- [ ] Health check returns `{"status":"ok"}`
- [ ] `/api/routes` returns 5 routes
- [ ] Database has data (check with `psql`)

### Frontend Verification

- [ ] Frontend running on port 3000
- [ ] Dashboard loads without errors
- [ ] Routes tab shows table with 5 routes
- [ ] Can filter routes by vessel type
- [ ] Compare tab shows comparison data
- [ ] Banking tab loads (may show error if no CB data)
- [ ] Pooling tab shows form

---

## 🧪 Running Tests

### Backend Tests

```bash
cd backend
npm test
```

Expected output:
```
PASS  src/core/application/ComputeComparisonUseCase.test.ts
PASS  src/core/application/ComputeCBUseCase.test.ts
PASS  src/core/application/CreatePoolUseCase.test.ts

Test Suites: 3 passed, 3 total
Tests:       6 passed, 6 total
```

### Frontend Tests

```bash
cd frontend
npm test
```

---

## 🔍 Troubleshooting

### Backend Issues

**Problem:** Database connection error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
1. Check PostgreSQL is running: `pg_isready`
2. Verify credentials in `.env` file
3. Ensure database exists: `psql -U postgres -l`

---

**Problem:** Port 3001 already in use

```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution:**
1. Find process using port: `lsof -i :3001` (Mac/Linux) or `netstat -ano | findstr :3001` (Windows)
2. Kill process or change PORT in `.env`

---

**Problem:** Migration fails

```
Error: relation "routes" already exists
```

**Solution:**
1. Drop and recreate database:
```bash
psql -U postgres -c "DROP DATABASE fueleu_maritime;"
psql -U postgres -c "CREATE DATABASE fueleu_maritime;"
npm run db:migrate
npm run db:seed
```

---

### Frontend Issues

**Problem:** Cannot connect to backend

```
Network Error: Failed to fetch
```

**Solution:**
1. Ensure backend is running on port 3001
2. Check Vite proxy configuration in `vite.config.ts`
3. Clear browser cache and reload

---

**Problem:** Port 3000 already in use

**Solution:**
Vite will automatically try port 3001, 3002, etc. Check terminal for actual port.

---

**Problem:** Blank page or errors in console

**Solution:**
1. Check browser console for errors (F12)
2. Ensure all dependencies installed: `npm install`
3. Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Sample Usage Flow

### 1. View Routes
1. Go to **Routes** tab
2. See 5 sample routes in table
3. Try filtering by "Container" vessel type
4. Click "Set Baseline" on R001

### 2. Compare Routes
1. Go to **Compare** tab
2. See comparison against baseline
3. View bar chart visualization
4. Check compliance status (✓/✗)

### 3. Banking Operations
1. Go to **Banking** tab
2. Enter Ship ID: `R001`
3. Enter Year: `2025`
4. View compliance balance
5. Try banking surplus (if CB > 0)

### 4. Create Pool
1. Go to **Pooling** tab
2. Set Year: `2025`
3. Add members:
   - Ship ID: `R001`, CB: `1000`
   - Ship ID: `R002`, CB: `-500`
4. Click "Create Pool"
5. View allocation results

---

## 🚀 Production Deployment

### Backend

```bash
cd backend

# Build
npm run build

# Start production server
NODE_ENV=production npm start
```

### Frontend

```bash
cd frontend

# Build
npm run build

# Serve with static server
npm install -g serve
serve -s dist -l 3000
```

---

## 📚 Additional Resources

- **Main README:** `README.md` - Complete project documentation
- **API Documentation:** See README.md "API Endpoints" section
- **Architecture:** See README.md "Architecture" section
- **AI Workflow:** `AGENT_WORKFLOW.md` - How this was built
- **Reflection:** `REFLECTION.md` - Learnings and insights

---

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Review error messages carefully
3. Check backend logs in terminal
4. Check browser console (F12)
5. Verify all prerequisites are installed
6. Ensure database is running and accessible

---

## ✅ Success Indicators

You'll know everything is working when:

- ✅ Backend shows "🚀 FuelEU Maritime Backend running"
- ✅ Frontend shows dashboard with 4 tabs
- ✅ Routes tab displays 5 routes
- ✅ Compare tab shows chart
- ✅ No errors in browser console
- ✅ Can filter and interact with data

---

## 🎉 You're Ready!

Once you see the dashboard with data, you're all set! Explore the features:

- Filter routes by vessel type, fuel type, year
- Set different routes as baseline
- View compliance comparisons
- Manage banking operations
- Create compliance pools

Happy exploring! 🚢⚡
