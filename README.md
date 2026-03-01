# FuelEU Maritime Compliance Platform

⚠️ **IMPORTANT: This project was built entirely by an AI agent (Claude Sonnet 4.5) with no human developer involvement or validation. The code has not been tested and may contain errors.**

A full-stack application for managing FuelEU Maritime compliance, including route management, compliance balance calculations, banking, and pooling operations.

## 🏗️ Architecture

This project follows **Hexagonal Architecture (Ports & Adapters)** principles for both frontend and backend, ensuring clean separation of concerns and maintainability.

### Backend Architecture

```
backend/
├── src/
│   ├── core/
│   │   ├── domain/          # Business entities (Route, Compliance, Banking, Pooling)
│   │   ├── application/     # Use cases (business logic)
│   │   └── ports/           # Interfaces (repository contracts)
│   ├── adapters/
│   │   ├── inbound/http/    # Express controllers
│   │   └── outbound/postgres/ # PostgreSQL repositories
│   ├── infrastructure/
│   │   ├── db/              # Database connection, migrations, seeds
│   │   └── server/          # Express server setup
│   └── shared/              # Shared utilities
```

### Frontend Architecture

```
frontend/
├── src/
│   ├── core/
│   │   ├── domain/          # Business entities (Route, Compliance, Pooling)
│   │   └── ports/           # Service interfaces
│   ├── adapters/
│   │   ├── ui/              # React components and pages
│   │   └── infrastructure/  # API service implementations
│   └── shared/              # Shared utilities
```

---

## 🚀 Features

### 1. Routes Management
- View all routes with filtering (vessel type, fuel type, year)
- Set baseline route for comparisons
- Display GHG intensity, fuel consumption, distance, and emissions

### 2. Route Comparison
- Compare routes against baseline
- Calculate percentage difference
- Visualize with bar charts (Recharts)
- Show compliance status (✓/✗) against target 89.3368 gCO₂e/MJ

### 3. Banking (Article 20)
- View compliance balance (CB) for ships
- Bank positive CB for future use
- Apply banked surplus to deficits
- Real-time validation and error handling

### 4. Pooling (Article 21)
- Create compliance pools with multiple ships
- Automatic validation (pool sum ≥ 0)
- Greedy allocation algorithm
- Display before/after CB for each member

---

## 📊 Technical Stack

### Backend
- **Runtime:** Node.js 20+
- **Language:** TypeScript (strict mode)
- **Framework:** Express.js
- **Database:** PostgreSQL 14+
- **Testing:** Jest + Supertest
- **Linting:** ESLint + Prettier

### Frontend
- **Framework:** React 18
- **Language:** TypeScript (strict mode)
- **Styling:** TailwindCSS
- **Routing:** React Router v6
- **Charts:** Recharts
- **HTTP Client:** Axios
- **Build Tool:** Vite
- **Testing:** Vitest + React Testing Library

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 20+ and npm
- PostgreSQL 14+
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd VS-Marine
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Start development server
npm run dev
```

Backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

---

## 🧪 Running Tests

### Backend Tests
```bash
cd backend
npm test                 # Run all tests
npm run test:watch      # Watch mode
```

### Frontend Tests
```bash
cd frontend
npm test                # Run all tests
```

---

## 📡 API Endpoints

### Routes
- `GET /api/routes` - Get all routes (with optional filters)
  - Query params: `vesselType`, `fuelType`, `year`
- `POST /api/routes/:id/baseline` - Set route as baseline
- `GET /api/routes/comparison` - Get baseline comparison data

### Compliance
- `GET /api/compliance/cb` - Get compliance balance
  - Query params: `shipId`, `year`
- `GET /api/compliance/adjusted-cb` - Get adjusted CB (after banking)
  - Query params: `shipId`, `year`

### Banking
- `GET /api/banking/records` - Get bank records
  - Query params: `shipId`, `year`
- `POST /api/banking/bank` - Bank surplus
  - Body: `{ shipId, year, amount }`
- `POST /api/banking/apply` - Apply banked surplus
  - Body: `{ shipId, year, amount }`

### Pooling
- `POST /api/pools` - Create compliance pool
  - Body: `{ year, members: [{ shipId, cbBefore }] }`
- `GET /api/pools` - Get pools by year
  - Query params: `year`
- `GET /api/pools/:poolId/members` - Get pool members

---

## 🧮 Business Logic

### Compliance Balance Formula
```
CB = (Target Intensity - Actual Intensity) × Energy in Scope

