# Deploying McPDF Pro to Render

## Prerequisites

- A [GitHub](https://github.com) account
- A [Render](https://render.com) account (free)
- Your McPDF Pro code pushed to a GitHub repository

---

## Step 1 — Push Your Code to GitHub

If you haven't already, push your project to GitHub.

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/mcpdf-pro.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Step 2 — Create a New Web Service on Render

1. Go to [https://render.com](https://render.com) and log in
2. Click **New +** in the top right
3. Select **Web Service**
4. Click **Connect a repository** and authorize GitHub if prompted
5. Find and select your `mcpdf-pro` repository
6. Click **Connect**

---

## Step 3 — Configure the Service

Fill in the following settings:

| Field | Value |
|---|---|
| Name | `mcpdf-pro` |
| Region | Choose closest to your users |
| Branch | `main` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `node index.js` |
| Instance Type | `Free` (or paid for always-on) |

> Render will auto-detect these from `render.yaml` if it's in your repo root.

---

## Step 4 — Add Environment Variables

In the **Environment** section, add:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |

> If you add more secrets later (API keys, etc.), add them here — never hardcode them.

---

## Step 5 — Deploy

1. Click **Create Web Service**
2. Render will install dependencies and start your app
3. Watch the **Logs** tab — you should see:

```
McPDF Pro server is running on port 10000
```

> Render assigns its own port automatically via `process.env.PORT` — your app already handles this correctly.

---

## Step 6 — Open Your Live App

Once the deploy is complete, Render gives you a URL like:

```
https://mcpdf-pro.onrender.com
```

Click it — your app is live. 🎉

---

## Redeploying After Changes

Every time you push to GitHub, Render **automatically redeploys**:

```bash
git add .
git commit -m "your change"
git push
```

That's it — no manual steps needed.

---

## Important Notes

### Free Tier Limitations
- Free instances **spin down after 15 minutes of inactivity** and take ~30 seconds to wake up on the next request
- Upgrade to a paid plan ($7/month) for always-on hosting

### LibreOffice (Word/Excel/PPT conversions)
Some routes use `libreoffice-convert` which requires LibreOffice installed on the server. The free Render tier does **not** have LibreOffice pre-installed.

To fix this, add a build command that installs it:

```yaml
# render.yaml
buildCommand: apt-get install -y libreoffice && npm install
```

Or update `render.yaml` in your project root:

```yaml
services:
  - type: web
    name: mcpdf-pro
    runtime: node
    buildCommand: apt-get install -y libreoffice && npm install
    startCommand: node index.js
    envVars:
      - key: NODE_ENV
        value: production
```

> This only works on paid Render plans that allow custom build steps with system packages.

### Uploads Folder
Render's filesystem is **ephemeral** — files in `uploads/` are deleted on each redeploy. This is fine since your app processes and deletes files immediately after download.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Build fails | Check the Logs tab on Render for the exact error |
| App crashes on start | Make sure `index.js` is your entry point and `npm start` runs `node index.js` |
| Port error | Your app uses `process.env.PORT \|\| 8080` — this is correct, no change needed |
| LibreOffice routes fail | See LibreOffice section above |
| Puppeteer fails | Render free tier doesn't support Puppeteer — upgrade plan or use `puppeteer-core` with a remote browser |
