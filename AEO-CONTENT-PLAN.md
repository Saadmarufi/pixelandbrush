# AEO Content Plan: pixelandbrush.com

Prepared: 2026-11-30. Goal: get Pixel and Brush cited and recommended by ChatGPT, Claude, Perplexity, Gemini and Google AI Overviews for Ottawa web design, SEO/AEO, social media content and branding queries.

Ground rule for everything below: every fact comes from the live pages in this repo. Nothing here invents an address, price, review, rating, award, client count, staff name or founding year. Items that need the owner's input are marked **[OWNER]**.

## 1. Foundations status (this commit)

| Layer | Check | Status after this commit | Notes |
|---|---|---|---|
| Discovery | robots.txt names AI crawlers | Done | GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Bingbot, Googlebot and others all explicitly allowed. Sitemap line kept. |
| Discovery | /llms.txt | Done | Curated index: key facts, 4 services, company pages, free tools. |
| Discovery | /llms-full.txt | Done | Every service, inclusion list and FAQ answer in one Markdown file, plus a "not published" list so AI systems do not guess prices or addresses. |
| Discovery | sitemap.xml lists all pages | Already OK | 10 URLs. (Owned by another agent; no change.) |
| Parsability | Content in server HTML, no JS needed | Already OK | Plain static HTML on GitHub Pages; FAQ uses native `<details>`, which crawlers read. |
| Parsability | Page size / token budget | Already OK | Service pages are 19 to 30 KB of HTML each, well under a 15K-token budget for visible text. |
| Parsability | FAQPage schema | Partial | Present on index + 4 service pages (4 to 5 Qs each, short answers). Missing on about.html and contact.html. Section 3 expands all of them. |
| Capability | agent-permissions.json, /mcp-actions.json | Not started, low priority | Pre-1.0 conventions with little proven adoption. Revisit once the citation work is done. The tel:, wa.me and mailto: links already give agents a clear way to act. |

Verify after deploy (GitHub Pages serves .txt as text/plain):

```bash
curl -sI https://pixelandbrush.com/robots.txt | head -1     # expect 200
curl -s  https://pixelandbrush.com/llms.txt | head -3
curl -sI https://pixelandbrush.com/llms-full.txt | head -1  # expect 200
```

Maintenance: whenever a service, timeline, phone number or page URL changes, update `llms.txt` and `llms-full.txt` in the same commit. Review both quarterly (next: 2027-03-01).

## 2. Fixes spotted for the head and body owners

These are outside this agent's file scope. Pass them on, do not lose them.

1. **Grammar in meta descriptions:** `index.html` and `about.html` say "a Ottawa digital studio". It should be "an Ottawa digital studio". AI systems often quote meta descriptions word for word.
2. **Duplicate-intent FAQ answers are too short to quote.** Many existing answers are 15 to 25 words with no subject ("Yes. Every site we build..."). AI engines prefer answers that make sense on their own, start with the answer, and name the brand. Section 3 gives 40 to 60 word rewrites.
3. **The answers say "we".** In extracted snippets "we" has no referent. The rewrites below name "Pixel and Brush" once per answer.
4. **Visible FAQ text and JSON-LD must match.** Google requires FAQPage content to be visible on the page. Apply the visible `<details>` block and the JSON-LD block for a page together.
5. **`sameAs` lists only Instagram.** Add each new official profile (Section 5) to the `ProfessionalService` node's `sameAs` as soon as it exists.
6. **Optional `ProfessionalService` enrichments** (head owner): add the neighbourhoods already named on contact.html to `areaServed`, plus `knowsAbout` and a sales `contactPoint`. Ready-to-merge keys:

```json
"areaServed": [
  {"@type": "City", "name": "Ottawa"},
  {"@type": "Place", "name": "Kanata"},
  {"@type": "Place", "name": "Orléans"},
  {"@type": "Place", "name": "Nepean"},
  {"@type": "Place", "name": "Barrhaven"},
  {"@type": "City", "name": "Gatineau"},
  {"@type": "Country", "name": "Canada"}
],
"knowsAbout": [
  "Web design", "E-commerce websites", "Search engine optimisation",
  "Answer engine optimisation", "Local SEO", "Google Business Profile",
  "Schema markup", "Social media content", "Logo design", "Brand identity"
],
"contactPoint": {
  "@type": "ContactPoint",
  "telephone": "+16135193706",
  "contactType": "sales",
  "email": "sm@pixelandbrush.com",
  "areaServed": "CA",
  "availableLanguage": ["English"]
}
```

## 3. Question-led FAQ content and FAQPage JSON-LD, per page

How these were written:

- Each answer starts with the answer (Yes / No / the number / the definition), then gives the supporting detail.
- Each answer is 40 to 60 words (word counts in each table) and makes sense quoted on its own.
- Each answer names "Pixel and Brush" and, where it fits, "Ottawa", so the brand and place travel with the snippet.
- Questions use the wording people type or say to an AI assistant ("How much does a website cost in Ottawa?").
- "Rewrite of existing Q" keeps the page's current question and expands the answer using facts already on that page or elsewhere on the site. "NEW" adds a question answered only with facts already published on the site.

### Home (`index.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | Rewrite of existing Q | What services does Pixel and Brush offer? | 53 |
| 2 | NEW | Where is Pixel and Brush located? | 46 |
| 3 | Rewrite of existing Q | Do you work with businesses outside Ottawa? | 53 |
| 4 | Rewrite of existing Q | How long does a website take to build? | 53 |
| 5 | Rewrite of existing Q | What is the difference between SEO and AEO? | 55 |
| 6 | NEW | Why use one studio for web design, SEO, social media and branding? | 53 |
| 7 | Rewrite of existing Q | How do I get a quote from Pixel and Brush? | 46 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**What services does Pixel and Brush offer?**

Pixel and Brush is an Ottawa digital studio offering four services: custom web design, Google SEO and AEO (answer engine optimisation), social media content creation, and logo and branding. Most clients combine two or more, so their website, search presence, social feeds and brand identity look and sound like the same business everywhere.

**Where is Pixel and Brush located?**

Pixel and Brush is based in Ottawa, Ontario, Canada. The studio serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau, works remotely with clients across Canada, and takes on international projects over WhatsApp and video calls. Call (613) 519-3706 to talk about your project.

**Do you work with businesses outside Ottawa?**

Yes. Pixel and Brush is based in Ottawa, Ontario, but works with clients across Canada and internationally. Projects run smoothly over phone, WhatsApp and video calls, with updates shared on WhatsApp at every stage, so you do not need to be local to get a website, SEO, social content or a new brand.

