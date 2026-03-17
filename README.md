# Skynet EPR – Electronic Progress & Performance Record

## Project Overview

Skynet EPR is a lightweight training performance tracker for AIRMAN Academy. It lets admins and instructors browse trainees, create and review Electronic Progress & Performance Records (EPRs), and view simple performance trends.

## Features

- **People Directory**: Filter students/instructors and search by name/email.
- **Performance record tracking**: View a person’s EPR history in chronological order.
- **EPR creation and editing**: Create new EPRs and update ratings/remarks/status.
- **Rating analytics**: Summary endpoint returns averages and a recent trend snapshot.
- **AI remark suggestion (rule-based)**: Generates short, rating-aware suggested remarks.

## Tech Stack

### Backend

- Node.js
- TypeScript
- PostgreSQL
- Drizzle ORM
- REST APIs (Next.js Route Handlers)

### Frontend

- Next.js (App Router) + TypeScript
- Tailwind CSS

## Database Schema

Tables:

- `users`: People in the system (students, instructors, admins)
- `courses`: Training courses
- `enrollments`: Student → course assignments
- `epr_records`: Performance records authored by an evaluator for a person

Notes:

- Foreign keys are enforced for enrollments and EPR records.
- `epr_records` includes DB-level constraints:
   - ratings restricted to 1–5
   - `period_end >= period_start`
- Indexes exist on `epr_records` for common access patterns.

## API Endpoints

### People

- `GET /api/people`
   - Query params:
      - `role` (student | instructor | admin)
      - `search` (name/email substring)
   - Returns list of people.
   - Adds role-specific fields:
      - students: `courseName`, `status`
      - instructors: `totalEprsWritten`

### EPRs

- `GET /api/epr?personId=...`
   - Returns EPRs for a person ordered by `period_start` desc.

- `GET /api/epr/:id`
   - Returns a single EPR record.

- `POST /api/epr`
   - Creates a new EPR record.
   - Validates:
      - ratings are 1–5
      - `periodEnd >= periodStart`
      - `personId` exists
      - `evaluatorId` exists

- `PATCH /api/epr/:id`
   - Updates ratings, remarks, and status.

### Optional (Level 2)

- `GET /api/epr/summary/:personId`
   - Returns average ratings, EPR count, and last three periods.

- `POST /api/epr/assist`
   - Input: `overallRating`, `technicalSkillsRating`, `nonTechnicalSkillsRating`
   - Output: `suggestedRemarks` (short and to the point)

## Setup Instructions

1. Install dependencies

```bash
npm install
```

2. Create PostgreSQL database

- Create a database named: `skynet_epr`

3. Configure environment variables

- Copy `.env.example` → `.env.local`
- Set:

```bash
DATABASE_URL=postgres://user:password@localhost:PORT/skynet_epr
```

4. Run database setup

```bash
npm run db:push
```

5. Seed database

```bash
npm run db:seed
```

6. Start development server

```bash
npm run dev
```

## Example Seed Data

The seed script inserts:

- 1 admin
- 2 instructors
- 6 students
- 2 courses
- enrollments linking students to courses
- multiple sample EPR records for students and instructors

## How AI Was Used

AI tools were used to assist with boilerplate scaffolding, query drafting, and documentation. All generated code was reviewed, modified, and integrated manually.

## Future Improvements

- Real authentication and sessions
- Stronger role-based permissions
- More analytics visuals and cohort trends
- Production deployment (CI/CD and migration workflow)
   ```

4. **Seed the Database**:
   Populate the database with sample data (students, instructors, courses, enrollments, and EPRs):
   ```bash
   npm run db:seed
   ```

5. **Start the Development Server**:
   ```bash
   npm run dev
   ```

## AI Usage

AI tools were used extensively throughout this project to:
- Scaffold the initial Next.js App Router structure and Tailwind CSS configuration.
- Generate the Drizzle ORM schema and seed script.
- Draft the REST API routes and handle database queries.
- Build the React components (PeopleDirectory, PersonDetails, EprDetailModal, NewEprModal, PerformanceSnapshot) and style them with Tailwind CSS.
- Implement the mock authentication and role-based access control logic.
