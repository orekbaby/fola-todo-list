# Todo REST API

A Personal Todo REST API built with Express.js and TypeScript.
Supports filtering, searching, sorting, and pagination.

## Tech Stack

- Node.js + TypeScript
- Express.js
- Zod (validation)
- Swagger UI (documentation)
- ESModules

## Project Structure

```
src/
├── routes/          → URL definitions, points to controllers
├── controllers/     → Handles req/res, calls services
├── services/        → Business logic and data (in-memory)
├── middleware/      → validate, errorHandler, notFound
├── validators/      → Zod schemas for request validation
├── types/           → Shared TypeScript interfaces
├── swagger/         → API documentation config
├── app.ts           → Express app setup
└── index.ts         → Server entry point
```

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Start the development server
npm run dev
```

## URLs

| URL | Description |
|-----|-------------|
| `http://localhost:3000/api/v1/todos` | API base URL |
| `http://localhost:3000/docs` | Interactive Swagger documentation |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/todos | Get all todos |
| GET | /api/v1/todos/:id | Get a single todo |
| POST | /api/v1/todos | Create a todo |
| PATCH | /api/v1/todos/:id | Update a todo |
| DELETE | /api/v1/todos/:id | Delete a todo |

## Query Parameters

| Param | Type | Example | Description |
|-------|------|---------|-------------|
| completed | boolean | `?completed=true` | Filter by completion status |
| search | string | `?search=shopping` | Search by title |
| sort | asc/desc | `?sort=asc` | Sort by creation date |
| page | number | `?page=1` | Page number |
| limit | number | `?limit=10` | Results per page |

## Postman Collection

Import `postman-collection.json` into Postman to get all requests ready to use.
