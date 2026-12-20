# Site analytics

A private report of every visit to pixelandbrush.com, at **pixelandbrush.com/analytics.html** (password protected).

What it shows:

- **Every visit, step by step**: time, city, device, where they came from, each page they viewed, what they clicked,
  what they asked Pixi, forms they sent, how long they stayed on each page and how far they scrolled.
- **Overview**: people, visits, page views, average visit length, pages per visit, bounce rate, new vs returning, visitors per day.
- **Keywords and SEO**: Google keywords with impressions, clicks, click-through rate and position (from Search Console),
  keywords from other search engines and utm tags, questions typed into Pixi, referring websites, campaigns, broken links (404s).
- **Pages**: views, people, average time, scroll depth, landing pages and exit pages.
- **Clicks and leads**: phone taps, WhatsApp, email and Instagram clicks, forms sent, and every link or button clicked.
- **Audience**: locations, devices, browsers, operating systems, screen sizes, languages, and busiest hours.
- **Download CSV** of every event in the period.

How it works: `assets/track.js` runs on every page and sends events to this Cloudflare Worker, which stores them in a
free Cloudflare D1 database. The dashboard asks the worker for the report; the worker checks the password.
No IP addresses are stored, bots are skipped, nothing typed into contact forms is recorded, and data older than 13 months is deleted.

## Set it up (about 10 minutes, free)

You need a free Cloudflare account (the same one as the Pixi worker, if you set that up).

```bash
cd analytics-worker
npm install
npx wrangler login
npx wrangler d1 create pb-analytics          # copy the database_id it prints into wrangler.toml
npm run db:init                              # creates the tables
npx wrangler secret put ADMIN_PASSWORD       # choose the dashboard password (use a long one)
npx wrangler deploy
```

`wrangler deploy` prints the worker address, for example `https://pb-analytics.<your-subdomain>.workers.dev`.
Put that address into:

1. `var ENDPOINT = "";` near the top of `assets/track.js`
2. `var API = "";` near the top of the script in `analytics.html`

Then publish the site. Open pixelandbrush.com/analytics.html, enter the password, and press
**Don't count my visits** on each of your own browsers and phones so your visits stay out of the numbers.

Cloudflare's free plan allows 100,000 stored events a day, far more than this site needs.

## Add Google keywords (Search Console)

Google doesn't tell websites what people searched for. Search Console does, and the dashboard can show it.

1. In Google Cloud Console, create a project, turn on the **Google Search Console API**, then create a
   **service account** and add a **JSON key** to it (it downloads a .json file).
2. In Search Console, open the pixelandbrush.com property, go to **Settings → Users and permissions → Add user**,
   paste the service account's email (it ends in `iam.gserviceaccount.com`) and give it **Restricted** access.
3. Save the key on the worker and redeploy:

   ```bash
   npx wrangler secret put GSC_SERVICE_ACCOUNT < path/to/key.json
   npx wrangler deploy
   ```

`GSC_SITE` in `wrangler.toml` is `sc-domain:pixelandbrush.com` (a domain property). If your property is a URL-prefix
property, change it to `https://pixelandbrush.com/`. Google's numbers run 2 to 3 days behind.

## Privacy

The site now records visits. Add a short line to the site's privacy wording, for example:
"We use our own analytics to see which pages are visited and which links are clicked. We don't store IP addresses
or sell data. Questions asked in the Pixi chat are saved so we can improve answers."
