# FuelEU Maritime Backend

Backend API for FuelEU Maritime compliance management.

## Quick Start

```bash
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

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data

## Architecture

Hexagonal architecture with:
- **Core:** Domain models, use cases, ports
- **Adapters:** HTTP controllers, PostgreSQL repositories
- **Infrastructure:** Database, server setup

## API Documentation

See main README.md for complete API documentation.

## Testing

```bash
npm test              # Run all tests
npm run test:watch   # Watch mode
```

## Environment Variables

```
PORT=3001
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fueleu_maritime
DB_USER=postgres
DB_PASSWORD=postgres
```
