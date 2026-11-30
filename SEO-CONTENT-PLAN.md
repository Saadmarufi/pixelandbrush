# Pixel and Brush: SEO Content Plan

Last updated: 2026-11-30. Scope: pixelandbrush.com (static GitHub Pages site).

This plan covers what still needs doing in page **body** copy (owned by another workstream) and
off-site. The `<head>` work (titles, meta descriptions, canonicals, Open Graph/Twitter, JSON-LD) and
`sitemap.xml` are already done in this commit.

**Confirmed business facts (use these exactly, everywhere):**

| Field | Value |
|---|---|
| Name | Pixel and Brush |
| Phone | (613) 519-3706 / +1-613-519-3706 |
| Website | https://pixelandbrush.com/ |
| Email | sm@pixelandbrush.com |
| Location | Ottawa, ON, Canada. Service-area business with no public street address |
| Hours | Monday to Friday, 8:00 a.m. to 6:00 p.m. Eastern Time. Closed Saturday and Sunday |
| Instagram | https://www.instagram.com/pixel.andbrush/ |

Don't add a street address, postal code, reviews, ratings, awards, client counts or years in business
anywhere (site, schema or directories) until the owner confirms them.

---

## 1. Keyword map (one primary keyword per page)

This is a pre-Search Console map. The site has no GSC data yet, so ownership is based on query intent
and title/H1 deconfliction. After 8 to 12 weeks, check it against GSC (dimensions: page + query).

| Page | Primary keyword (owner) | Secondary / long-tail | Intent | Title tag (live) |
|---|---|---|---|---|
| `/` | Ottawa digital marketing / design studio | digital agency Ottawa, Ottawa creative studio, Pixel and Brush (brand) | Navigational / commercial | Pixel and Brush \| Ottawa Digital Marketing & Design Studio |
| `/web-design.html` | **web design Ottawa** | website design Ottawa, Ottawa web designer, small business website Ottawa, website redesign Ottawa, landing page design, e-commerce website Ottawa | Commercial / transactional | Web Design Ottawa \| Custom Websites \| Pixel and Brush |
| `/seo-aeo.html` | **SEO Ottawa** | SEO services Ottawa, local SEO Ottawa, Ottawa SEO company, Google Maps ranking, answer engine optimization, AEO agency, AI search optimization | Commercial | SEO Ottawa \| Google SEO & AEO Services \| Pixel and Brush |
| `/social-media-content.html` | **social media content Ottawa** | social media content creation Ottawa, Instagram reels Ottawa, social media content creator Ottawa, social media marketing Ottawa | Commercial | Social Media Content Creation Ottawa \| Pixel and Brush |
| `/logo-branding.html` | **logo design Ottawa** | branding Ottawa, brand identity design Ottawa, logo designer Ottawa, brand guidelines, logo refresh | Commercial | Logo Design Ottawa & Brand Identity \| Pixel and Brush |
| `/about.html` | about Pixel and Brush (brand) | Ottawa digital studio | Navigational | About Pixel and Brush \| Ottawa Digital Studio |
| `/contact.html` | contact Pixel and Brush (brand) | web design quote Ottawa | Transactional | Contact Pixel and Brush Ottawa \| Call (613) 519-3706 |
| `/website-planner.html` | free website planner | website quote tool, plan a website | Informational / tool | Free Website Planner & Quote Tool \| Pixel and Brush Ottawa |
| `/website-editor.html` | free online website editor | edit HTML without coding, visual HTML editor | Informational / tool | Free Online Website Editor, No Coding \| Pixel and Brush |
| `/logo-maker.html` | free logo maker | sketch a logo, logo idea tool | Informational / tool | Free Logo Maker: Sketch Your Logo Idea \| Pixel and Brush |

### Cannibalization risks to watch

1. **Homepage vs `/web-design.html` on "web design Ottawa".** This is the main risk. The current
   homepage H1 is "Ottawa web design & SEO that gets you found." and the hero chip shows
   `"web design ottawa"`. The homepage has more authority, so it can win this query and leave the
   dedicated page without traffic. I already moved the homepage `<title>` to "Ottawa Digital Marketing &
   Design Studio". The body owner should also change the H1 (see section 2).
2. **Homepage vs `/seo-aeo.html` on "SEO Ottawa".** Same problem, since the homepage H1 also says "SEO".
   The fix in section 2 covers it.
