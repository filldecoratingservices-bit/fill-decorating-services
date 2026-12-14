# Fill Decorating Services — Hosting & Photo-Admin Setup Guide

Everything for your new website lives inside this folder (`fill-decorating-services`), with **zero build tools required** and **$0/month hosting**.

---

## 1. Preview & Test the Photo Admin Locally Today

1. Double-click **`preview.bat`** inside this folder (or run `python -m http.server 8080` in this folder).
2. Open **`http://localhost:8080/`** in Google Chrome to explore the site (press `F12` → click the phone/tablet icon to test mobile view!).
3. To test the **Photo & Content Admin** right now without any account:
   - Open **`http://localhost:8080/admin/`** in Chrome.
   - Click **"Work with Local Repository"** and pick this `fill-decorating-services` folder.
   - Click **Projects Photo Gallery** → add a new photo, drag photos to reorder, toggle **"Feature on Homepage"**, edit titles, or delete photos, then hit **Save**. Refresh `http://localhost:8080/projects.html` to see your update live!

---

## 2. Go Live for Free (GitHub + Netlify — ~10 Minutes)

### Step A — Put the site folder into a free GitHub repository
1. Create a free account at **https://github.com** (if you don't already have one).
2. Click **+** (top right) → **New repository**.
   - Repository name: `fill-decorating-services`
   - Visibility: **Public** or **Private** (both work for free on Netlify).
   - Click **Create repository**.
3. On the new repository page, click **"uploading an existing file"** (or install **GitHub Desktop** if you prefer drag-and-drop).
4. Drag **all files and folders** from inside `fill-decorating-services` (`index.html`, `about.html`, `projects.html`, `services.html`, `contact.html`, `thanks.html`, `netlify.toml`, `.pages.yml`, `admin/`, `css/`, `data/`, `images/`, `js/`) into the upload box and click **Commit changes**.

### Step B — Deploy for $0/month on Netlify
1. Create a free account at **https://www.netlify.com** and sign in using your **GitHub** account.
2. Click **Add new site** → **Import an existing project** → **Deploy with GitHub**.
3. Pick your `fill-decorating-services` repository.
4. Leave **Build command** blank and **Publish directory** as `.` (already configured in `netlify.toml`), then click **Deploy site**.
5. Within ~10 seconds your site is live on a free `.netlify.app` address!

### Step C — Turn on Contact Form Email Notifications (Free)
Your Contact page is already pre-wired for **Netlify Forms** (including spam protection):
1. In your Netlify dashboard, open your site → **Forms** → **Notifications**.
2. Click **Add notification** → **Email notification**.
3. Set **Event to listen for:** `New form submission`, **Email to notify:** `filldecoratingservices@gmail.com`.
4. Every enquiry submitted on your Contact page will now land straight in your inbox automatically!

---

## 3. Connect Your Own `.co.uk` Domain (~£8–£12/year)

1. Register your domain (e.g. `filldecorating.co.uk` or `filldecoratingservices.co.uk`) at **Cloudflare Registrar** (`cloudflare.com`) or **Porkbun** (`porkbun.com`).
2. In Netlify: go to **Domain management** → **Add a domain** → type your new domain.
3. Follow Netlify's 2-line DNS instructions (pointing an `A` record / `CNAME` record at Netlify from your registrar).
4. Netlify automatically activates free **HTTPS** (the browser padlock).
5. Update `site_url` and `display_url` in `admin/config.yml` and the URLs in `sitemap.xml` to your real domain, and update your **Google Business Profile** website link from Wix to your new domain!

---

## 4. Set Up Your Live Photo-Upload Login (2 Easy Options!)

This site is pre-configured to work with **BOTH** options below — pick whichever feels easiest to you:

### Option 1 (Simplest — Zero Extra Setup): **Pages CMS**
Because we included `.pages.yml` in the folder, you can manage all photos right away from your phone or laptop:
1. Go to **https://app.pagescms.org** and sign in with your **GitHub** account.
2. Select your `fill-decorating-services` repository.
3. Bookmark that page on your phone's home screen!
4. To add a new job photo anytime:
   - Open **Projects Photo Gallery** → click **Add item** → upload photo straight from your phone camera roll → add a title & category → click **Save**.
   - Netlify automatically updates your live website in ~10 seconds!

### Option 2 (Hosted on Your Own Domain at `/admin/`): **Sveltia CMS**
If you prefer logging in at **`https://yourdomain.co.uk/admin/`**:
1. Open `admin/config.yml` on GitHub and replace `YOUR-GITHUB-USERNAME/fill-decorating-services` with your real GitHub username/repo.
2. Create a free **GitHub OAuth App** (`GitHub Settings → Developer settings → OAuth Apps → New OAuth App`):
   - **Homepage URL:** `https://yourdomain.co.uk`
   - **Authorization callback URL:** `https://api.netlify.com/auth/done`
   - Copy the **Client ID** and generate a **Client Secret**.
3. In your **Netlify dashboard** → **Site configuration → Access & security → OAuth → Authentication providers → Install provider → GitHub**, paste your Client ID and Client Secret.
4. Visit **`https://yourdomain.co.uk/admin/`**, click **Sign In with GitHub**, and upload/reorder/delete photos anytime!

---

## What You Can Edit From Your Admin Login
- **Projects Photo Gallery:** Upload new job photos, reorder them, edit titles/descriptions, choose categories, delete old photos, and tick **"Feature on Homepage"** to pick which 4 rooms appear on your Home page.
- **Google Reviews:** Add new 5★ reviews and update your total review count whenever new customers review you on Google.
- **Services Page:** Swap any of the 7 service photos or edit the copy.
- **Home, About & Contact Details:** Swap your portrait, hero image, or About text anytime.
