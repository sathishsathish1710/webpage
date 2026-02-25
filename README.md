# Sri Vallimurugan Transport & Suppliers

Full-stack MERN Transport Management System.

## Project Structure

```
sri-vallimurugan-transport/
├── client/          → React + Vite frontend (Deploy to Vercel)
├── server/          → Express + MongoDB backend (Deploy to Render)
└── README.md
```

## Deployment Guide

### Prerequisites
1. **MongoDB Atlas** — Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create a database user
   - Whitelist `0.0.0.0/0` in Network Access
   - Copy the connection string

---

### 1. Deploy Backend on Render

1. Push your code to **GitHub**
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name:** `sri-vallimurugan-api`
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `MONGO_URI` = Your MongoDB Atlas connection string
   - `JWT_SECRET` = A strong secret key (e.g. `svt_secret_key_2026_ultra_secure`)
   - `JWT_EXPIRE` = `7d`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = Your Vercel frontend URL (e.g. `https://sri-vallimurugan.vercel.app`)
6. Click **Create Web Service**
7. Copy the Render URL (e.g. `https://sri-vallimurugan-api.onrender.com`)

---

### 2. Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**
2. Import your GitHub repo
3. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL` = Your Render backend URL (e.g. `https://sri-vallimurugan-api.onrender.com/api`)
5. Click **Deploy**

---

### Local Development

```bash
# Terminal 1 — Backend
cd server
cp .env.example .env    # Fill in your values
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000/api/health

---

### Environment Variables Summary

| Variable | Where | Example |
|----------|-------|---------|
| `MONGO_URI` | Render (server) | `mongodb+srv://user:pass@cluster.mongodb.net/svt` |
| `JWT_SECRET` | Render (server) | `svt_secret_key_2026_ultra_secure` |
| `JWT_EXPIRE` | Render (server) | `7d` |
| `NODE_ENV` | Render (server) | `production` |
| `CLIENT_URL` | Render (server) | `https://sri-vallimurugan.vercel.app` |
| `VITE_API_URL` | Vercel (client) | `https://sri-vallimurugan-api.onrender.com/api` |
