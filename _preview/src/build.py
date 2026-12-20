"""Builds the three homepage concepts from the live index.html.
Keeps every title, meta tag, structured data block, heading and section text the live page has,
swaps the design layer and adds the logo intro and tagline reveal.
Usage: python3 build.py <repo> <outdir> [--once]
"""
import re, sys, os, shutil, html

repo, out = sys.argv[1], sys.argv[2]
ONCE = '--once' in sys.argv
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(repo, 'index.html'), encoding='utf-8').read()
lines = src.split('\n')
navy = open(os.path.join(here, 'navy.d')).read()
amber = open(os.path.join(here, 'amber.d')).read()

def between(start_pat, end_pat):
    a = src.index(start_pat); b = src.index(end_pat, a)
    return src[a:b]

# ---------- logo pieces ----------
SQ = [(246,107,'n'),(462,323,'n'),(246,539,'a'),(462,755,'d'),(246,971,'d')]
COL = {'n':'var(--mk-n,#0E2533)','d':'var(--mk-d,#10181E)','a':'#F49B0C'}
def rects(kinds, cls=''):
    return ''.join(f'<rect{cls} x="{x}" y="{y}" width="216" height="216" style="fill:{COL[k]}"/>' for x,y,k in SQ if k in kinds)
def mark_svg(n='#0E2533', d='#10181E'):
    r = lambda kinds: ''.join(f'<rect x="{x}" y="{y}" width="216" height="216" fill="{ {"n":n,"d":d,"a":"#F49B0C"}[k] }"/>' for x,y,k in SQ if k in kinds)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="230 90 1520 1820">'
            f'<path fill="#F49B0C" d="{amber}"/>{r("d")}<path fill="{n}" d="{navy}"/>{r("na")}</svg>')

INTRO = ('<div class="intro" aria-hidden="true"><div class="intro-in">'
         '<svg viewBox="230 90 1520 1820" width="180" height="216" focusable="false">'
         f'<path class="ia" fill="#F49B0C" d="{amber}"/>'
         + rects('d', ' class="sq"') +
         f'<g class="bd"><path style="fill:var(--mk-n,#0E2533)" d="{navy}"/></g>'
         + rects('na', ' class="sq"') +
         '</svg><span class="wm">Pixel <b>&amp;</b> Brush</span></div></div>')

def brand(light):
    f = 'logo-mark-light.svg' if light else 'logo-mark.svg'
    return (f'<a class="brand" href="/" aria-label="Pixel and Brush home"><img src="assets/{f}" width="32" height="32" alt="">'
            '<span class="wm">Pixel <b>&amp;</b> Brush</span></a>')

WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#wa"/></svg>'
H1 = 'We make websites,<br> logos and posts.'
SUB = ('Then we get them found on Google and quoted by AI. Pixel and Brush is an Ottawa digital studio '
       'for small businesses that want more of the right people reaching out.')
CTAS = (f'<div class="ctas"><a class="pb-btn primary" href="https://wa.me/16135193706" target="_blank" rel="noopener">{WA}Get a free quote on WhatsApp</a>'
        '<a class="pb-btn link" href="#pricing">See prices</a></div>')
PROOF = '<ul class="proof"><li>Based in Ottawa, working across Canada</li><li>Landing pages in 1–2 weeks</li><li>Replies within a few hours</li></ul>'
ART = ('<figure class="art"><img src="assets/img/cartoons/hero.webp" width="1568" height="839" '
       'alt="A designer on a ladder paints a giant website on the street while a happy shop owner cheers and customers walk over" fetchpriority="high"></figure>')
SAMPLES = [('cafe','Thimble &amp; Crumb Café'),('plumbing','Rideau Flow Plumbing'),('salon','Maison Aurelle Hair Atelier'),('electrician','Bytown Bright Electric')]
STROKE = ('<svg class="stroke" viewBox="0 0 420 24" aria-hidden="true"><g fill="#F49B0C">'
          '<path d="M2 14c60-6 170-10 300-9 40 0 80 2 116 4-30 3-70 5-110 6-110 3-220 4-306 1z"/>'
          '<path d="M30 19c90-3 200-4 300-2-60 3-160 5-300 3z" opacity=".8"/>'
          '<path d="M60 7c80-3 170-3 250-1-70 2-160 3-250 2z" opacity=".7"/></g></svg>')

HEROES = {
 'a': ('<section class="pb-hero" aria-labelledby="hero-h"><div class="wrap grid"><div>'
       '<p class="kick"><img src="assets/logo-mark.svg" width="20" height="20" alt="">Ottawa digital studio</p>'
       f'<h1 id="hero-h">{H1}</h1><p class="sub">{SUB}</p>{CTAS}{PROOF}</div>{ART}</div></section>'),
 'b': ('<section class="pb-hero" aria-labelledby="hero-h"><div class="wrap">'
       '<img class="mark" src="assets/logo-mark-light.svg" width="72" height="86" alt="">'
       f'<h1 id="hero-h">{H1}</h1><p class="sub">{SUB}</p>{CTAS}{PROOF}{ART}</div></section>'),
 'c': ('<section class="pb-hero" aria-labelledby="hero-h"><div class="wrap grid"><div>'
       f'<span class="bar" aria-hidden="true"></span><h1 id="hero-h">{H1}</h1>{STROKE}<p class="sub">{SUB}</p>{CTAS}{PROOF}</div>'
       '<div><div class="mosaic"><span class="px a" aria-hidden="true"></span><span class="px b" aria-hidden="true"></span>'
       + ''.join(f'<a href="/samples/{k}/"><img src="assets/img/samples/{k}.webp" width="800" height="600" alt="Homepage of the {n} sample website design"{" fetchpriority=\"high\"" if i==0 else " loading=\"lazy\""}></a>' for i,(k,n) in enumerate(SAMPLES))
       + '</div><p class="mosaic-note">Sample designs for fictional businesses, made to show our style.</p></div></div></section>'),
}

