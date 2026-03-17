Durable Functions Workflow Demo
================================

This repo is a local, Dockerised demo of an order workflow built with **Azure Durable Functions**, an **Express** backend, and a **React** dashboard.

## Layout

- `functions/` – Azure Functions + Durable Functions app (orchestrator, activities, HTTP endpoints)
- `backend/` – Express API that acts as the single gateway for the frontend and proxies to the Functions app
- `frontend/` – React + Vite + TypeScript dashboard UI
- `infra/` – `docker-compose.yml` and infra-related config
- `docs/` – additional documentation (e.g. Durable vs Temporal comparison)

## High-level flow

1. The React dashboard calls the Express backend.
2. The Express backend calls the Durable Functions HTTP management API to:
   - start new workflow instances
   - raise external events
   - query orchestration state
3. The Durable orchestrator coordinates a multi-step order workflow using activity functions, with all I/O contained in activities.

## Getting started (local, without Docker)

> These steps assume you have Node.js 18+ and the Azure Functions Core Tools installed.

1. Install dependencies:
   - `cd functions && npm install`
   - `cd backend && npm install`
   - `cd frontend && npm install`
2. Start Azurite (either via Docker or local Azurite install).
3. In `functions/`, start the Functions host:
   - `npm start` (or `func start` once the Functions app is scaffolded)
4. In `backend/`, start the Express API:
   - `npm run dev`
5. In `frontend/`, start the React dev server:
   - `npm run dev`

Detailed commands and configuration will be added as the implementation is fleshed out.

## Dockerised local environment

The `infra/docker-compose.yml` file will define four services:

- `azurite` – local emulation of Azure Storage (blobs, queues, tables)
- `functions` – Durable Functions app
- `backend` – Express API
- `frontend` – React dashboard

Once everything is wired up, you will be able to run:

```bash
cd infra
docker compose up --build
```

and then access:

- Backend API (Swagger UI): `http://localhost:4000`
- Frontend dashboard: `http://localhost:3000`

## Status

This repository is being rebuilt according to a design plan that includes:

- An order workflow orchestrator with external events
- Activity functions with retry and a simulated failure toggle
- A status/telemetry API
- A React dashboard for controlling and observing the workflow

Implementation will be filled in step by step.