3. **`/logo-maker.html` vs `/logo-branding.html`.** The tool targets "free logo maker" and the service
   page targets "logo design Ottawa". Keep the word "Ottawa" and the phrase "logo design" out of the
   logo-maker H1.
4. **`/website-planner.html` vs `/web-design.html`.** The planner must not use "web design Ottawa" in its
   H1 or H2s. It should link to `/web-design.html` with that anchor text.

Once GSC data exists: if two pages both rank in the top 20 for the same query with clicks split between
them, give the query to one page and add a contextual link from the other page to the owner.

---

## 2. Recommended H1 / H2 structure and body copy (for the body-markup owner)

General rules:
- One H1 per page. Put the primary keyword in the H1 and in the first 100 words.
- Write naturally. Don't stuff keywords. "Ottawa" should appear about 2 to 4 times on each service page.
- Show the phone number as a `tel:` link and the hours as visible text in the footer of every page:
  "Mon–Fri, 8 a.m.–6 p.m. ET". This keeps the visible NAP and hours consistent with the schema and
  Google Business Profile.
- **The FAQ text in JSON-LD must match the visible FAQ text word for word.** If you edit, add or remove
  an FAQ in the body, ask the head/SEO owner to update the matching `FAQPage` JSON-LD. A mismatch breaks
  Google's structured-data guidelines.
- All claims must be verifiable. Don't add testimonials, star ratings, client logos, "X+ clients" or
  awards until they are real and approved.

### Homepage `/`
- **H1 (recommended change):** "Ottawa digital studio for websites, SEO and branding"
  - Alternative: "Websites, SEO and social content for Ottawa businesses"
  - Avoid using the exact phrases "web design Ottawa" or "SEO Ottawa" as the H1 lead.
- H2s: "What we do" (four service cards, each linking to its service page), "Ranked on Google. Quoted
  by AI.", "How we work", "Questions", "Get a free quote".
- Body additions:
  - Add a short intro paragraph under the H1, for example: "Pixel and Brush is a digital studio in
    Ottawa, Ontario. We design websites, run Google SEO and AEO, create social media content and design
    logos and brand identities for small and growing businesses."
  - Give each service card a descriptive link, for example "Web design in Ottawa →" rather than
    "Learn more". The current `<span class="more">Learn more</span>` is not a link, so make the whole
    card or that text an `<a>`.
  - Add a small "Hours: Mon–Fri, 8 a.m.–6 p.m. ET" line in the contact block.

### `/web-design.html`
- **H1:** "Web design in Ottawa" (or "Ottawa web design for small businesses")
- H2s:
  - "Custom websites built to load fast and convert"
  - "What's included in every website" (mobile-first build, on-page SEO basics, schema, sitemap,
    speed optimisation)
  - "Landing pages, business websites and online stores"
  - "Website redesigns that keep your Google rankings" (covers the redirects point already in the FAQ)
  - "Our web design process"
  - "Web design FAQs"
  - "Get a web design quote in Ottawa"
- Copy additions: 400 to 700 words of real service detail, such as timelines (already stated: 1 to 2
  weeks for a landing page, 3 to 5 weeks for a full site), what the client provides, and what is
  delivered. Add a CTA to the free website planner.

### `/seo-aeo.html`
- **H1:** "SEO in Ottawa: rank on Google and get cited by AI"
- H2s:
  - "Local SEO for Ottawa businesses" (Google Business Profile, map pack, local citations)
  - "Technical SEO and site speed"
  - "Keyword research and content"
  - "What is AEO (answer engine optimisation)?" (a 40 to 60 word answer directly under the heading,
    which is a good format for snippets and AI citations)
  - "SEO vs AEO: what's the difference?"
  - "How long SEO takes" (keep the honest 2 to 3 month and 4 to 12 month framing)
  - "SEO FAQs"
- Copy additions: explain what the monthly reporting includes, and keep the line "we can't guarantee
  #1 rankings" (it builds trust). Link to `/web-design.html` with the anchor "SEO-ready web design".

### `/social-media-content.html`
- **H1:** "Social media content creation in Ottawa"
- H2s:
  - "Reels, carousels and posts in your brand style"
  - "Platforms we create for" (Instagram, Facebook, TikTok, LinkedIn, YouTube Shorts)
  - "Captions, hashtags and a monthly content calendar"
  - "We can post for you, or hand it over ready to publish"
  - "Turning your phone footage into reels"
  - "Social media content FAQs"