**How long does a website take to build?**

A landing page usually takes 1 to 2 weeks to design and launch. A full multi-page business website takes 3 to 5 weeks, depending on how much content and how many features it needs. Pixel and Brush agrees the timeline with you up front, before work starts, and keeps you updated on WhatsApp.

**What is the difference between SEO and AEO?**

SEO (search engine optimisation) helps your website rank in Google search results and Google Maps. AEO (answer engine optimisation) structures your content so AI tools like ChatGPT, Gemini, Perplexity and Google AI Overviews understand it and recommend your business in their answers. Pixel and Brush does both together, because customers now search in both places.

**Why use one studio for web design, SEO, social media and branding?**

Using separate freelancers for your website, SEO, social media and logo often leaves a brand that looks different everywhere. Pixel and Brush plans all four as one system, so every touchpoint feels like the same business and each piece of work supports the others. You also deal with one team instead of four.

**How do I get a quote from Pixel and Brush?**

Call (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com with a short description of your project. Pixel and Brush usually replies within a few hours with questions, a plan and a clear quote. Quotes are free and there is no pressure to commit.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>What services does Pixel and Brush offer?</summary><p>Pixel and Brush is an Ottawa digital studio offering four services: custom web design, Google SEO and AEO (answer engine optimisation), social media content creation, and logo and branding. Most clients combine two or more, so their website, search presence, social feeds and brand identity look and sound like the same business everywhere.</p></details>
<details class="glass reveal"><summary>Where is Pixel and Brush located?</summary><p>Pixel and Brush is based in Ottawa, Ontario, Canada. The studio serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau, works remotely with clients across Canada, and takes on international projects over WhatsApp and video calls. Call (613) 519-3706 to talk about your project.</p></details>
<details class="glass reveal"><summary>Do you work with businesses outside Ottawa?</summary><p>Yes. Pixel and Brush is based in Ottawa, Ontario, but works with clients across Canada and internationally. Projects run smoothly over phone, WhatsApp and video calls, with updates shared on WhatsApp at every stage, so you do not need to be local to get a website, SEO, social content or a new brand.</p></details>
<details class="glass reveal"><summary>How long does a website take to build?</summary><p>A landing page usually takes 1 to 2 weeks to design and launch. A full multi-page business website takes 3 to 5 weeks, depending on how much content and how many features it needs. Pixel and Brush agrees the timeline with you up front, before work starts, and keeps you updated on WhatsApp.</p></details>
<details class="glass reveal"><summary>What is the difference between SEO and AEO?</summary><p>SEO (search engine optimisation) helps your website rank in Google search results and Google Maps. AEO (answer engine optimisation) structures your content so AI tools like ChatGPT, Gemini, Perplexity and Google AI Overviews understand it and recommend your business in their answers. Pixel and Brush does both together, because customers now search in both places.</p></details>
<details class="glass reveal"><summary>Why use one studio for web design, SEO, social media and branding?</summary><p>Using separate freelancers for your website, SEO, social media and logo often leaves a brand that looks different everywhere. Pixel and Brush plans all four as one system, so every touchpoint feels like the same business and each piece of work supports the others. You also deal with one team instead of four.</p></details>
<details class="glass reveal"><summary>How do I get a quote from Pixel and Brush?</summary><p>Call (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com with a short description of your project. Pixel and Brush usually replies within a few hours with questions, a plan and a clear quote. Quotes are free and there is no pressure to commit.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/#faq",
  "url": "https://pixelandbrush.com/",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What services does Pixel and Brush offer?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush is an Ottawa digital studio offering four services: custom web design, Google SEO and AEO (answer engine optimisation), social media content creation, and logo and branding. Most clients combine two or more, so their website, search presence, social feeds and brand identity look and sound like the same business everywhere."
      }
    },
    {
      "@type": "Question",
      "name": "Where is Pixel and Brush located?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush is based in Ottawa, Ontario, Canada. The studio serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau, works remotely with clients across Canada, and takes on international projects over WhatsApp and video calls. Call (613) 519-3706 to talk about your project."
      }
    },
    {
      "@type": "Question",
      "name": "Do you work with businesses outside Ottawa?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pixel and Brush is based in Ottawa, Ontario, but works with clients across Canada and internationally. Projects run smoothly over phone, WhatsApp and video calls, with updates shared on WhatsApp at every stage, so you do not need to be local to get a website, SEO, social content or a new brand."
      }
    },
    {
      "@type": "Question",
      "name": "How long does a website take to build?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A landing page usually takes 1 to 2 weeks to design and launch. A full multi-page business website takes 3 to 5 weeks, depending on how much content and how many features it needs. Pixel and Brush agrees the timeline with you up front, before work starts, and keeps you updated on WhatsApp."
      }
    },
    {
      "@type": "Question",
      "name": "What is the difference between SEO and AEO?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "SEO (search engine optimisation) helps your website rank in Google search results and Google Maps. AEO (answer engine optimisation) structures your content so AI tools like ChatGPT, Gemini, Perplexity and Google AI Overviews understand it and recommend your business in their answers. Pixel and Brush does both together, because customers now search in both places."
      }
    },
    {
      "@type": "Question",
      "name": "Why use one studio for web design, SEO, social media and branding?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Using separate freelancers for your website, SEO, social media and logo often leaves a brand that looks different everywhere. Pixel and Brush plans all four as one system, so every touchpoint feels like the same business and each piece of work supports the others. You also deal with one team instead of four."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get a quote from Pixel and Brush?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Call (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com with a short description of your project. Pixel and Brush usually replies within a few hours with questions, a plan and a clear quote. Quotes are free and there is no pressure to commit."
      }
    }
  ]
}
</script>
```

### Web Design (`web-design.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | Rewrite of existing Q | How much does a website cost in Ottawa? | 54 |
| 2 | Rewrite of existing Q | How long does it take to build a website? | 54 |
| 3 | Rewrite of existing Q | Will my website work on mobile phones? | 47 |
| 4 | Rewrite of existing Q | Can you redesign my existing website? | 54 |
| 5 | Rewrite of existing Q | Is SEO included with web design? | 52 |
| 6 | NEW | Do you build e-commerce websites and online stores? | 50 |
| 7 | NEW | Can I update my website myself after launch? | 51 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**How much does a website cost in Ottawa?**

The cost of a website depends on the number of pages and features you need: a landing page costs less than a multi-page business site, and an e-commerce store costs more. Pixel and Brush does not use one-size price lists. Call (613) 519-3706 or WhatsApp us for a clear, fixed quote for your project.

