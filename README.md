# ProgressLab

ProgressLab is a pet project for tracking fitness activity through a Telegram Mini App. The application helps record workouts, view activity history, and track progress in a mobile-first interface adapted to Telegram WebApp.

## What the app does

- starts and finishes workouts
- adds exercises and sets
- shows workout history in a calendar
- displays progress and analytics
- works with Telegram user data and theme settings

## Tech stack

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Supabase
- Zustand

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env`

Copy `.env.example` to `.env` and fill in the variables:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### 3. Start the development server

```bash
npm run dev
```

By default, the app will be available at `http://localhost:5173`.

## Build

To create a production build:

```bash
npm run build
```

The compiled files will be placed in the `dist/` folder.

## Project structure

```text
src/
  app/        application bootstrap, providers, routing
  pages/      pages and screens
  widgets/    large interface blocks
  features/   user actions and scenarios
  entities/   domain models
  shared/     shared ui, hooks, config, api
```

## Telegram Mini App

The project is designed as a Telegram Mini App and uses Telegram WebApp APIs for:

- receiving user data
- adapting to Telegram theme
- haptic feedback
- embedding inside Telegram

Outside Telegram, the project can still be run locally in the browser for development.

## Scripts

```bash
npm run dev
npm run build
```

## Status

The project is being developed as a personal pet project and can continue to grow in functionality, analytics, and integrations.
