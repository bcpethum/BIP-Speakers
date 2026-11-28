# BIP Speakers

A full-stack speaker-parts and repair storefront built with Next.js and Express.

## Structure

- `frontend/`: Next.js, React, TypeScript
- `backend/`: Express, Prisma, PostgreSQL
- REST API: frontend communicates only through `NEXT_PUBLIC_API_URL`

## Setup

1. Install PostgreSQL and create a database named `bip_speakers`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, and SMTP settings. For local PostgreSQL, `DATABASE_URL` and `DIRECT_URL` can use the same connection string. The SMTP settings must be in `backend/.env` (not the frontend environment file); for Gmail, use a Google App Password rather than your regular password. Contact form submissions are emailed to `CONTACT_EMAIL`.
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
   Set or reset the admin login interactively:
   ```bash
   npm run admin:reset --prefix backend
   ```
   The command prompts for the email and a hidden, confirmed password, updates the admin in the configured database, then removes any `ADMIN_EMAIL` and `ADMIN_PASSWORD` entries from `backend/.env`.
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

Open `/admin/login`. To create or change admin credentials, run `npm run admin:reset --prefix backend` from an interactive terminal while the backend environment points to the intended database.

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

## Deploy the backend to Render with Neon

1. Create a Neon project and database. Copy both connection strings from Neon:
   - Use the **pooled** connection string (hostname includes `-pooler`) as Render's `DATABASE_URL`.
   - Use the **direct** connection string (without `-pooler`) as Render's `DIRECT_URL`; Prisma uses this for migrations.
   - Keep `sslmode=require` in both connection strings.
2. Push this repository to GitHub and create a Render **Web Service** for it:
   - **Root Directory:** `backend`
   - **Build Command:** `npm ci --include=dev && npx prisma generate && npm run build`
   - **Start Command:** `npm run start`
   - **Health Check Path:** `/api/health`
   - **Pre-Deploy Command:** `npx prisma migrate deploy` (if available on your Render plan). This applies committed migrations to Neon.
3. Add these environment variables in Render. Use Render's generated service URL for `BACKEND_URL` and the deployed frontend's origin for `FRONTEND_URL` (origin only, without a path):
   - `DATABASE_URL`, `DIRECT_URL`
   - `JWT_SECRET` (generate a long, random secret)
   - `BACKEND_URL`, `FRONTEND_URL`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `CONTACT_EMAIL` (if contact emails are required)
   - Render supplies `PORT`; do not hard-code it.
4. After the first deployment, run `npm run admin:reset` in an interactive Render Shell (or from a secure local terminal configured for the production database) to create the admin account. Do not run `npm run prisma:seed` on production: it deletes and recreates the product and hero-image records.
5. Uploaded files are written to `backend/uploads`. Render's default filesystem is ephemeral, so attach a persistent disk mounted at the service's `uploads` directory, or move uploads to persistent object storage. Persistent disks require a suitable paid Render plan. Existing seed images and uploaded product images are separate from Neon database storage.

If Render does not provide a pre-deploy command on your plan, run `npm run prisma:deploy --prefix backend` once from a secure environment configured with the production `DATABASE_URL` and `DIRECT_URL` before serving traffic. Set `NEXT_PUBLIC_API_URL` in the frontend's hosting provider to `https://<your-render-service>.onrender.com/api` and rebuild the frontend.
# BIP-Speakers
