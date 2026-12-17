# RoundClock

RoundClock is a recruitment assessment tracker that will help students organize
assessment progress and keep track of submission deadlines.

## Technology

- React, Vite, and Tailwind CSS for the client
- Node.js and Express for the API
- MongoDB with Mongoose (database connection is not configured in Phase 1)

## Requirements

- Node.js 20.19+ (or 22.12+) and npm

## Setup

Install dependencies in the root, client, and server folders:

```powershell
npm install
npm install --prefix client
npm install --prefix server
```

Copy the safe environment examples if you need to customize local settings:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

## Run the applications

Run the frontend and backend together from the project root:

```powershell
npm run dev
```

The Vite client runs at `http://localhost:5173`, and the API runs at
`http://localhost:5000`. To run either application separately, use
`npm run dev:client` or `npm run dev:server`.

The API health check is available at `http://localhost:5000/api/health`.

Create a production client build with `npm run build`. Start the API without
nodemon using `npm start`.

## Phase 1 scope

This phase sets up the application structure, development tooling, and health
endpoint only. It does not connect to MongoDB or implement authentication or
the recruitment dashboard.