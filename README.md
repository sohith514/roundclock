# RoundClock

RoundClock is a recruitment assessment tracker that will help students organize
assessment progress and keep track of submission deadlines.

## Technology

- React, Vite, and Tailwind CSS for the client
- Node.js and Express for the API
- MongoDB Atlas with Mongoose

## Requirements

- Node.js 22.18.0 and npm
- A MongoDB Atlas database user with read and write access to `roundclock`. Allow your current IP address in Atlas.

## Setup

Install dependencies in the root, client, and server folders:

```powershell
npm install
npm install --prefix client
npm install --prefix server
```

Create the server configuration once. Keep any existing local settings.

```powershell
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

Edit `server/.env` locally. Set `MONGODB_URI` to the Atlas cluster URL with
`/roundclock` as the database. Put the database username and original password
in `MONGODB_USER` and `MONGODB_PASSWORD` separately. Quote passwords that contain
a # character. Keep those credentials out of Git and the React client.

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

## Backend checks

Run `npm --prefix server test` from the repository root. The tests cover field
validation, UTC deadline calculations, JSON output and the disconnected health
endpoint. They run offline without a database account.

The server waits for the database connection before listening. After startup,
`GET /api/health` returns HTTP 200 when the database answers a ping and HTTP 503
if it becomes unavailable.

## Current scope

The assessment model stores the received time and duration. Its `dueAt` field
is calculated when a record is read, so changing the duration updates the deadline.
The dashboard and assessment API routes are still in development.

## Development notes

- Code0 reviewed the project structure and identified the missing database connection.
  The project keeps its existing JavaScript modules and controller structure.
- Code0 proposed a connection plan and a Mongoose model. Its write step was blocked.
  A separate Node.js ping confirmed that the Atlas login worked with the credentials
  supplied separately. ChatGPT helped adapt the proposal, fix the missing
  `CLIENT_URL` import and add automated tests.
