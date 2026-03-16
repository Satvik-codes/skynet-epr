# Skynet EPR – Electronic Progress & Performance Record

## Project Overview

Skynet EPR is a lightweight training performance tracking app. It provides a directory of students and instructors and lets evaluators create, view, and update Electronic Progress & Performance Records (EPRs).

The project is built as a single Next.js application using App Router API routes for the backend and a simple React/Tailwind UI for the frontend.

## Features

- People Directory (role filter + search)
- Performance record tracking (EPR timeline per person)
- EPR creation and editing (create new EPRs, update ratings/remarks/status)
- Rating analytics (summary endpoint with averages + recent trend)
- Optional AI remark suggestion (rule-based)

## Tech Stack

### Backend

- Node.js
- TypeScript
- PostgreSQL
- Drizzle ORM
- REST APIs (Next.js App Router API routes)

### Frontend

- Next.js (TypeScript)
- React
- Tailwind CSS

## Database Schema

The PostgreSQL schema is implemented with Drizzle (`drizzle-orm/pg-core`).

- **users**: people in the system (students, instructors, admins)
- **courses**: training courses
- **enrollments**: student-to-course membership
- **epr_records**: evaluation records over time

### Constraints and Indexes

- Ratings are constrained to **1–5** at the database level.
- `period_end >= period_start` is enforced at the database level.
- Indexes:
   - `idx_epr_person` on `epr_records.person_id`
   - `idx_epr_evaluator` on `epr_records.evaluator_id`
   - `idx_epr_period` on `(period_start, period_end)`

## API Endpoints

### People Directory

- `GET /api/people`
   - Query params:
      - `role` (optional): `student | instructor | admin`
      - `search` (optional): matches name/email
   - Returns basic user details.
      - Students include `courseName` and enrollment `status` (if present)
      - Instructors include `totalEprsWritten`

### EPR Records

- `GET /api/epr?personId=...`
   - Returns EPR records for a person ordered by `period_start DESC`.

- `GET /api/epr/:id`
   - Returns full details for a single EPR record.

- `POST /api/epr`
   - Creates a new EPR.
   - Validates:
      - ratings are 1–5
      - `periodEnd >= periodStart`
      - `personId` exists
      - `evaluatorId` exists

- `PATCH /api/epr/:id`
   - Updates ratings, remarks, status.

### Optional Level 2

- `GET /api/epr/summary/:personId`
   - Returns averages, EPR count, and recent periods.

- `POST /api/epr/assist`
   - Generates rule-based suggested remarks from ratings.

## Setup Instructions

1) Install dependencies

```bash
npm install
```

2) Create PostgreSQL database

Create a database named `skynet_epr`.

3) Configure environment variables

Copy `.env.example` to `.env.local` and set:

```bash
DATABASE_URL=postgres://user:password@localhost:PORT/skynet_epr
```

4) Apply schema

```bash
npm run db:push
```

5) Seed data

```bash
npm run db:seed
```

If the People Directory appears empty, ensure the seed script has been run:

```bash
npm run db:seed
```

6) Run the app

```bash
npm run dev
```

## Example Seed Data

The seed script inserts:

- 1 admin
- instructors
- students
- courses
- enrollments linking students to courses
- sample EPR records

## How AI Was Used

AI tools were used to assist with boilerplate scaffolding, query drafting, and documentation. All generated code was reviewed, modified, and integrated manually.

## Future Improvements

- real authentication and account management
- stricter role-based authorization rules
- richer analytics (trends by course/evaluator)
- production deployment workflow (migrations, CI, observability)