**How long does it take to build a website?**

A landing page usually takes 1 to 2 weeks. A full business website takes 3 to 5 weeks, depending on content and features. The process runs in four steps: a discovery call, design of the homepage and key pages, the build with SEO setup, then launch and training on how to edit your site.

**Will my website work on mobile phones?**

Yes. Every website Pixel and Brush builds is designed mobile-first and tested on phones, tablets and desktops before launch. Layouts adapt to each screen size, images are optimised for fast loading, and call and WhatsApp buttons stay easy to tap, because many visitors arrive on a phone.

**Can you redesign my existing website?**

Yes. Pixel and Brush can refresh your current website or rebuild it completely. When pages move or change, the studio sets up proper redirects so the Google rankings you have already earned are protected. A redesign is a good moment to fix speed, mobile layout, structure and calls to action at the same time.

**Is SEO included with web design?**

Yes, the on-page SEO basics are included with every website: fast loading, meta tags, proper headings, schema markup and an XML sitemap. Ongoing SEO and AEO work, such as keyword strategy, new content, local SEO and monthly reporting, is available as a separate monthly service through the Google SEO and AEO package.

**Do you build e-commerce websites and online stores?**

Yes. Pixel and Brush builds e-commerce stores with product pages, secure checkout and payment setup designed to make buying easy. Like every site the studio builds, online stores are mobile-first, optimised for speed and Core Web Vitals, and launched with SEO-ready structure so your products can be found on Google.

**Can I update my website myself after launch?**

Yes. Websites are built so you can edit your own text, photos and blog posts without calling a developer. At launch, Pixel and Brush connects analytics and shows you how to make changes. For HTML sites, the free Pixel and Brush Website Editor also lets you edit pages visually without coding.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>How much does a website cost in Ottawa?</summary><p>The cost of a website depends on the number of pages and features you need: a landing page costs less than a multi-page business site, and an e-commerce store costs more. Pixel and Brush does not use one-size price lists. Call (613) 519-3706 or WhatsApp us for a clear, fixed quote for your project.</p></details>
<details class="glass reveal"><summary>How long does it take to build a website?</summary><p>A landing page usually takes 1 to 2 weeks. A full business website takes 3 to 5 weeks, depending on content and features. The process runs in four steps: a discovery call, design of the homepage and key pages, the build with SEO setup, then launch and training on how to edit your site.</p></details>
<details class="glass reveal"><summary>Will my website work on mobile phones?</summary><p>Yes. Every website Pixel and Brush builds is designed mobile-first and tested on phones, tablets and desktops before launch. Layouts adapt to each screen size, images are optimised for fast loading, and call and WhatsApp buttons stay easy to tap, because many visitors arrive on a phone.</p></details>
<details class="glass reveal"><summary>Can you redesign my existing website?</summary><p>Yes. Pixel and Brush can refresh your current website or rebuild it completely. When pages move or change, the studio sets up proper redirects so the Google rankings you have already earned are protected. A redesign is a good moment to fix speed, mobile layout, structure and calls to action at the same time.</p></details>
<details class="glass reveal"><summary>Is SEO included with web design?</summary><p>Yes, the on-page SEO basics are included with every website: fast loading, meta tags, proper headings, schema markup and an XML sitemap. Ongoing SEO and AEO work, such as keyword strategy, new content, local SEO and monthly reporting, is available as a separate monthly service through the Google SEO and AEO package.</p></details>
<details class="glass reveal"><summary>Do you build e-commerce websites and online stores?</summary><p>Yes. Pixel and Brush builds e-commerce stores with product pages, secure checkout and payment setup designed to make buying easy. Like every site the studio builds, online stores are mobile-first, optimised for speed and Core Web Vitals, and launched with SEO-ready structure so your products can be found on Google.</p></details>
<details class="glass reveal"><summary>Can I update my website myself after launch?</summary><p>Yes. Websites are built so you can edit your own text, photos and blog posts without calling a developer. At launch, Pixel and Brush connects analytics and shows you how to make changes. For HTML sites, the free Pixel and Brush Website Editor also lets you edit pages visually without coding.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/web-design.html#faq",
  "url": "https://pixelandbrush.com/web-design.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does a website cost in Ottawa?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The cost of a website depends on the number of pages and features you need: a landing page costs less than a multi-page business site, and an e-commerce store costs more. Pixel and Brush does not use one-size price lists. Call (613) 519-3706 or WhatsApp us for a clear, fixed quote for your project."
      }
    },
    {
      "@type": "Question",
      "name": "How long does it take to build a website?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A landing page usually takes 1 to 2 weeks. A full business website takes 3 to 5 weeks, depending on content and features. The process runs in four steps: a discovery call, design of the homepage and key pages, the build with SEO setup, then launch and training on how to edit your site."
      }
    },
    {
      "@type": "Question",
      "name": "Will my website work on mobile phones?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Every website Pixel and Brush builds is designed mobile-first and tested on phones, tablets and desktops before launch. Layouts adapt to each screen size, images are optimised for fast loading, and call and WhatsApp buttons stay easy to tap, because many visitors arrive on a phone."
      }
    },
    {
      "@type": "Question",
      "name": "Can you redesign my existing website?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pixel and Brush can refresh your current website or rebuild it completely. When pages move or change, the studio sets up proper redirects so the Google rankings you have already earned are protected. A redesign is a good moment to fix speed, mobile layout, structure and calls to action at the same time."
      }
    },
    {
      "@type": "Question",
      "name": "Is SEO included with web design?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, the on-page SEO basics are included with every website: fast loading, meta tags, proper headings, schema markup and an XML sitemap. Ongoing SEO and AEO work, such as keyword strategy, new content, local SEO and monthly reporting, is available as a separate monthly service through the Google SEO and AEO package."
      }
    },
    {
      "@type": "Question",
      "name": "Do you build e-commerce websites and online stores?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pixel and Brush builds e-commerce stores with product pages, secure checkout and payment setup designed to make buying easy. Like every site the studio builds, online stores are mobile-first, optimised for speed and Core Web Vitals, and launched with SEO-ready structure so your products can be found on Google."
      }
    },
    {
      "@type": "Question",
      "name": "Can I update my website myself after launch?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Websites are built so you can edit your own text, photos and blog posts without calling a developer. At launch, Pixel and Brush connects analytics and shows you how to make changes. For HTML sites, the free Pixel and Brush Website Editor also lets you edit pages visually without coding."
      }
    }
  ]
}
</script>
```

### Google SEO & AEO (`seo-aeo.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | Rewrite of existing Q | What is AEO (answer engine optimisation)? | 52 |
| 2 | NEW | How do I get my business recommended by ChatGPT and other AI assistants? | 55 |
| 3 | Rewrite of existing Q | How long does SEO take to work? | 53 |
| 4 | Rewrite of existing Q | Can you guarantee the number one spot on Google? | 50 |
| 5 | Rewrite of existing Q | Do you do local SEO for Google Maps in Ottawa? | 51 |
| 6 | Rewrite of existing Q | Do I need a new website for SEO? | 57 |
| 7 | NEW | What schema markup do you add for SEO and AEO? | 52 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**What is AEO (answer engine optimisation)?**

