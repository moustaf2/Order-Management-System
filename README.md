# Order Management System

| Folder      | What it is                          |
| ----------- | ----------------------------------- |
| `frontend/` | Customer interface (React, Vite)    |
| `admin/`    | Admin interface (React), still empty |
| `backend/`  | API (Node.js, Express)              |
| `database/` | PostgreSQL files, still empty       |

There are no business features yet. The page only shows whether the frontend,
backend and database can reach each other.

## Run it locally

You need Node.js 20.19+ or 22.12+ and a running PostgreSQL server.

1. Install the packages: `npm install`
2. Copy `backend/.env.example` to `backend/.env` and write your PostgreSQL
   password in it. Git ignores this file; never commit it.
3. Create the empty database (once): `npm run db:create`
4. Start the backend and the frontend together: `npm run dev`
5. Open http://localhost:5173. All three rows should say **Connected**.

If a row says **Not connected**, the text under it says what to fix. Restart
`npm run dev` after changing `backend/.env`.
