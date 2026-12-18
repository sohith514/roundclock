# RoundClock

**RoundClock – Smart Recruitment Assessment Tracker** helps candidates keep
recruitment assessments, submission deadlines, and application progress in one
place.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

## Problem

Recruitment processes can involve several take-home assessments, each with a
different deadline, role, and status. Tracking them across emails, calendars,
and notes makes it easy to miss a deadline or lose sight of work in progress.

## Proposed solution

RoundClock provides a dashboard backed by a MongoDB database. Candidates can
record assessments, see deadlines and urgency at a glance, update progress, and
find items using search, filters, and sorting.

## Features

- Dashboard statistics loaded from the API, including status counts, overdue
  and due-soon assessments, and submission percentage.
- Create, view, edit, submit, and delete assessment records.
- Deadline calculated from the received date and duration; remaining time and
  urgency update as time passes.
- Search by company or role; filter by status, urgency, and local deadline date.
- Sort by nearest deadline, recently received, or company name.
- Calendar with deadline indicators, responsive table/card layouts, and
  pagination in the client.
- Light and dark themes with a saved browser preference.
- Local date/time form inputs converted to UTC before API requests.
- Express validation for assessment fields, timezone-aware received dates,
  repeated urgency filters, and MongoDB IDs.

## Application screenshots

### Light Mode

![RoundClock dashboard in Light Mode](docs/screenshots/dashboard-light.png)

### Dark Mode

![RoundClock dashboard in Dark Mode](docs/screenshots/dashboard-dark.png)

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4 |
| Routing and UI | React Router DOM 7, Lucide React, React Hot Toast |
| HTTP client | Axios |
| Backend | Node.js, Express 5, Express Validator |
| Database | MongoDB Atlas, Mongoose |
| Tests | Node.js built-in test runner (`node:test`) |

## Architecture

```mermaid
flowchart LR
    U[Candidate] --> UI[React dashboard]
    UI -->|Axios / JSON| API[Express API]
    API --> V[Request validation]
    V --> C[Controllers]
    C --> M[Mongoose model]
    M --> DB[(MongoDB Atlas)]
    DB --> M
    M --> C
    C -->|JSON response| UI
```

The client uses `VITE_API_URL` for the API base URL and falls back to
`http://localhost:5000/api`. The server exposes assessment routes under
`/api/assessments` and a database-aware health endpoint at `/api/health`.
Assessment `dueAt` and urgency are derived when records are returned; neither
is stored as an independent database field.

## Project structure

```text
RoundClock/
├── client/
│   ├── src/
│   │   ├── components/     # Dashboard, calendar, filters, lists, and dialogs
│   │   ├── hooks/          # Dashboard data and theme state
│   │   ├── pages/          # Dashboard page
│   │   ├── services/       # Axios API service
│   │   ├── utils/          # Date, filtering, and API error helpers and tests
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/             # Environment and MongoDB connection
│   ├── controllers/
│   ├── middleware/         # Validation and error handling
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/              # Deadline, urgency, filters, and statistics
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── package.json            # Root development/build/start scripts
└── README.md
```

## Database schema

The `Assessment` Mongoose model stores the received timestamp and duration.
`dueAt` is a virtual value calculated from those fields.

| Field | Type | Constraints / behavior |
| --- | --- | --- |
| `company` | String | Required, trimmed, maximum 100 characters |
| `role` | String | Required, trimmed, maximum 100 characters |
| `receivedAt` | Date | Required; API accepts a valid ISO 8601 date-time with `Z` or an explicit UTC offset |
| `durationHours` | Number | Required whole number from 1 to 720 |
| `status` | String | `Pending`, `In Progress`, or `Submitted`; defaults to `Pending` |
| `notes` | String | Optional, trimmed, maximum 1,000 characters |
| `dueAt` | Virtual Date | `receivedAt + durationHours`; serialized in API responses |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

## REST API