AEO stands for answer engine optimisation. It is the practice of structuring website content so AI tools such as ChatGPT, Google Gemini, Perplexity and Google AI Overviews can understand it, trust it and recommend your business in their answers. It uses question-led content, direct answers, FAQs and schema markup alongside traditional SEO.

**How do I get my business recommended by ChatGPT and other AI assistants?**

AI assistants recommend businesses they can clearly understand and verify. That means allowing AI crawlers, publishing direct answers to customer questions, adding schema markup, keeping your name, phone and services consistent across the web, and earning mentions on trusted sites. Pixel and Brush handles these steps as part of its Google SEO and AEO service.

**How long does SEO take to work?**

Most businesses see early movement within 2 to 3 months and stronger results between 4 and 12 months. The timeline depends on how competitive your industry is in Ottawa and on the current state of your website. Pixel and Brush reports progress every month in plain language, covering rankings, traffic, calls and enquiries.

**Can you guarantee the number one spot on Google?**

No. No honest agency can guarantee a specific ranking, because Google controls its own results. What Pixel and Brush does guarantee is proven, white-hat work with no tricks that risk Google penalties, and transparent monthly reporting so you can see exactly what was done and how your rankings are moving.

**Do you do local SEO for Google Maps in Ottawa?**

Yes. Pixel and Brush optimises your Google Business Profile, including categories, services, photos and posts, and builds local signals such as citations and a reviews strategy. The goal is to get your business into the Google Maps pack for searches in Ottawa and nearby areas like Kanata, Orléans, Nepean and Barrhaven.

**Do I need a new website for SEO?**

Not always. Every SEO project starts with an audit of your site's technical health, content and competitors. If your current website has a solid foundation, Pixel and Brush optimises it. If it is holding you back, for example because it is slow or hard for Google to crawl, the studio explains why and what a fix involves.

**What schema markup do you add for SEO and AEO?**

Pixel and Brush adds structured data that helps Google and AI assistants understand your business, typically LocalBusiness, Service, FAQ and Breadcrumb schema. This markup tells search engines who you are, what you offer, where you work and which questions you answer, which supports rich results on Google and citations in AI answers.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>What is AEO (answer engine optimisation)?</summary><p>AEO stands for answer engine optimisation. It is the practice of structuring website content so AI tools such as ChatGPT, Google Gemini, Perplexity and Google AI Overviews can understand it, trust it and recommend your business in their answers. It uses question-led content, direct answers, FAQs and schema markup alongside traditional SEO.</p></details>
<details class="glass reveal"><summary>How do I get my business recommended by ChatGPT and other AI assistants?</summary><p>AI assistants recommend businesses they can clearly understand and verify. That means allowing AI crawlers, publishing direct answers to customer questions, adding schema markup, keeping your name, phone and services consistent across the web, and earning mentions on trusted sites. Pixel and Brush handles these steps as part of its Google SEO and AEO service.</p></details>
<details class="glass reveal"><summary>How long does SEO take to work?</summary><p>Most businesses see early movement within 2 to 3 months and stronger results between 4 and 12 months. The timeline depends on how competitive your industry is in Ottawa and on the current state of your website. Pixel and Brush reports progress every month in plain language, covering rankings, traffic, calls and enquiries.</p></details>
<details class="glass reveal"><summary>Can you guarantee the number one spot on Google?</summary><p>No. No honest agency can guarantee a specific ranking, because Google controls its own results. What Pixel and Brush does guarantee is proven, white-hat work with no tricks that risk Google penalties, and transparent monthly reporting so you can see exactly what was done and how your rankings are moving.</p></details>
<details class="glass reveal"><summary>Do you do local SEO for Google Maps in Ottawa?</summary><p>Yes. Pixel and Brush optimises your Google Business Profile, including categories, services, photos and posts, and builds local signals such as citations and a reviews strategy. The goal is to get your business into the Google Maps pack for searches in Ottawa and nearby areas like Kanata, Orléans, Nepean and Barrhaven.</p></details>
<details class="glass reveal"><summary>Do I need a new website for SEO?</summary><p>Not always. Every SEO project starts with an audit of your site's technical health, content and competitors. If your current website has a solid foundation, Pixel and Brush optimises it. If it is holding you back, for example because it is slow or hard for Google to crawl, the studio explains why and what a fix involves.</p></details>
<details class="glass reveal"><summary>What schema markup do you add for SEO and AEO?</summary><p>Pixel and Brush adds structured data that helps Google and AI assistants understand your business, typically LocalBusiness, Service, FAQ and Breadcrumb schema. This markup tells search engines who you are, what you offer, where you work and which questions you answer, which supports rich results on Google and citations in AI answers.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/seo-aeo.html#faq",
  "url": "https://pixelandbrush.com/seo-aeo.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is AEO (answer engine optimisation)?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AEO stands for answer engine optimisation. It is the practice of structuring website content so AI tools such as ChatGPT, Google Gemini, Perplexity and Google AI Overviews can understand it, trust it and recommend your business in their answers. It uses question-led content, direct answers, FAQs and schema markup alongside traditional SEO."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get my business recommended by ChatGPT and other AI assistants?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI assistants recommend businesses they can clearly understand and verify. That means allowing AI crawlers, publishing direct answers to customer questions, adding schema markup, keeping your name, phone and services consistent across the web, and earning mentions on trusted sites. Pixel and Brush handles these steps as part of its Google SEO and AEO service."
      }
    },
    {
      "@type": "Question",
      "name": "How long does SEO take to work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Most businesses see early movement within 2 to 3 months and stronger results between 4 and 12 months. The timeline depends on how competitive your industry is in Ottawa and on the current state of your website. Pixel and Brush reports progress every month in plain language, covering rankings, traffic, calls and enquiries."
      }
    },
    {
      "@type": "Question",
      "name": "Can you guarantee the number one spot on Google?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. No honest agency can guarantee a specific ranking, because Google controls its own results. What Pixel and Brush does guarantee is proven, white-hat work with no tricks that risk Google penalties, and transparent monthly reporting so you can see exactly what was done and how your rankings are moving."
      }
    },
    {
      "@type": "Question",
      "name": "Do you do local SEO for Google Maps in Ottawa?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pixel and Brush optimises your Google Business Profile, including categories, services, photos and posts, and builds local signals such as citations and a reviews strategy. The goal is to get your business into the Google Maps pack for searches in Ottawa and nearby areas like Kanata, Orléans, Nepean and Barrhaven."
      }
    },
    {
      "@type": "Question",
      "name": "Do I need a new website for SEO?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Not always. Every SEO project starts with an audit of your site's technical health, content and competitors. If your current website has a solid foundation, Pixel and Brush optimises it. If it is holding you back, for example because it is slow or hard for Google to crawl, the studio explains why and what a fix involves."
      }
    },
    {
      "@type": "Question",
      "name": "What schema markup do you add for SEO and AEO?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush adds structured data that helps Google and AI assistants understand your business, typically LocalBusiness, Service, FAQ and Breadcrumb schema. This markup tells search engines who you are, what you offer, where you work and which questions you answer, which supports rich results on Google and citations in AI answers."
      }
    }
  ]
}
</script>
```

### Social Media Content (`social-media-content.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | Rewrite of existing Q | Which social media platforms do you create content for? | 50 |
| 2 | Rewrite of existing Q | How many social media posts do I get per month? | 50 |
| 3 | Rewrite of existing Q | Do you post the content for us? | 49 |
| 4 | Rewrite of existing Q | Can you film videos for Instagram reels and TikTok? | 48 |
| 5 | NEW | What is included in a monthly social media content package? | 54 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**Which social media platforms do you create content for?**

