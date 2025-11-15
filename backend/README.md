# DriveTribe Tyres Backend API

Express.js API powering the DriveTribe Tyres admin panel, products listing, and contact form handling.

## Getting Started

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```
   Update values for your MySQL credentials, JWT secret, and allowed client origins.

3. **Set up database**
   Run the SQL script (provided in the project root instructions) to create the schema and seed the admin user.

4. **Start development server**
   ```bash
   npm run dev
   ```
   API will run on `http://localhost:5000` by default.

## API Overview

- `POST /api/auth/register` — Register new admin users
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/products` — Public product listing with pagination/filtering
- `POST /api/products` — Create product (auth required)
- `PUT /api/products/:id` — Update product (auth required)
- `DELETE /api/products/:id` — Delete product (auth required)
- `POST /api/contacts` — Submit contact form
- `GET /api/contacts` — List contact submissions (auth required)
- `DELETE /api/contacts/:id` — Delete contact entry (auth required)
- `GET /api/contacts/export/excel` — Download submissions as Excel (auth required)

Authentication uses Bearer tokens; include `Authorization: Bearer <token>` header for protected routes.