The development API base URL is `http://localhost:5000/api`. Successful
assessment responses use a `{ "status": "success", "data": ... }` envelope.
List responses also include `results`; a list is returned at
`data.assessments`, a single record at `data.assessment`, and statistics at
`data.stats`.

| Method | Endpoint | Purpose | Success response |
| --- | --- | --- | --- |
| `GET` | `/health` | Check API and MongoDB connectivity | `200` when connected; `503` otherwise |
| `GET` | `/assessments` | List assessments, ordered by nearest deadline | `200`, assessments and result count |
| `POST` | `/assessments` | Create an assessment | `201`, created assessment |
| `GET` | `/assessments/stats` | Read dashboard statistics | `200`, stats object |
| `GET` | `/assessments/:id` | Read one assessment | `200`, assessment |
| `PATCH` | `/assessments/:id` | Partially update an assessment | `200`, updated assessment |
| `DELETE` | `/assessments/:id` | Delete an assessment | `204`, no response body |

### Assessment fields and validation

Creation requires `company`, `role`, `receivedAt`, and `durationHours`.
`status` and `notes` are optional. A provided `receivedAt` on either `POST` or
`PATCH` must be a complete, valid ISO 8601 date-time with `Z` or a numeric UTC
offset, such as `2026-12-17T12:00:00Z` or
`2026-12-17T17:30:00+05:30`. Incomplete dates and timestamps without a timezone
are rejected with `400 Bad Request`.

Validation errors return `status: "error"`, a message, and field-level errors.
Missing assessment IDs return `404`; successful deletion returns `204` with no
JSON body.

### List query parameters

| Parameter | Behavior |
| --- | --- |
| `search` | Case-insensitive match against company or role |
| `company` | Case-insensitive company filter |
| `role` | Role filter; may be repeated to match any listed role |
| `status` | One status: `Pending`, `In Progress`, or `Submitted` |
| `urgency` | Urgency filter; may be repeated to match any requested urgency |

For example,
`GET /assessments?urgency=Due%20Soon&urgency=Overdue` matches assessments in
either urgency group. Repeated urgency values do not duplicate results.
Accepted urgencies are `Upcoming`, `Due Soon`, `Overdue`, and `Submitted`;
invalid values are rejected. The backend combines distinct filters, and the
client additionally supports local deadline-date filtering, sorting, and
pagination.

The stats response contains `totalAssessments`, `pendingAssessments`,
`inProgressAssessments`, `submittedAssessments`, `overdueAssessments`,
`dueSoonAssessments`, and `submissionPercentage`.

## Prerequisites

- Node.js 22.18.0 and npm.
- A MongoDB Atlas database and database user with read/write access. Allow the
  development machine's IP address in the Atlas network access settings.

## Installation and setup

Run these commands from the repository root in PowerShell:

```powershell
npm install
npm install --prefix client
npm install --prefix server
if (!(Test-Path server\.env)) { Copy-Item server\.env.example server\.env }
if (!(Test-Path client\.env)) { Copy-Item client\.env.example client\.env }
```

Configure the local `server\.env` file with your MongoDB Atlas values. The
database name in `MONGODB_URI` should be `roundclock`; supply the Atlas username
and raw password separately in `MONGODB_USER` and `MONGODB_PASSWORD`. Do not put
credentials in the URI, frontend variables, or version control. The committed
`.env.example` files contain placeholders only.

The safe configuration shape is:

```dotenv
# server/.env
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
MONGODB_URI=mongodb+srv://YOUR_CLUSTER.mongodb.net/roundclock
MONGODB_USER=YOUR_ATLAS_USERNAME
MONGODB_PASSWORD=YOUR_ATLAS_PASSWORD
```

The client can use the development default, or set this in `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Run the application

Start the client and API together from the repository root:

```powershell
npm run dev
```

The Vite client is available at `http://localhost:5173`; the API listens at
`http://localhost:5000`. To start them separately, use `npm run dev:client` or
`npm run dev:server`. The health endpoint is
`http://localhost:5000/api/health`.