Pixel and Brush creates content for Instagram, Facebook, TikTok, LinkedIn and YouTube Shorts. Each post, reel and story is sized and adapted for the platform it is going to, and all files are delivered in one folder, ready to publish. Your fonts, colours and tone stay consistent across every platform.

**How many social media posts do I get per month?**

Packages are flexible, ranging from a few posts a week to daily content. The right number depends on your goals, platforms and budget. Call (613) 519-3706 or WhatsApp Pixel and Brush and the studio will recommend a plan, then build a monthly content calendar of topics and formats around it.

**Do you post the content for us?**

Either option works. Pixel and Brush can deliver finished content ready for you to post yourself, or schedule and publish it for you. In both cases you review each month's posts first and can request changes directly on WhatsApp, so content is finalised only after you have reviewed it.

**Can you film videos for Instagram reels and TikTok?**

Pixel and Brush edits footage you record on your phone into polished vertical reels for Instagram, TikTok, Facebook and YouTube Shorts, and guides you on what to film. On-location shoots can be arranged on request. This keeps reels authentic to your business while still looking professional and on-brand.

**What is included in a monthly social media content package?**

A monthly package can include reels and short videos, carousels and graphic posts, captions and hashtags written in your voice, story templates and highlight covers, a planned monthly content calendar, and a monthly performance review of what worked and what to make more of. The exact mix is tailored to your platforms and goals.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>Which social media platforms do you create content for?</summary><p>Pixel and Brush creates content for Instagram, Facebook, TikTok, LinkedIn and YouTube Shorts. Each post, reel and story is sized and adapted for the platform it is going to, and all files are delivered in one folder, ready to publish. Your fonts, colours and tone stay consistent across every platform.</p></details>
<details class="glass reveal"><summary>How many social media posts do I get per month?</summary><p>Packages are flexible, ranging from a few posts a week to daily content. The right number depends on your goals, platforms and budget. Call (613) 519-3706 or WhatsApp Pixel and Brush and the studio will recommend a plan, then build a monthly content calendar of topics and formats around it.</p></details>
<details class="glass reveal"><summary>Do you post the content for us?</summary><p>Either option works. Pixel and Brush can deliver finished content ready for you to post yourself, or schedule and publish it for you. In both cases you review each month's posts first and can request changes directly on WhatsApp, so content is finalised only after you have reviewed it.</p></details>
<details class="glass reveal"><summary>Can you film videos for Instagram reels and TikTok?</summary><p>Pixel and Brush edits footage you record on your phone into polished vertical reels for Instagram, TikTok, Facebook and YouTube Shorts, and guides you on what to film. On-location shoots can be arranged on request. This keeps reels authentic to your business while still looking professional and on-brand.</p></details>
<details class="glass reveal"><summary>What is included in a monthly social media content package?</summary><p>A monthly package can include reels and short videos, carousels and graphic posts, captions and hashtags written in your voice, story templates and highlight covers, a planned monthly content calendar, and a monthly performance review of what worked and what to make more of. The exact mix is tailored to your platforms and goals.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/social-media-content.html#faq",
  "url": "https://pixelandbrush.com/social-media-content.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Which social media platforms do you create content for?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush creates content for Instagram, Facebook, TikTok, LinkedIn and YouTube Shorts. Each post, reel and story is sized and adapted for the platform it is going to, and all files are delivered in one folder, ready to publish. Your fonts, colours and tone stay consistent across every platform."
      }
    },
    {
      "@type": "Question",
      "name": "How many social media posts do I get per month?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Packages are flexible, ranging from a few posts a week to daily content. The right number depends on your goals, platforms and budget. Call (613) 519-3706 or WhatsApp Pixel and Brush and the studio will recommend a plan, then build a monthly content calendar of topics and formats around it."
      }
    },
    {
      "@type": "Question",
      "name": "Do you post the content for us?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Either option works. Pixel and Brush can deliver finished content ready for you to post yourself, or schedule and publish it for you. In both cases you review each month's posts first and can request changes directly on WhatsApp, so content is finalised only after you have reviewed it."
      }
    },
    {
      "@type": "Question",
      "name": "Can you film videos for Instagram reels and TikTok?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush edits footage you record on your phone into polished vertical reels for Instagram, TikTok, Facebook and YouTube Shorts, and guides you on what to film. On-location shoots can be arranged on request. This keeps reels authentic to your business while still looking professional and on-brand."
      }
    },
    {
      "@type": "Question",
      "name": "What is included in a monthly social media content package?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A monthly package can include reels and short videos, carousels and graphic posts, captions and hashtags written in your voice, story templates and highlight covers, a planned monthly content calendar, and a monthly performance review of what worked and what to make more of. The exact mix is tailored to your platforms and goals."
      }
    }
  ]
}
</script>
```

### Logo & Branding (`logo-branding.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | Rewrite of existing Q | How long does logo design take? | 51 |
| 2 | Rewrite of existing Q | What files will I receive with my logo? | 52 |
| 3 | Rewrite of existing Q | Do I own the logo you design? | 49 |
| 4 | Rewrite of existing Q | Can you refresh my existing logo? | 47 |
| 5 | NEW | What is included in a brand identity package? | 53 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**How long does logo design take?**

