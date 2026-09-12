# FreshCart API

FastAPI and PostgreSQL backend for products, stock, orders, billing, and customer purchase history.

## Run with Docker

From the repository root:

```powershell
docker compose up --build
```

The database is available at `localhost:5432` with database `grocery`, user
`grocery`, and password `grocery`. The API container creates the tables and
seeds the 15 starter products automatically.

API docs: http://localhost:8000/docs
Health check: http://localhost:8000/health

## Run locally

### Option A: local PostgreSQL service

Install PostgreSQL, then create the database and user from `psql` or pgAdmin:

```sql
CREATE USER grocery WITH PASSWORD 'grocery';
CREATE DATABASE grocery OWNER grocery;
```

From PowerShell, run the schema and seed commands:

```powershell
cd D:\Programming\UI\Practice\Grocery-app\backend
psql -U grocery -d grocery -f schema.sql

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:DATABASE_URL = "postgresql+psycopg://grocery:grocery@localhost:5432/grocery"
python seed.py
uvicorn app.main:app --reload --port 8000
```

If `psql` is not on PATH, run it using the PostgreSQL installation path,
usually `C:\Program Files\PostgreSQL\16\bin\psql.exe`.

### Option B: Docker PostgreSQL

If you do not want to install PostgreSQL locally, start only the database:

```powershell
docker compose up db -d
```

Then run the same Python setup above. Use this connection string:

```powershell
$env:DATABASE_URL = "postgresql+psycopg://grocery:grocery@localhost:5432/grocery"
```

### Start the API

After the database is running and seeded:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs for Swagger API testing.

### Useful database commands

```powershell
psql -U grocery -d grocery
```

```sql
\dt
SELECT id, name, price, stock FROM products ORDER BY id;
SELECT order_number, customer_email, total, status FROM orders ORDER BY created_at DESC;
```

## API surface

- `GET /products`: list inventory
- `POST /products`: add inventory item
- `PATCH /products/{id}`: edit product and stock
- `POST /orders`: create an order and atomically decrement stock
- `GET /orders?customer_email=...`: list all orders or one customer's orders
- `GET /customers/{email}/orders`: customer purchase history
- `PATCH /orders/{id}/bill`: generate an invoice and mark the order billed

## Frontend integration

The React app uses this API as its source of truth. Accounts, products, inventory,
orders, bills, and customer history are stored in PostgreSQL; the browser does
not persist application data.

Start the API before the frontend. To use a different API host, set
`VITE_API_URL`, for example:

```powershell
$env:VITE_API_URL = "http://127.0.0.1:8000"
```