Create a production client build with `npm run build`. Run the API without
nodemon using `npm start`.

## Testing and validation

Both projects use Node.js's built-in test runner. Run the suites and frontend
checks from the repository root:

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run lint
npm run build
```

Backend tests cover the Mongoose assessment model, request validation, CRUD
response codes, filtering, deadline urgency, statistics, and the disconnected
health response. API tests mock model operations and run without changing Atlas
data or requiring database credentials. Frontend utility tests cover deadline
calculation, countdown formatting, local/UTC conversion, urgency boundaries,
search, filters, and sorting.

## Deadline and urgency logic

- `dueAt` is computed as `receivedAt + durationHours`.
- A submitted assessment has urgency `Submitted`, regardless of its deadline.
- A non-submitted assessment is `Overdue` when its deadline has passed.
- Otherwise, it is `Due Soon` when 24 hours or less remain.
- Deadlines more than 24 hours away are `Upcoming`.

The API computes urgency when it serializes a record. The dashboard also updates
countdowns and refreshes its local urgency/statistics calculations as time
passes, without requiring a page reload.

## AI-assisted development experience

### Code0 VS Code Extension

The following Code0 contributions are recorded in the project's development
notes and review history:

#### Project architecture analysis

- **Problem:** The project needed database connectivity while preserving its
  existing JavaScript modules and Express controller structure.
- **Code0 assistance:** Reviewed the project structure, identified the missing
  database connection, and proposed retaining the existing module/controller
  organization.
- **Independent verification:** The proposed structure was checked against the
  server entry point, routes, and existing project configuration.
- **Outcome:** The project retained its JavaScript/Express structure as the
  MongoDB integration was added.

#### MongoDB integration and schema planning

- **Problem:** Assessments needed persistent storage and a consistent model for
  deadlines and status.
- **Code0 assistance:** Proposed a MongoDB connection plan and Mongoose
  assessment model. Code0's write step was blocked; it did not author the
  integration.
- **Independent verification:** A separate Node.js ping was recorded as
  confirming Atlas connectivity. The committed model and tests define and
  validate the actual schema and derived deadline.
- **Outcome:** MongoDB connection configuration, the assessment model, and
  automated tests were implemented in the application. ChatGPT helped adapt
  the proposal, correct the `CLIENT_URL` import, and add tests.

#### Timezone validation and urgency-filter analysis

- **Problem:** The architecture and validation review identified that
  `receivedAt` needed explicit timezone validation and repeated urgency
  parameters needed predictable matching behavior.
- **Code0 assistance:** Identified these issues during review; Code0 is credited
  for the findings, not for the code changes.
- **Independent verification:** Backend regression tests cover accepted
  timezone-aware dates, rejected incomplete/timezone-less dates on `POST` and
  `PATCH`, repeated urgency values, and invalid urgency values.
- **Outcome:** Copilot-assisted changes enforce the date validation and make
  repeated urgency filters return each matching assessment once.

No separate Code0 final application-wide code review is documented in the
available project history, so one is not claimed here. The later frontend
theme and dashboard checks were part of Copilot-assisted implementation and
verification. ChatGPT and Copilot contributions are distinct from Code0's
review and planning work.

## Known limitations

- The application has no authentication or multi-user access controls.
- The list endpoint returns the matching collection without server-side
  pagination; filtering, sorting, and pagination in the dashboard operate on
  the client-side collection.
- No production deployment or application screenshots are currently included
  in the repository.
- MongoDB Atlas must be configured for the API to start successfully.

## Future enhancements

- Add authentication and user-scoped assessment data.
- Add server-side pagination and filtering for larger collections.
- Add optional calendar reminders and exportable assessment schedules.
- Capture and publish application screenshots.
- Add end-to-end browser tests and deployment automation.

## Author

**Nimmala Sohith Naidu**

- GitHub: [@sohith514](https://github.com/sohith514)
- Repository: [sohith514/roundclock](https://github.com/sohith514/roundclock)
