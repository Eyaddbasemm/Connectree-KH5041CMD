# Connectree

Connectree is a full-stack web application that connects volunteers with local NGOs across Egypt. Volunteers can sign up with their preferred cause, city, and availability, browse and filter open programs, get recommendations matched to their profile, apply to programs, and log volunteer hours. Users can also submit an NGO verification request for an admin to review. Once approved by an admin, an NGO can create, update, close, or delete its own volunteer programs, accept or reject applicants, and verify or reject submitted volunteer hours.

The project also includes a server-side countdown endpoint for the Community Cinema Week campaign (Avengers: Doomsday Egypt release on December 16, 2026) and browser-bound JWT cookies.

## Project Structure

- `connectree-backend/` - Node.js + Express REST API using Layered MVC (`routes/`, `middlewares/`, `controllers/`, `services/`, `models/`, `utils/`, `sql/`, `tests/`)
- `connectree-frontend/` - React (function components + hooks) frontend built with Vite
- `Connectree.postman_collection.json` - Postman collection covering all API endpoints

## Third-Party Packages and Assets

Backend:
- `express`
- `mysql2`
- `bcryptjs`
- `jsonwebtoken`
- `cookie-parser`
- `cors`
- `dotenv`
- `express-rate-limit`

Frontend:
- `react` and `react-dom`
- `vite` (build and dev server)
- Bootstrap 5.3.3 CSS (loaded via CDN in `index.html`)
- Google Fonts (`Anton` and `Inter`)
- Visual assets in `connectree-frontend/public/` (`logo.png`, `hero.png`, `cinema.png`), generated with ChatGPT Free ([shared chat](https://chatgpt.com/share/6b1c5a81-98c0-83ea-84be-eaf5f90982bd))

## Setup and Running Locally

1. Create the MySQL tables by running `connectree-backend/sql/schema.sql` in MySQL Workbench or the MySQL CLI.
2. Copy `connectree-backend/.env.example` to `connectree-backend/.env` and fill in your MySQL credentials and `JWT_SECRET`.
3. Install and start the backend:

```bash
cd connectree-backend
npm install
node server.js
```

The API runs on `http://localhost:5000`.

4. In a second terminal, install and start the frontend:

```bash
cd connectree-frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Running Unit Tests

```bash
cd connectree-backend
npm test
```
