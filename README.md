# LogiSmart - Logistics Collaboration & Operating System

LogiSmart is an enterprise-grade Logistics Operating System designed to centralize shipment management, chats, version-controlled documents, task lists, approvals, payments, and audit logs into a unified collaborative workspace.

---

## 🛠️ Project Structure
- `supabase_schema.sql` - Full PostgreSQL/Supabase database schema with tables for tenants, customers, profiles, shipments, required documents, audits, and integration placeholders.
- `server.js` - Zero-dependency Node.js HTTP server routing REST APIs, executing health score computations, running AI OCR mock checks, and serving static files.
- `package.json` & `vercel.json` - Configuration files enabling Vercel deployment.
- `lib/` - Storage stubs and third-party integration classes.
- `public/` - Collaborative frontend pages utilizing Tailwind CSS, Lucide, and React/Babel (via CDN).

---

## 🚀 How to Run Locally

You can run this project locally without needing complex installations or external credentials:

1. Open a terminal inside the project directory:
   ```bash
   cd logismart
   ```
2. Run the server using Node:
   ```bash
   node server.js
   ```
3. Open your browser and navigate to: **`http://localhost:3000`**

---

## ☁️ Deployment to Vercel & GitHub

This project is fully ready for direct Vercel and GitHub hosting.

### Option A: Direct Vercel CLI Deploy
1. Install Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Run the deploy command inside the directory:
   ```bash
   vercel
   ```
3. Follow the CLI wizard. Your server and frontend will be compiled and live on a `*.vercel.app` URL immediately.

### Option B: Deploy via GitHub (Continuous Integration)
1. Initialize git and push the files to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```
2. Log in to your [Vercel Dashboard](https://vercel.com).
3. Click **Add New** ➔ **Project**.
4. Import your GitHub repository.
5. Keep defaults and click **Deploy**. Vercel will auto-compile and deploy every time you push code modifications.

---

## 📈 Database Scaling & Production Readiness

When migrating this project from a local/mock development environment to production, follow these steps:

1. **Database setup**: Execute the contents of `supabase_schema.sql` inside your Supabase or PostgreSQL SQL editor.
2. **Database Integration**: Replace the local file-based database client (`db.json`) in `server.js` with the standard `@supabase/supabase-js` database calls.
3. **Storage Integration**: Swap the active storage provider type in `lib/storage.js` to `SUPABASE` or `S3`, and configure your environment variables.
4. **Integration Interfaces**: Implement the API bindings inside `lib/integrations/` to connect real ocean carriers, national customs databases, and corporate bank Swift APIs.
