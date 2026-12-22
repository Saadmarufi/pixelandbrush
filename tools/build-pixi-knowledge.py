#!/usr/bin/env python3
"""Build assets/pixi-knowledge.json, the knowledge base Pixi (the website chat assistant) answers from.

It collects every FAQ published on the site (from each page's FAQPage structured data),
plus business facts, services, prices and blog articles. Run it from the repository root
after changing page FAQs, prices or business details:

    python3 tools/build-pixi-knowledge.py
"""
import glob
import json
import re

SITE = "https://pixelandbrush.com/"

FACTS = {
    "name": "Pixel and Brush",
    "phone": "(613) 519-3706",
    "phone_link": "tel:+16135193706",
    "whatsapp": "https://wa.me/16135193706",
    "email": "sm@pixelandbrush.com",
    "instagram": "https://www.instagram.com/pixel.andbrush/",
    "location": "Ottawa, Ontario, Canada (service-area business; works with clients across Canada)",
    "hours": "Monday to Friday, 8:00 am to 6:00 pm Eastern Time",
}

# Hand-written entries for questions that no page FAQ covers directly.
# k = extra keywords that help the instant (offline) matcher.
EXTRA = [
    {"q": "What are your business hours?", "a": "Pixel and Brush is open Monday to Friday, 8:00 am to 6:00 pm Eastern Time. You can send a WhatsApp message any time and we'll reply during business hours.", "k": ["hours", "open", "opening", "closed", "time", "weekend", "saturday", "sunday"], "link": "contact"},
    {"q": "How can I contact Pixel and Brush?", "a": "Call (613) 519-3706, message us on WhatsApp at (613) 519-3706, or email sm@pixelandbrush.com. Quotes are free and there's no pressure.", "k": ["contact", "phone", "call", "email", "whatsapp", "reach", "talk", "number"], "link": "contact"},
    {"q": "Where are you located?", "a": "Pixel and Brush is based in Ottawa, Ontario, and serves Ottawa, Toronto, Montreal and the rest of Ontario. We also work remotely with clients across Canada.", "k": ["location", "located", "where", "address", "office", "ottawa", "kanata", "orleans", "nepean", "barrhaven", "gatineau"], "link": "about"},
    {"q": "What services do you offer?", "a": "Pixel and Brush focuses on web design (HTML, WordPress, WooCommerce, Shopify and Odoo) and custom illustration with vector files. We also design logos and offer monthly website maintenance.", "k": ["services", "offer", "do", "provide", "help"], "link": "#services"},
    {"q": "How much does a website cost?", "a": "A one-page website is $199 one-time and a static website of up to 7 pages is $299 one-time. WordPress is $150/month and a WooCommerce store is $199/month, both with no setup fee and a 12-month minimum. All prices are in Canadian dollars.", "k": ["price", "prices", "pricing", "cost", "costs", "much", "cheap", "budget", "website", "quote", "rate", "rates"], "link": "pricing"},
    {"q": "How much is a one-page website?", "a": "A one-page website is $199 one-time. It's mobile-friendly and includes call, WhatsApp and contact buttons, SEO basics and a free logo design. Optional maintenance starts at $79/month.", "k": ["one", "page", "landing", "single", "price", "cost"], "link": "pricing"},
    {"q": "How much is a static website?", "a": "A static website of up to 7 pages is $299 one-time. It's fast, secure and mobile-friendly, with SEO basics and a free logo design included. Optional maintenance starts at $79/month.", "k": ["static", "html", "five", "pages", "small", "price", "cost"], "link": "pricing"},
    {"q": "How much is a WordPress website?", "a": "A WordPress website is $150/month with no setup fee and a 12-month minimum. It includes up to 7 pages, a free logo design, hosting, SSL, backups, updates and 1 hour of edits every month.", "k": ["wordpress", "wp", "monthly", "price", "cost", "plan"], "link": "pricing"},
    {"q": "How much is an online store?", "a": "A WooCommerce online store is $199/month with no setup fee and a 12-month minimum. It includes up to 25 products, payments, shipping and tax setup, and 2 hours of edits every month. Shopify stores start from $1,490.", "k": ["store", "shop", "ecommerce", "e-commerce", "woocommerce", "online", "sell", "products", "price", "cost"], "link": "pricing"},
    {"q": "Do you work with Shopify?", "a": "Yes. Shopify customization starts from $395 and a new Shopify store starts from $1,490. You always own your Shopify account.", "k": ["shopify", "theme", "store", "price", "cost"], "link": "pricing"},
    {"q": "Do you set up Odoo?", "a": "Yes. Odoo Starter setup starts from $1,490 for the Odoo website and core business apps, scoped to your workflow. Larger Odoo projects get a clear fixed quote before we start.", "k": ["odoo", "erp", "inventory", "accounting", "crm"], "link": "pricing"},
    {"q": "How much does SEO cost?", "a": "SEO basics are included with every website. Local SEO Starter is $99/month and SEO + AEO starts from $149/month, both with a 3-month minimum.", "k": ["seo", "aeo", "price", "cost", "google", "ranking", "rank", "monthly", "local"], "link": "pricing"},
    {"q": "How much is website maintenance?", "a": "Website maintenance from Pixel and Brush costs $79 a month for Essential, $139 a month for Plus and $397 a month for Premium, in Canadian dollars before tax. Essential covers hosting, backups, updates and monitoring. Plus adds 1 hour of edits a month and Premium includes 4 hours.", "k": ["maintenance", "maintain", "care", "hosting", "backup", "backups", "updates", "plan", "price", "cost", "monthly", "security"], "link": "website-maintenance"},
    {"q": "Do you do illustration?", "a": "Yes. We draw mascots, icons, scenes, diagrams, patterns and more in any style. You get AI, SVG, EPS and PDF vector files plus PNG and JPG. Every illustration gets a free, fixed quote.", "k": ["illustration", "illustrations", "illustrate", "drawing", "draw", "mascot", "character", "icon", "icons", "vector", "svg", "eps", "art", "artwork", "cartoon"], "link": "illustration"},
    {"q": "Do you work in Toronto, Montreal or elsewhere in Ontario?", "a": "Yes. We work with businesses in Toronto, Montreal, across Ontario and anywhere in Canada by phone, WhatsApp and video call. Prices are the same in every city.", "k": ["toronto", "montreal", "ontario", "canada", "gta", "city", "area", "areas", "serve", "remote"], "link": "service-areas"},
    {"q": "What is your hourly rate?", "a": "Extra work outside a plan is $85/hour, or $300 for a prepaid block of 4 hours. We always give you an estimate before starting.", "k": ["hourly", "hour", "rate", "extra", "changes", "edits"], "link": "pricing"},
    {"q": "Do I own my website?", "a": "Yes. Your domain is registered in your name and you own your content. On monthly WordPress plans you can buy the site outright for $490 after 12 months, or for free after 24 months.", "k": ["own", "ownership", "buyout", "buy", "cancel", "domain", "mine"], "link": "pricing"},
    {"q": "Do you design logos?", "a": "Yes. Pixel and Brush designs logos and full brand identities. You can also sketch your idea with our free logo maker and send it to us.", "k": ["logo", "logos", "brand", "branding", "identity", "design"], "link": "logo-branding"},
    {"q": "Do you create social media content?", "a": "Yes. We plan and produce Reels, carousels, posts and stories for Instagram, Facebook, TikTok, LinkedIn and YouTube Shorts, with captions, hashtags and a monthly content calendar.", "k": ["social", "media", "instagram", "facebook", "tiktok", "reels", "posts", "content", "linkedin"], "link": "social-media-content"},
    {"q": "What free tools do you have?", "a": "We have three free tools: a Website Planner that sketches your site and gives you a quote, a Website Editor to edit an HTML site without coding, and a Logo Maker to sketch a logo idea.", "k": ["free", "tools", "planner", "editor", "maker", "tool"], "link": "website-planner"},
    {"q": "Do you have a blog?", "a": "Yes. Our blog has plain-English guides on web design, SEO, AEO, social media and branding for Ottawa small businesses.", "k": ["blog", "articles", "guides", "tips", "read"], "link": "blog"},
    {"q": "Are taxes included in the price?", "a": "All prices are in Canadian dollars. Any applicable sales tax is shown separately on your invoice.", "k": ["tax", "taxes", "hst", "gst", "included"], "link": "pricing"},
]