Where:
- Target Intensity = 89.3368 gCO₂e/MJ (2% below baseline 91.16)
- Actual Intensity = Route's GHG intensity
- Energy in Scope = Fuel Consumption (t) × 41,000 MJ/t
```

### Comparison Percentage Difference
```
% Diff = ((Comparison Intensity / Baseline Intensity) - 1) × 100
```

### Pool Validation Rules
1. Sum of all member CB must be ≥ 0
2. Deficit ships cannot exit worse than they entered
3. Surplus ships cannot exit with negative CB
4. Greedy allocation: Sort by CB descending, transfer surplus to deficits

---

## 📸 Screenshots

### Routes Tab
![Routes Tab](docs/screenshots/routes.png)
*View and filter routes, set baseline*

### Compare Tab
![Compare Tab](docs/screenshots/compare.png)
*Compare routes with baseline, visualize with charts*

### Banking Tab
![Banking Tab](docs/screenshots/banking.png)
*Manage compliance balance banking operations*

### Pooling Tab
![Pooling Tab](docs/screenshots/pooling.png)
*Create and manage compliance pools*

---

## 🧪 Sample API Requests

### Get Routes with Filters
```bash
curl "http://localhost:3001/api/routes?vesselType=Container&year=2024"
```

### Set Baseline
```bash
curl -X POST http://localhost:3001/api/routes/1/baseline
```

### Get Compliance Balance
```bash
curl "http://localhost:3001/api/compliance/cb?shipId=R001&year=2025"
```

### Bank Surplus
```bash
curl -X POST http://localhost:3001/api/banking/bank \
  -H "Content-Type: application/json" \
  -d '{"shipId":"R001","year":2025,"amount":1000}'
```

### Create Pool
```bash
curl -X POST http://localhost:3001/api/pools \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2025,
    "members": [
      {"shipId":"R001","cbBefore":1000},
      {"shipId":"R002","cbBefore":-500}
    ]
  }'
```

---

## 📚 Database Schema

### Routes Table
```sql
CREATE TABLE routes (
  id SERIAL PRIMARY KEY,
  route_id VARCHAR(50) UNIQUE NOT NULL,
  vessel_type VARCHAR(50) NOT NULL,
  fuel_type VARCHAR(50) NOT NULL,
  year INTEGER NOT NULL,
  ghg_intensity DECIMAL(10, 4) NOT NULL,
  fuel_consumption DECIMAL(10, 2) NOT NULL,
  distance DECIMAL(10, 2) NOT NULL,
  total_emissions DECIMAL(10, 2) NOT NULL,
  is_baseline BOOLEAN DEFAULT FALSE
);
```

### Ship Compliance Table
```sql
CREATE TABLE ship_compliance (
  id SERIAL PRIMARY KEY,
  ship_id VARCHAR(50) NOT NULL,
  year INTEGER NOT NULL,
  cb_gco2eq DECIMAL(15, 2) NOT NULL,
  target_intensity DECIMAL(10, 4) NOT NULL,
  actual_intensity DECIMAL(10, 4) NOT NULL,
  energy_in_scope DECIMAL(15, 2) NOT NULL,
  UNIQUE(ship_id, year)
);
```

### Bank Entries Table
```sql
CREATE TABLE bank_entries (
  id SERIAL PRIMARY KEY,
  ship_id VARCHAR(50) NOT NULL,
  year INTEGER NOT NULL,
  amount_gco2eq DECIMAL(15, 2) NOT NULL,
  is_applied BOOLEAN DEFAULT FALSE,
  banked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Pools & Pool Members Tables
```sql
CREATE TABLE pools (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pool_members (
  id SERIAL PRIMARY KEY,
  pool_id INTEGER REFERENCES pools(id),
  ship_id VARCHAR(50) NOT NULL,
  cb_before DECIMAL(15, 2) NOT NULL,
  cb_after DECIMAL(15, 2) NOT NULL
);
```

---

## 🔧 Development

### Code Quality
```bash
# Backend
cd backend
npm run lint        # Run ESLint
npm run format      # Run Prettier

# Frontend
cd frontend
npm run lint        # Run ESLint
npm run format      # Run Prettier
```

### Build for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

---

## 📖 References

- **FuelEU Maritime Regulation (EU) 2023/1805**
  - Annex IV: GHG intensity calculation methodology
  - Article 20: Banking provisions (pp. 104-105)
  - Article 21: Pooling provisions (pp. 106-107)

- **Target Intensity:** 89.3368 gCO₂e/MJ (2% reduction from 91.16 baseline)
- **Energy Conversion Factor:** 41,000 MJ/t

---

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- FuelEU Maritime Regulation documentation
- Hexagonal Architecture pattern by Alistair Cockburn
- React and TypeScript communities

---

## 📧 Contact

For questions or support, please open an issue on GitHub.