A logo usually takes 1 to 2 weeks from the brand questionnaire to final files. A full brand identity, including colours, typography, guidelines and a social media kit, takes 2 to 4 weeks. The process moves through four stages: questionnaire, initial concepts with rationale, refinement of your chosen direction, and delivery.

**What files will I receive with my logo?**

You receive vector files in AI, SVG and PDF format, plus PNG and JPG versions for web and social media. Files cover the primary logo and its variations, such as secondary, icon and single-colour versions, along with a short brand guide covering your colours, fonts and how to use the logo correctly.

**Do I own the logo you design?**

Yes. Once the project is complete, you own the final logo and all rights to it. Every logo Pixel and Brush designs is an original concept built around your business, never a stock icon, so you can use it freely on your website, signage, packaging, social media and print.

**Can you refresh my existing logo?**

Yes. Pixel and Brush can modernise your current logo while keeping the recognition you have already built with customers. A refresh can include cleaner shapes, updated colours and typography, and new variations that work at every size, from a small social media icon to a shop sign.

**What is included in a brand identity package?**

A brand identity from Pixel and Brush can include a custom logo with variations, a colour palette and font pairing, short brand guidelines, a social media kit with profile images, cover banners and post templates, and stationery such as business cards, letterheads and email signatures. You see several concept directions before refining one.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>How long does logo design take?</summary><p>A logo usually takes 1 to 2 weeks from the brand questionnaire to final files. A full brand identity, including colours, typography, guidelines and a social media kit, takes 2 to 4 weeks. The process moves through four stages: questionnaire, initial concepts with rationale, refinement of your chosen direction, and delivery.</p></details>
<details class="glass reveal"><summary>What files will I receive with my logo?</summary><p>You receive vector files in AI, SVG and PDF format, plus PNG and JPG versions for web and social media. Files cover the primary logo and its variations, such as secondary, icon and single-colour versions, along with a short brand guide covering your colours, fonts and how to use the logo correctly.</p></details>
<details class="glass reveal"><summary>Do I own the logo you design?</summary><p>Yes. Once the project is complete, you own the final logo and all rights to it. Every logo Pixel and Brush designs is an original concept built around your business, never a stock icon, so you can use it freely on your website, signage, packaging, social media and print.</p></details>
<details class="glass reveal"><summary>Can you refresh my existing logo?</summary><p>Yes. Pixel and Brush can modernise your current logo while keeping the recognition you have already built with customers. A refresh can include cleaner shapes, updated colours and typography, and new variations that work at every size, from a small social media icon to a shop sign.</p></details>
<details class="glass reveal"><summary>What is included in a brand identity package?</summary><p>A brand identity from Pixel and Brush can include a custom logo with variations, a colour palette and font pairing, short brand guidelines, a social media kit with profile images, cover banners and post templates, and stationery such as business cards, letterheads and email signatures. You see several concept directions before refining one.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/logo-branding.html#faq",
  "url": "https://pixelandbrush.com/logo-branding.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How long does logo design take?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A logo usually takes 1 to 2 weeks from the brand questionnaire to final files. A full brand identity, including colours, typography, guidelines and a social media kit, takes 2 to 4 weeks. The process moves through four stages: questionnaire, initial concepts with rationale, refinement of your chosen direction, and delivery."
      }
    },
    {
      "@type": "Question",
      "name": "What files will I receive with my logo?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You receive vector files in AI, SVG and PDF format, plus PNG and JPG versions for web and social media. Files cover the primary logo and its variations, such as secondary, icon and single-colour versions, along with a short brand guide covering your colours, fonts and how to use the logo correctly."
      }
    },
    {
      "@type": "Question",
      "name": "Do I own the logo you design?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Once the project is complete, you own the final logo and all rights to it. Every logo Pixel and Brush designs is an original concept built around your business, never a stock icon, so you can use it freely on your website, signage, packaging, social media and print."
      }
    },
    {
      "@type": "Question",
      "name": "Can you refresh my existing logo?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pixel and Brush can modernise your current logo while keeping the recognition you have already built with customers. A refresh can include cleaner shapes, updated colours and typography, and new variations that work at every size, from a small social media icon to a shop sign."
      }
    },
    {
      "@type": "Question",
      "name": "What is included in a brand identity package?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "A brand identity from Pixel and Brush can include a custom logo with variations, a colour palette and font pairing, short brand guidelines, a social media kit with profile images, cover banners and post templates, and stationery such as business cards, letterheads and email signatures. You see several concept directions before refining one."
      }
    }
  ]
}
</script>
```

### About (`about.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | NEW | What is Pixel and Brush? | 54 |
| 2 | NEW | Who will I work with at Pixel and Brush? | 48 |
| 3 | NEW | How does Pixel and Brush work with clients? | 49 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**What is Pixel and Brush?**

Pixel and Brush is a digital studio based in Ottawa, Ontario, Canada. It combines web design, Google SEO and AEO, social media content and logo and branding under one roof. The name reflects the approach: the precision of pixels and the creativity of a brush, combined to build brands that look great and perform.

**Who will I work with at Pixel and Brush?**

You talk directly to the people doing the work, not an account manager or call centre. You can reach the studio by phone at (613) 519-3706 or on WhatsApp at (613) 704-3026, and you get updates on WhatsApp at every stage of your project, from discovery through to launch.

**How does Pixel and Brush work with clients?**

