# FuelEU Maritime Frontend

React dashboard for FuelEU Maritime compliance management.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Architecture

Hexagonal architecture with:
- **Core:** Domain models, ports (service interfaces)
- **Adapters:** React components (UI), API services (infrastructure)

## Features

- **Routes Tab:** View and manage routes with filtering
- **Compare Tab:** Compare routes against baseline with charts
- **Banking Tab:** Manage compliance balance banking operations
- **Pooling Tab:** Create and manage compliance pools

## Tech Stack

- React 18
- TypeScript
- TailwindCSS
- React Router
- Recharts
- Axios
- Vite

## Development

The app uses Vite's proxy to forward `/api` requests to the backend at `http://localhost:3001`.

Make sure the backend is running before starting the frontend.
