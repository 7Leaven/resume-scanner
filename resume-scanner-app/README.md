# Resume Scanner — Deploy Guide

## What this is
A 2-file app: `index.html` (the page you saw in chat) + `api/scan.js` (a tiny backend
that calls Claude on your behalf so your API key never reaches the browser).

---

## Step 1 — Get an Anthropic API key
1. Go to https://console.anthropic.com
2. Sign up / log in, add a payment method (usage is pay-per-token — a single resume
   scan costs a small fraction of a cent with this model, but check current pricing
   on the console since rates can change)
3. Go to **Settings → API Keys → Create Key**
4. Copy the key (starts with `sk-ant-...`) — you'll paste it into Vercel in Step 3,
   not into any file here

---

## Step 2 — Push this to GitHub
From inside this folder, run:

```bash
git init
git add .
git commit -m "Initial commit: resume scanner"
```

Then on github.com:
1. Click **New repository** → name it e.g. `resume-scanner` → Create (leave it empty, no README)
2. Copy the commands GitHub shows you under "...or push an existing repository", e.g.:

```bash
git remote add origin https://github.com/YOUR_USERNAME/resume-scanner.git
git branch -M main
git push -u origin main
```

---

## Step 3 — Deploy on Vercel (free)
1. Go to https://vercel.com → sign up with your GitHub account
2. Click **Add New → Project** → select your `resume-scanner` repo → Import
3. Before deploying, open **Environment Variables** and add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: *(paste the key from Step 1)*
4. Click **Deploy**
5. You'll get a live URL like `resume-scanner-yourname.vercel.app` — this is what
   you actually share with people, not the raw HTML file

---

## Step 4 — Test the live version
Open your Vercel URL, paste a resume, hit Scan. If it fails, check **Vercel →
your project → Deployments → Functions logs** for the error — usually a missing
or mistyped environment variable.

---

## Cost & abuse note
Each scan costs you a small amount in API usage. Since this will be a public URL:
- Don't post the raw link somewhere very high-traffic until you've added some kind
  of cap (e.g. a basic rate limit, or just keep it semi-private — share it directly
  with leads rather than blasting it publicly) — this avoids a surprise bill if it
  unexpectedly gets a lot of traffic.
- Vercel's free tier has its own usage limits too — fine for early-stage testing.

---

## Updating the "Book a review" link
Open `index.html`, find this line near the bottom of the `<script>` section:

```html
<a href="#" id="upsellLink">Book a review — replace this link</a>
```

Replace `href="#"` with your actual payment/booking link once you set it up (see
business model notes in chat).
