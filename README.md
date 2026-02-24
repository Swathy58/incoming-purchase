# Enterprise PO Manager

Fully functional full-stack web application for managing customers and purchase orders.

## Tech Stack (current)

- **Frontend:** React + Tailwind CSS (CRA)
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL)

## Project Structure

```
po-management/
├── backend/                # Node/Express API (JWT auth + Supabase client)
├── frontend/               # React UI (login + dashboard + customers + orders)
├── supabase/               # PostgreSQL schema for Supabase
├── postman/                # Postman collection(s)
└── po-management/          # Legacy Spring Boot backend (kept for reference)
```

## Supabase Setup

1. Create a Supabase project.
2. In Supabase **SQL Editor**, run:
   - `supabase/schema.sql`
3. In Supabase **Project Settings → API**, copy:
   - Project URL → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`

## Backend (Node/Express) Setup

```bash
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `JWT_SECRET`.

Create the first admin user (for login):

```bash
npm run seed:admin
```

Run the API:

```bash
npm run dev
```

Backend runs at `http://localhost:4000`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`.

## API Documentation (current Node/Express)

### Base URL
`http://localhost:4000/api` (proxied from the React app)

### Auth
- `POST /api/login`

### Customers
- `GET /api/customers`
- `POST /api/customers`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`

### Orders
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/:id`
- `DELETE /api/orders/:id`

### Dashboard
- `GET /api/dashboard/stats` → `{ total, pending, completed, cancelled }`

### Part Master (Data Migration)
- `GET /api/parts`
- `POST /api/migration/parts/excel` (multipart form-data `file`)

**Rule:** Part Master must be migrated before creating orders (enforced in backend and UI).

## Legacy Spring Boot Backend

The old Spring Boot backend is still present under `po-management/` but is not used by the current React UI (proxy is now `http://localhost:4000`).

## Testing

```bash
cd po-management
./mvnw test
```

## Postman Collection

Import `postman/PO-Management-API.postman_collection.json` for API testing.
