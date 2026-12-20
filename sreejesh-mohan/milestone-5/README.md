# Milestone 5 — Live Shared Expense Tracker (Socket.IO)

By **Sreejesh Mohan** · Real-time shared expense tracker built with Node.js, Express, and Socket.IO.

## Run Locally
```bash
npm install
npm start
```
Open `http://localhost:3000` in two browser tabs.

## Deploy on Render
1. Push this project to a GitHub repository.
2. Go to [Render](https://render.com) → **New +** → **Web Service**.
3. Connect your GitHub repo.
4. Set **Root Directory** to `sreejesh-mohan/milestone-5` (if deploying from the monorepo) or leave blank if it's in its own repo.
5. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
6. Click **Create Web Service**. Render automatically provides `PORT` and supports WebSockets/Socket.IO out of the box.
