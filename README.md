# WorkspaceHub

WorkspaceHub is a full-stack MERN application built with TypeScript on both the client and server. Teams create an organization workspace, invite members with role-based access, and manage projects, tasks, comments, and bookings in one place.

Live demo: https://workspacehub-client-git-workspacehub-part-2-max-bcd7.vercel.app

## Features

- Multi-tenant organizations with owner, admin, and member roles
- Role-aware UI: actions are shown or hidden based on what each role can do
- Dashboard with a summary of projects, tasks, and upcoming bookings
- Projects and tasks with create, edit, and delete
- Task comments: post, edit, and delete, with comment counts on each task
- Comment permissions: authors manage their own comments; owners and admins manage all
- Comments are removed automatically when their task is deleted
- Bookings with overlap detection to prevent double-booking
- Per-organization feature flags
- Clear loading, error, and empty states throughout the UI
- Linting, formatting, unit tests (Vitest), and CI on every push

## Tech stack

- React + Vite + TypeScript
- Tailwind CSS
- Node.js + Express + TypeScript
- MongoDB + Mongoose (MongoDB Atlas in production)
- JWT authentication
- Context API for client state
- Vercel (frontend and backend hosting)

## Project Structure

```text
workspacehub/
  client/
  server/
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment examples and fill them in:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Recommended local values:

```env
# server/.env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/workspacehub
JWT_SECRET=super-secret-jwt-key
CLIENT_ORIGIN=http://localhost:5173
```

```env
# client/.env
VITE_API_URL=http://localhost:5001
```

Environment variables:

| Variable        | Where  | Description                                      | Example                                  |
| --------------- | ------ | ------------------------------------------------ | ---------------------------------------- |
| `PORT`          | server | Port the API listens on locally                  | `5001`                                   |
| `MONGODB_URI`   | server | MongoDB connection string (local or Atlas)       | `mongodb://127.0.0.1:27017/workspacehub` |
| `JWT_SECRET`    | server | Secret used to sign login tokens                 | any long random string                   |
| `CLIENT_ORIGIN` | server | Frontend URL allowed by CORS (no trailing slash) | `http://localhost:5173`                  |
| `VITE_API_URL`  | client | Base URL of the API, without `/api`              | `http://localhost:5001`                  |

3. Start MongoDB locally or point `MONGODB_URI` at an existing instance.

4. Seed demo data:

```bash
npm run seed
```

5. Run the server and client in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

## Demo Users

The seed script creates one organization with these users:

- `owner@workspacehub.dev` / `Password123!`
- `admin@workspacehub.dev` / `Password123!`
- `member@workspacehub.dev` / `Password123!`

## Scripts

- `npm run dev:server`
- `npm run dev:client`
- `npm run build`
- `npm run seed`
- `npm run typecheck`
- `npm run lint`
- `npm run format`
- `npm run format:check`
- `npm run test --workspace client`

## Notes

- All protected API responses follow the same JSON envelope:

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

- The booking overlap rule is isolated in the booking service.
- Feature-flag checks are isolated in a reusable middleware/service path.
- Permission logic is centralized in auth and permission helpers.