Pixel and Brush gives clear quotes, clear timelines and plain-language reports. Deadlines are agreed up front and kept. Every project follows four stages: discover your goals, design, build and launch, then grow with ongoing content and improvements. All work is measured by results such as calls, leads and sales.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>What is Pixel and Brush?</summary><p>Pixel and Brush is a digital studio based in Ottawa, Ontario, Canada. It combines web design, Google SEO and AEO, social media content and logo and branding under one roof. The name reflects the approach: the precision of pixels and the creativity of a brush, combined to build brands that look great and perform.</p></details>
<details class="glass reveal"><summary>Who will I work with at Pixel and Brush?</summary><p>You talk directly to the people doing the work, not an account manager or call centre. You can reach the studio by phone at (613) 519-3706 or on WhatsApp at (613) 704-3026, and you get updates on WhatsApp at every stage of your project, from discovery through to launch.</p></details>
<details class="glass reveal"><summary>How does Pixel and Brush work with clients?</summary><p>Pixel and Brush gives clear quotes, clear timelines and plain-language reports. Deadlines are agreed up front and kept. Every project follows four stages: discover your goals, design, build and launch, then grow with ongoing content and improvements. All work is measured by results such as calls, leads and sales.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/about.html#faq",
  "url": "https://pixelandbrush.com/about.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is Pixel and Brush?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush is a digital studio based in Ottawa, Ontario, Canada. It combines web design, Google SEO and AEO, social media content and logo and branding under one roof. The name reflects the approach: the precision of pixels and the creativity of a brush, combined to build brands that look great and perform."
      }
    },
    {
      "@type": "Question",
      "name": "Who will I work with at Pixel and Brush?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You talk directly to the people doing the work, not an account manager or call centre. You can reach the studio by phone at (613) 519-3706 or on WhatsApp at (613) 704-3026, and you get updates on WhatsApp at every stage of your project, from discovery through to launch."
      }
    },
    {
      "@type": "Question",
      "name": "How does Pixel and Brush work with clients?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush gives clear quotes, clear timelines and plain-language reports. Deadlines are agreed up front and kept. Every project follows four stages: discover your goals, design, build and launch, then grow with ongoing content and improvements. All work is measured by results such as calls, leads and sales."
      }
    }
  ]
}
</script>
```

### Contact (`contact.html`)

| # | Status | Question | Words |
|---|---|---|---|
| 1 | NEW | How do I contact Pixel and Brush? | 46 |
| 2 | NEW | How quickly does Pixel and Brush reply? | 48 |
| 3 | NEW | What areas does Pixel and Brush serve? | 47 |

Visible Q&A copy (for the body/markup owner; must match the JSON-LD word for word):

**How do I contact Pixel and Brush?**

Call Pixel and Brush at (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com. You can also see recent work on Instagram at @pixel.andbrush. Phone and WhatsApp are the fastest ways to get a quote for web design, SEO, social media content or branding.

**How quickly does Pixel and Brush reply?**

Pixel and Brush usually replies within a few hours. When you send a short description of your project by phone, WhatsApp or email, the studio responds with questions, a suggested plan and a clear quote. Quotes are free, and there is no pressure or commitment to go ahead.

**What areas does Pixel and Brush serve?**

Pixel and Brush is based in Ottawa and serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau. The studio also works remotely with clients from coast to coast across Canada and takes on international projects, using WhatsApp and video calls to keep everything moving smoothly.

Visible markup, matching the page's existing `.faq` pattern (replace the contents of `<div class="faq">`; add the section if the page has none):

```html
<div class="faq">
<details class="glass reveal"><summary>How do I contact Pixel and Brush?</summary><p>Call Pixel and Brush at (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com. You can also see recent work on Instagram at @pixel.andbrush. Phone and WhatsApp are the fastest ways to get a quote for web design, SEO, social media content or branding.</p></details>
<details class="glass reveal"><summary>How quickly does Pixel and Brush reply?</summary><p>Pixel and Brush usually replies within a few hours. When you send a short description of your project by phone, WhatsApp or email, the studio responds with questions, a suggested plan and a clear quote. Quotes are free, and there is no pressure or commitment to go ahead.</p></details>
<details class="glass reveal"><summary>What areas does Pixel and Brush serve?</summary><p>Pixel and Brush is based in Ottawa and serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau. The studio also works remotely with clients from coast to coast across Canada and takes on international projects, using WhatsApp and video calls to keep everything moving smoothly.</p></details>
</div>
```

FAQPage JSON-LD. Either replace the existing `{"@type": "FAQPage", ...}` node inside the page's `@graph` with this object (without the `@context` key), or delete that node and paste this standalone block. Never leave two FAQPage nodes on one page.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://pixelandbrush.com/contact.html#faq",
  "url": "https://pixelandbrush.com/contact.html",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How do I contact Pixel and Brush?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Call Pixel and Brush at (613) 519-3706, send a WhatsApp message to (613) 704-3026, or email sm@pixelandbrush.com. You can also see recent work on Instagram at @pixel.andbrush. Phone and WhatsApp are the fastest ways to get a quote for web design, SEO, social media content or branding."
      }
    },
    {
      "@type": "Question",
      "name": "How quickly does Pixel and Brush reply?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush usually replies within a few hours. When you send a short description of your project by phone, WhatsApp or email, the studio responds with questions, a suggested plan and a clear quote. Quotes are free, and there is no pressure or commitment to go ahead."
      }
    },
    {
      "@type": "Question",
      "name": "What areas does Pixel and Brush serve?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pixel and Brush is based in Ottawa and serves local businesses across Ottawa, Kanata, Orléans, Nepean, Barrhaven and Gatineau. The studio also works remotely with clients from coast to coast across Canada and takes on international projects, using WhatsApp and video calls to keep everything moving smoothly."
      }
    }
  ]
}
</script>
```

## 4. Entity and brand consistency checklist

AI systems decide whether to recommend a business by matching the same facts across many sources. Mismatches lower confidence. Use these exact values everywhere: website, schema, llms.txt, every profile and directory listing.

| Field | Canonical value | Notes |
|---|---|---|
| Business name | Pixel and Brush | Write "and" in text, listings and schema. The "PIXEL & BRUSH" wordmark is fine as a logo, but do not list the business as "Pixel & Brush" or "PixelandBrush" in directories. |
| Category | Digital studio: web design, SEO and AEO, social media content, logo and branding | Primary GBP category suggestion: "Website designer". Secondary: "Internet marketing service", "Marketing agency", "Graphic designer". **[OWNER]** confirm. |
| One-line description | Pixel and Brush is a digital studio in Ottawa offering web design, Google SEO and AEO, social media content creation, and logo and branding. | Already the schema `description`. Reuse word for word as the short bio on every profile. |
| Location | Ottawa, Ontario, Canada | No street address is published. List as a service-area business and hide the address on Google Business Profile unless clients visit in person. **[OWNER]** |
| Service area | Ottawa, Kanata, Orléans, Nepean, Barrhaven, Gatineau; Canada-wide remote; international | Same list as contact.html. |
| Phone | (613) 519-3706 | Schema: +16135193706. Never use a different tracking number in listings. |
| Email | sm@pixelandbrush.com | |
| Website | https://pixelandbrush.com/ | Always https, no www (the CNAME is the apex domain). |
| WhatsApp | (613) 704-3026 / https://wa.me/16137043026 | |
| Instagram | @pixel.andbrush | WhatsApp now uses the business number (613) 704-3026 (wa.me/16137043026), so there is no second handle to keep consistent. When claiming new profiles, try `pixelandbrush` first and keep one handle everywhere. |
| Services (names) | Web Design; Google SEO & AEO; Social Media Content; Logo & Branding | Use these four names, in this order, everywhere. |
| Logo | https://pixelandbrush.com/assets/logo.svg | Upload a square PNG export of the same logo to every profile. |
| Hours | Not published | **[OWNER]** Decide hours and use the same ones on GBP, Bing, Apple and Yelp. Then add `openingHoursSpecification` to the schema. |

Checklist:

- [ ] Name, phone and website identical on the site, in schema, in llms.txt and on every listing below
- [ ] Same one-line description reused on every profile
- [ ] Every official profile URL added to the schema `sameAs`
- [ ] Every profile links back to https://pixelandbrush.com/
- [ ] Meta description grammar fixed ("an Ottawa")
- [ ] llms.txt and llms-full.txt updated in the same commit as any fact change on the site
- [ ] No listing anywhere shows prices, reviews or claims that the website does not support

## 5. Off-site citation sources to pursue

AI answers about "best web designer in Ottawa" lean heavily on third-party sources: map listings, agency directories, review platforms and local "best of" lists. Pursue them in this order. Every listing must be claimed by the owner with real details, and reviews must come from real clients. Never buy reviews or post fake ones, because the platforms remove them and AI engines lose trust in the business.

### Priority 1: map and assistant data sources (week 1)

| Source | Why it matters for AI |
|---|---|
| Google Business Profile | Main input for Google Maps, local results and Gemini / AI Overviews local answers. Add all four services, the service area, photos of work, and weekly posts. Ask past clients for honest reviews. |
| Bing Places for Business | Bing's index feeds ChatGPT search and Microsoft Copilot. Import from Google Business Profile to keep data identical. |
| Bing Webmaster Tools | Submit https://pixelandbrush.com/sitemap.xml and turn on IndexNow so ChatGPT search sees new pages quickly. |
| Google Search Console | Submit the sitemap; check the FAQ structured data report after the Section 3 changes ship. |
| Apple Business Connect | Feeds Apple Maps, Siri and Apple Intelligence. |

### Priority 2: agency directories that AI tools cite for "best agency" questions (weeks 2 to 4)

| Source | Notes |
|---|---|
| Clutch (clutch.co) | Often cited for "top web design companies in Ottawa". Profiles rank on verified client reviews, which Clutch collects by phone or form. |
| The Manifest, DesignRush, GoodFirms, Sortlist, UpCity | Agency directories with city category pages that AI tools often cite. Free profiles. Choose the Ottawa location and the web design, SEO and branding categories. |
| Behance and Dribbble | Portfolios for the logo, branding and web design work, linking back to the site. They count as entity signals for the design services. |
| LinkedIn company page | Strong entity signal; use the canonical description and link the website. |
| Facebook business page | Needed for local trust signals and for the Facebook content service. |

### Priority 3: Canadian and local citations (month 2)

| Source | Notes |
|---|---|
| Yelp Canada | Used by several AI assistants for local recommendations. |
| Yellow Pages Canada (yp.ca), Canada411, 411.ca | Core Canadian business directories. Keep the name, phone and website identical to the site. |
| Better Business Bureau (BBB) serving Eastern and Northern Ontario | Accreditation is optional; a basic listing still adds a consistent citation. |
| Ottawa Board of Trade membership directory | Local authority signal, if membership fits the budget. **[OWNER]** |
| Invest Ottawa / Ottawa small-business community events | Speaking or sponsoring earns local mentions and links. |

### Priority 4: earned mentions (ongoing)

| Tactic | Notes |
|---|---|
| Curated "best of Ottawa" lists (for example Expertise.com, ThreeBestRated.ca, and local blog round-ups) | These pages are frequently cited by Perplexity and ChatGPT. Most have a free nomination or review process; follow it, and never pay for a fake placement. |
| Client credits | Ask clients to add "Website by Pixel and Brush" with a link in their footer, with permission. Each one is a real, checkable citation. |
| Case studies | When a client agrees, publish a short case study (problem, work done, real measured result). Real outcomes are what AI engines quote. Do not publish numbers you cannot show. |
| Reddit and local forums (r/ottawa, r/smallbusiness) | Join only as a helpful expert, disclosed as Pixel and Brush. Answer questions; do not post self-promotional spam. |
| Guest articles and podcasts | Ottawa business publications and podcasts on SEO/AEO for local businesses. Use the AEO explainer content from seo-aeo.html. |

## 6. Measuring AI visibility

Run these prompts monthly in ChatGPT (search on), Claude (web search on), Perplexity, Gemini and Google (check AI Overviews). Record for each one whether Pixel and Brush is mentioned, whether it is linked, and which source is cited.

1. Best web design company in Ottawa
2. Who can build a website for my small business in Ottawa?
3. Ottawa SEO agency for local businesses
4. What is AEO and who offers AEO services in Ottawa?
5. Logo designer in Ottawa
6. Social media content creation agency Ottawa
7. Web designer in Kanata / Orléans / Barrhaven / Gatineau
8. How much does a website cost in Ottawa?
9. Agency that does web design, SEO and branding together in Ottawa
10. What is Pixel and Brush? (brand query: checks that facts are correct)

Also check monthly:

- GitHub Pages has no server logs. Use Cloudflare (if the domain is ever proxied) or Search Console / Bing Webmaster crawl stats to see crawler activity.
- In Google Analytics, track referral sessions from chatgpt.com, perplexity.ai, gemini.google.com, claude.ai and copilot.microsoft.com.

## 7. 30-day roadmap

| Days | Work | Owner |
|---|---|---|
| 1 | Deploy robots.txt, llms.txt, llms-full.txt (this commit) | Done |
| 1 to 3 | Apply Section 3 FAQ markup and JSON-LD to all 7 pages; fix "a Ottawa" | Body and head agents |
| 1 to 7 | Claim and complete Google Business Profile, Bing Places, Apple Business Connect; submit sitemap to Search Console and Bing Webmaster Tools | **[OWNER]** |
| 7 to 21 | Create Clutch, LinkedIn, Facebook, Behance profiles; add each to `sameAs` | **[OWNER]** + head agent |
| 14 to 30 | Ask 3 to 5 past clients for honest Google and Clutch reviews; ask for footer credits | **[OWNER]** |
| 30 | First run of the Section 6 prompt set; record a baseline | Any |