- Copy additions: describe a sample monthly workflow (planning, creation, approval, publishing). Link to
  the Instagram profile https://www.instagram.com/pixel.andbrush/ as live proof of work. Link to
  `/logo-branding.html` with the anchor "branded social media kits".

### `/logo-branding.html`
- **H1:** "Logo design and branding in Ottawa"
- H2s:
  - "Custom logos with meaning"
  - "Brand identity: colour, typography and guidelines"
  - "Logo refresh for existing brands"
  - "What files you receive" (AI, SVG, PDF, PNG, JPG, plus a brand guide)
  - "You own your logo"
  - "Logo design process and timeline" (1 to 2 weeks for a logo, 2 to 4 weeks for full identity)
  - "Logo and branding FAQs"
- Copy additions: add a CTA to the free logo maker ("Sketch your idea first with our free logo
  maker"). Add a portfolio section only once real work is approved for display.

### `/about.html`
- **H1:** "About Pixel and Brush"
- H2s: "An Ottawa digital studio", "What we believe", "How we work with clients", "Services".
- Copy additions: real people with their name, role and photo, if the owner agrees. This is the
  strongest E-E-A-T signal available. If people are named, add `Person` schema with `worksFor` linking to
  `#organization` later. Don't invent founding dates or team sizes.

### `/contact.html`
- **H1:** "Contact Pixel and Brush"
- H2s: "Call or WhatsApp", "Email us", "Business hours" (Mon–Fri, 8 a.m.–6 p.m. ET), "Where we work"
  (Ottawa and across Canada, remote-friendly).
- Copy: state clearly that Pixel and Brush is Ottawa-based, serves clients remotely and by appointment,
  and has no walk-in office. This matches the service-area setup on Google Business Profile.

### Tool pages (`/website-planner.html`, `/website-editor.html`, `/logo-maker.html`)
- H1s: "Free website planner", "Free online website editor", "Free logo maker".
- Add a 150 to 300 word "How it works" block plus 3 to 4 FAQs below the tool. Right now these pages are
  mostly UI with little indexable text. If you add FAQs, request matching `FAQPage` JSON-LD.
- Each tool should end with a CTA to the matching service page.

---

## 3. Internal linking plan

Hub and spoke: the homepage is the hub, the four service pages are the money pages, and the tools and
about/contact support them.

| From | To | Recommended anchor text |
|---|---|---|
| Home service cards | each service page | "Web design in Ottawa", "SEO and AEO services", "Social media content", "Logo design and branding" |
| `/web-design.html` | `/seo-aeo.html` | "ongoing SEO and AEO" |
| `/web-design.html` | `/website-planner.html` | "plan your website with our free planner" |
| `/web-design.html` | `/logo-branding.html` | "need a logo first?" |
| `/seo-aeo.html` | `/web-design.html` | "SEO-ready web design" |
| `/seo-aeo.html` | `/contact.html` | "request a free SEO audit quote" |
| `/social-media-content.html` | `/logo-branding.html` | "branded social media kits" |
| `/social-media-content.html` | `/seo-aeo.html` | "pair social with SEO" |
| `/logo-branding.html` | `/logo-maker.html` | "sketch your idea with the free logo maker" |
| `/logo-branding.html` | `/social-media-content.html` | "bring your brand to social media" |
| `/website-planner.html` | `/web-design.html` | "web design in Ottawa" |
| `/website-editor.html` | `/web-design.html` | "have us build or redesign it" |
| `/logo-maker.html` | `/logo-branding.html` | "professional logo design in Ottawa" |
| `/about.html` | all four service pages | service names |
| Every page footer | all service pages, contact, the three tools | short descriptive names |

Rules:
- Every page should be reachable within 2 clicks of the homepage. They already are through the nav.
- Contextual in-body links count for more than nav links. Add at least 2 per service page.
- Make anchor text descriptive. Avoid "click here" and "learn more".
- Optional: add a visible breadcrumb trail on inner pages that matches the `BreadcrumbList` JSON-LD
  already in the head.

---

## 4. Off-site actions

### Google Business Profile (highest impact for "… Ottawa" searches)
1. Create or claim the profile at business.google.com under the exact name **Pixel and Brush**. Don't
   add keywords to the business name, because that breaks Google's guidelines.
2. Business type: **service-area business**. Hide the street address and set the service area to Ottawa
   (and nearby areas such as Kanata, Orléans, Nepean, Barrhaven and Gatineau if the owner serves them).
3. Primary category: **Website designer**. Secondary categories: Internet marketing service, Graphic
   designer, Marketing agency, Social media agency (check availability in the category picker).
4. Phone (613) 519-3706, website https://pixelandbrush.com/. Optionally add UTM parameters
   (`?utm_source=gbp&utm_medium=organic`) so GA4 shows GBP traffic separately.
5. **Hours: Monday to Friday 8:00 a.m. to 6:00 p.m., closed Saturday and Sunday.** Set holiday hours for
   Canadian and Ontario statutory holidays ahead of time.
6. Add each of the four services with a short description. Use the same wording as the service pages.
7. Upload the logo, a cover image (the new `og-image.png` works) and real work samples. Post weekly
   updates (new work, tips, offers) and reuse the social content.
8. Add Q&A entries that mirror the site FAQs.
9. Verify the profile, then link it to Google Search Console and GA4.

### Reviews (ethical only)
- Ask every satisfied client for a Google review with a short direct link from GBP ("Ask for reviews").
  Send it by WhatsApp or email right after delivery.
- Don't buy reviews, gate reviews (only asking happy clients after a screening survey), offer
  incentives for reviews, or post reviews from staff or friends.
- Reply to every review within 48 hours.
- Don't add `AggregateRating` or `Review` schema to the site for these reviews. Google ignores
  self-serving review markup for LocalBusiness, and none exist yet anyway.

### Citations (use the same NAP everywhere)
Use exactly: **Pixel and Brush · (613) 519-3706 · https://pixelandbrush.com/ · Ottawa, ON**, with the
address hidden or set to city only where the directory allows. Use the same hours (Mon–Fri 8–18).

Priority directories:
1. Bing Places for Business (can import from GBP)
2. Apple Business Connect (Apple Maps / Siri)
3. Yelp Canada
4. YellowPages.ca
5. 411.ca
6. Facebook Business Page (same NAP, hours, link to site)
7. LinkedIn Company Page
8. Agency directories: Clutch, DesignRush, Sortlist, UpCity (only list services actually offered)
9. Local: Ottawa Board of Trade member directory (if a member), local BIA directories (if eligible)

Keep a spreadsheet of every listing (URL, login owner, date, NAP used) so changes can be rolled out
consistently later.

### Links and mentions (white-hat)
- Add the "Website by Pixel and Brush" credit link in client site footers only with client consent, and
  use `rel="nofollow"` if the client prefers.
- Write guest or expert content for Ottawa business publications and community sites, for example on
  local SEO tips.
- The free tools (planner, editor, logo maker) are linkable assets. Submit them to relevant
  free-tool roundups and design or small-business resource lists.
- Sponsor or volunteer for local Ottawa events or non-profits, where a genuine link usually follows.

---

## 5. Technical follow-ups (outside this commit's scope)

- [ ] Confirm `/assets/img/og-image.png` (1200x630) is deployed. All pages reference it for `og:image`,
      `twitter:image` and the business `image`.
- [ ] Add a **PNG logo** (for example `/assets/img/logo-512.png`, at least 112x112, square) and switch the
      Organization `logo` in JSON-LD to it. Google accepts SVG, but PNG is the safest choice for logo
      eligibility. Also add `apple-touch-icon` and a PNG favicon.
- [ ] Submit `https://pixelandbrush.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
      Verify the domain property through DNS.
- [ ] Test every page with the Rich Results Test and the Schema Markup Validator after deploy.
- [ ] Check Core Web Vitals in PageSpeed Insights (targets: LCP < 2.5s, INP < 200ms, CLS < 0.1).
      The Google Fonts load (3 to 5 families) is the most likely LCP cost. Consider self-hosting with
      `font-display: swap` and fewer weights.
- [ ] Add a custom `404.html` (GitHub Pages supports it) that links to the services.
- [ ] If an X/Twitter account exists, add `twitter:site` and include it in `sameAs`. Add Facebook and
      LinkedIn URLs to `sameAs` once those profiles exist.
- [ ] Re-run the cannibalization check in section 1 against GSC page + query data 8 to 12 weeks after
      launch.

## 6. What to expect

Local service rankings take months, not weeks. A realistic sequence: GBP visibility for branded and
"near me" searches in about 1 to 3 months after verification and early reviews, and gradual movement on
competitive terms such as "web design Ottawa" over 4 to 12 months, depending on reviews, citations and
links. These are estimates, not guarantees.