def link_for(path):
    """Page link without .html: "pricing.html" -> "pricing", "index.html" -> ""."""
    return "" if path == "index.html" else path[:-len(".html")]


def page_url(path):
    return SITE + link_for(path)


def faqs_from_pages():
    out, seen = [], set()
    for path in sorted(glob.glob("*.html")):
        html = open(path, encoding="utf-8").read()
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            try:
                data = json.loads(block)
            except json.JSONDecodeError:
                continue
            nodes = data.get("@graph", [data]) if isinstance(data, dict) else data
            for node in nodes:
                if not isinstance(node, dict) or node.get("@type") != "FAQPage":
                    continue
                for item in node.get("mainEntity", []):
                    q = item.get("name", "").strip()
                    a = item.get("acceptedAnswer", {}).get("text", "").strip()
                    if q and a and q.lower() not in seen:
                        seen.add(q.lower())
                        out.append({"q": q, "a": a, "k": [], "link": link_for(path)})
    return out


def blog_posts():
    posts = []
    for path in sorted(glob.glob("blog-*.html")):
        html = open(path, encoding="utf-8").read()
        title = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S)
        desc = re.search(r'<meta name="description" content="([^"]*)"', html)
        if title:
            posts.append({"title": re.sub(r"<[^>]+>", "", title.group(1)).strip(),
                          "summary": desc.group(1) if desc else "", "link": link_for(path)})
    return posts


def main():
    entries = EXTRA + faqs_from_pages()
    kb = {"facts": FACTS, "entries": entries, "posts": blog_posts()}
    with open("assets/pixi-knowledge.json", "w", encoding="utf-8") as f:
        json.dump(kb, f, ensure_ascii=False, indent=1)
    print(f"assets/pixi-knowledge.json: {len(entries)} answers, {len(kb['posts'])} blog posts")


if __name__ == "__main__":
    main()
