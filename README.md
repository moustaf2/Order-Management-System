# Order Management System

| Folder      | What it is                          |
| ----------- | ----------------------------------- |
| `frontend/` | Customer interface (React, Vite)    |
| `admin/`    | Admin interface (React, Vite)       |
| `backend/`  | API (Node.js, Express)              |
| `database/` | PostgreSQL tables and the products  |

The user interface is a store for laptops and phones. Customers create an
account, love products, fill a cart and place orders. There is no payment or
delivery address yet. The admin interface has a login, then shows every order,
grouped by customer, and which pages are working.

The backend creates the tables by itself. To change the products or their
prices, edit `database/products.sql` and restart the backend.

## Run it with Docker Compose

Everything runs in containers, so it works the same on every computer. You only
need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

1. Copy `.env.example` to `.env` and choose a database password and an admin
   password in it. Git ignores this file; never commit it.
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
   password and a new admin password in it. Git ignores this file; never commit it.
3. Create the empty database (once): `npm run db:create`
4. Start the backend and both interfaces together: `npm run dev`
5. Open the user interface at http://localhost:5173 and the admin interface at
   http://localhost:5174. After the admin login, every row under "Which pages
   are working" should say **Working**.

Log in to the admin interface with the user `admin` and your `ADMIN_PASSWORD`.

If a row says **Not working**, the text under it says what to fix. Restart
`npm run dev` after changing `backend/.env`.

## Put it live for free (Render and Neon)

[Render](https://render.com/docs/free) runs the backend, which also serves both
interfaces on one address: the user interface at `/` and the admin interface at
`/admin/`. [Neon](https://neon.com/pricing) holds the PostgreSQL database.
`render.yaml` describes the setup, and every push to `main` updates the site.

For that, Render's GitHub app needs access to this repository
([settings](https://github.com/apps/render/installations/new)). If a push doesn't
start a deploy, check that first.

Render asks for two values. Type them there and never commit them:

- `DATABASE_URL`: the connection string from Neon.
- `ADMIN_PASSWORD`: a new long password. The admin login asks for the user
  `admin` and this password. Changing it logs everyone out.

The free site sleeps after 15 minutes without visitors, and the next visit then
takes about a minute. Before real customers use it, move to a paid plan.