TAG = ('<section class="tag-sec" aria-label="Why it matters"><div class="wrap rv">'
       '<p class="tag-line" data-tag>Your next customer is searching right now.<br> '
       'We make sure they <span class="hl">find you,</span><br> <span class="hl">trust you</span> and pick up the phone.</p>'
       '</div></section>')

FONTS = {'a':'Manrope:wght@400;500;600;700','b':'Geist:wght@400;500;600;700','c':'Poppins:wght@400;500;600;700'}
NAMES = {'a':'Studio','b':'Night shift','c':'Pixel blocks'}

# ---------- reused live markup ----------
head = src[:src.index('</head>')]
defs = re.search(r'<svg width="0" height="0".*?</svg>', src, re.S).group(0)
header = between('<header id="top">', '<main id="main"')
services = between('<!-- ============ SERVICES', '<!-- ============ SAMPLE')
samples = between('<!-- ============ SAMPLE', '<!-- ============ PROCESS')
process = between('<!-- ============ PROCESS', '<!-- ============ PRICING')
pricing = between('<!-- ============ PRICING', '<!-- ============ PACKAGE')
builder = between('<!-- ============ PACKAGE', '<!-- ============ FAQ')
faq = between('<!-- ============ FAQ', '<!-- ============ CONTACT')
contact = between('<!-- ============ CONTACT', '</main>')
footer = between('<footer>', '</body>')

old_brand = re.compile(r'<a class="brand" href="/"[^>]*>.*?</span></a>', re.S)

def page(k):
    h = head
    h = re.sub(r'<link rel="icon"[^>]*>', '<link rel="icon" href="assets/favicon.ico" sizes="48x48">\n<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">\n<link rel="manifest" href="site.webmanifest">', h)
    h = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>', f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={FONTS[k]}&display=swap">', h)
    h = re.sub(r'<link rel="stylesheet" href="assets/home.css[^>]*>\n?', '', h)
    h = h.replace('<link rel="stylesheet" href="assets/style.css?v=20261207">',
                  '<link rel="stylesheet" href="assets/style.css?v=20261207">\n<link rel="stylesheet" href="assets/pb.css">\n'
                  f'<link rel="stylesheet" href="assets/theme-{k}.css">')
    h = re.sub(r'<meta name="theme-color" content="[^"]*">', '<meta name="theme-color" content="%s">' % ('#131209' if k=='b' else '#FFFFFF'), h)
    once = "sessionStorage.getItem('pbIntro')||" if ONCE else ''
    h += ("<script>try{if(%smatchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}</script>\n" % once)
    if k == 'b':
        h += '<style>:root{--mk-n:#FFFFFF;--mk-d:#BDBDBD}</style>\n'
    hdr = old_brand.sub(brand(k=='b'), header, count=1)
    ftr = old_brand.sub(brand(True), footer, count=1)
    svc = services.replace('<div class="wrap">', '<div class="wrap rv">', 1)
    smp = samples.replace(' style="background:var(--paper-2)"', ' class="alt"').replace('<div class="wrap">', '<div class="wrap rv">', 1)
    prc = process.replace('<div class="wrap">', '<div class="wrap rv">', 1)
    pri = pricing.replace('class="on-ink"', 'class="band"').replace('<div class="wrap">', '<div class="wrap rv">', 1)
    bld = builder.replace('class="pc"', 'class="pc alt"')
    body = ('</head>\n<body>\n' + INTRO + '\n<a class="skip" href="#main">Skip to content</a>\n' + defs + '\n' + hdr +
            '<main id="main" class="hm">\n<!-- ============ HERO ============ -->\n' + HEROES[k] + '\n' +
            svc + TAG + '\n' + smp + prc + pri + bld + faq + contact + '</main>\n' + ftr)
    body += '<script src="assets/pb.js" defer></script>\n</body>\n</html>\n'
    return h + body

os.makedirs(out, exist_ok=True)
for k in 'abc':
    open(os.path.join(out, f'{k}.html'), 'w', encoding='utf-8').write(page(k))

# ---------- brand files ----------
a = os.path.join(out, 'assets'); os.makedirs(a, exist_ok=True)
open(os.path.join(a, 'logo-mark.svg'), 'w').write(mark_svg())
open(os.path.join(a, 'logo-mark-light.svg'), 'w').write(mark_svg('#FFFFFF', '#BDBDBD'))
open(os.path.join(a, 'favicon.svg'), 'w').write(mark_svg())
for f in ('pb.css', 'theme-a.css', 'theme-b.css', 'theme-c.css', 'pb.js'):
    shutil.copy(os.path.join(here, f), a)
print('built', out)
