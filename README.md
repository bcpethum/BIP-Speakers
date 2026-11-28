# BIP Speakers

A full-stack speaker-parts and repair storefront built with Next.js and Express.

## Structure

- `frontend/`: Next.js, React, TypeScript
- `backend/`: Express, Prisma, PostgreSQL
- REST API: frontend communicates only through `NEXT_PUBLIC_API_URL`

## Setup

1. Install PostgreSQL and create a database named `bip_speakers`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, admin credentials, and SMTP settings. The SMTP settings must be in `backend/.env` (not the frontend environment file); for Gmail, use a Google App Password rather than your regular password. Contact form submissions are emailed to `CONTACT_EMAIL`.
3. Copy `frontend/.env.example` to `frontend/.env.local`.
4. Install dependencies:
   ```bash
   cd bip-speakers
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```
5. Initialize the database:
   ```bash
   npm run prisma:generate --prefix backend
   npm run prisma:migrate --prefix backend
   npm run prisma:seed --prefix backend
   ```
   To update the existing admin login after changing `ADMIN_EMAIL` or `ADMIN_PASSWORD` in `backend/.env`, run:
   ```bash
   npm run admin:sync --prefix backend
   ```
   This updates only the administrator credentials and does not reset products or hero images.
6. Start each application in a separate terminal from the project root:
   ```bash
   npm run dev:backend
   ```
   ```bash
   npm run dev:frontend
   ```

The frontend runs at `http://localhost:3000`; the API runs at `http://localhost:5000`.
For convenience, `npm run dev` still starts both applications together.

## Admin

Open `/admin/login`. Seed credentials come from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.

The admin dashboard manages dashboard statistics, products, hero images, repair requests, orders, and settings. Uploads are written to `backend/uploads` and stored as URLs in PostgreSQL.

## API

- `GET /api/products`
- `GET /api/products/slug/:slug`
- `GET /api/hero-images`
- `POST /api/contact`
- `POST /api/repairs`
- `POST /api/auth/login`
- Protected admin routes live under `/api/admin`

## Production

Set a strong `JWT_SECRET`, secure PostgreSQL credentials, configure `FRONTEND_URL`, use a persistent HTTPS file-storage provider for uploads, run Prisma migrations, and build both applications:

```bash
npm run build --prefix backend
npm run build --prefix frontend
npm run start --prefix backend
npm run start --prefix frontend
```
# BIP-Speakers
