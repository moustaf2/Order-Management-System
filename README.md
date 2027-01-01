# Order Management System

| Folder      | What it is                          |
| ----------- | ----------------------------------- |
| `frontend/` | Customer interface (React, Vite)    |
| `admin/`    | Admin interface (React, Vite)       |
| `backend/`  | API (Node.js, Express)              |
| `database/` | PostgreSQL files, still empty       |

There are no business features yet. Both interfaces only show whether they can
reach the backend and the database.

## Run it with Docker Compose

Everything runs in containers, so it works the same on every computer. You only
need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

1. Copy `.env.example` to `.env` and choose a database password in it. Git
   ignores this file; never commit it.
2. Start everything: `docker compose up --build --watch`
3. Open the user interface at http://localhost:5173 and the admin interface at
   http://localhost:5174.

With `--watch`, your code changes reach the running containers right away.

- Stop: press Ctrl+C, then `docker compose down`. The data is kept.
- Delete the database and its data: `docker compose down --volumes`
- Connect a database tool: host `localhost`, port `5433`, user `postgres`,
  database `order_management`.
- The password is set when the database is first created. Changing `.env` later
  doesn't change it.
- The data lives on each computer. Git moves the code, not the data.
- Stop `npm run dev` first, because both ways use the same ports.

## Run it without Docker

You need Node.js 20.19+ or 22.12+ and a running PostgreSQL server.

1. Install the packages: `npm install`
2. Copy `backend/.env.example` to `backend/.env` and write your PostgreSQL
   password in it. Git ignores this file; never commit it.
3. Create the empty database (once): `npm run db:create`
4. Start the backend and both interfaces together: `npm run dev`
5. Open the user interface at http://localhost:5173 and the admin interface at
   http://localhost:5174. Every row should say **Connected**.

The admin interface has no login yet.

If a row says **Not connected**, the text under it says what to fix. Restart
`npm run dev` after changing `backend/.env`.
