#!/usr/bin/env python3
"""SPORTRYDERS static site generator: python3 build.py -> dist/"""
import json, os, re, shutil, hashlib, html
D = json.load(open('data.json')); B = D['brand']; OUT = 'docs'
E = html.escape
shutil.rmtree(OUT, ignore_errors=True); shutil.copytree('src', OUT)
DATA = 'window.SR_DATA=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';'
V = hashlib.md5(b''.join(open(os.path.join(r, f), 'rb').read() for r, _, fs in sorted(os.walk('src')) for f in sorted(fs)) + open('data.json', 'rb').read()).hexdigest()[:8]

IC = {
 'home': '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>', 'cal': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'bag': '<path d="M5 8h14l1 13H4z"/><path d="M8.500 8V7a3.500 3.500 0 0 1 7 0v1"/>', 'bib': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 15v-5l-1.500 1M12 15h4l-4-5h4"/>',
 'help': '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>', 'menu': '<path d="M3 7h18M3 12h18M3 17h18"/>', 'x': '<path d="m5 5 14 14M19 5 5 19"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>', 'call': '<path d="M5 3h4l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
 'chat': '<path d="M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8a5 5 0 0 1-2.300-2.300l.8-1-1-2z"/>', 'sms': '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 'chart': '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', 'tick': '<path d="m5 12 5 5 9-10"/>', 'card': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
 'people': '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a6 6 0 0 1 3.500 5.500"/>', 'shirt': '<path d="m8 3-6 4 2 4 3-1v11h10V10l3 1 2-4-6-4a4 4 0 0 1-8 0"/>',
 'scan': '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16"/>', 'plus': '<path d="M12 5v14M5 12h14"/>', 'ticket': '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3z"/><path d="M14 7v10" stroke-dasharray="2 2"/>', 'down': '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>'}
ic = lambda n: f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">{IC[n]}</svg>'

DATA += 'window.SR_IC=' + json.dumps(IC, separators=(',', ':')) + ';'

LOGO = open('src/logo.svg').read()
art = lambda k: f'<img src="assets/img/p-{k}.webp" width="640" height="576" alt="" loading="lazy" decoding="async">'
open(OUT + '/data.js', 'w').write(DATA)

NAV = [('events', 'Events'), ('groups', 'Groups & corporate'), ('store', 'Store'), ('results', 'Results'), ('organisers', 'For organisers'), ('support', 'Help')]
TABS = [('', 'Home', 'home'), ('events', 'Events', 'cal'), ('store', 'Store', 'bag'), ('my-booking', 'My booking', 'bib'), ('support', 'Help', 'help')]
WA = f'https://wa.me/{B["phoneE164"]}'
PAGES = []

def pic(name, alt, sizes='100vw', eager=False, w=1280, h=720, r=''):
    a = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return f'<img src="{r}assets/img/{name}.webp" srcset="{r}assets/img/{name}-s.webp 640w, {r}assets/img/{name}.webp 1200w" sizes="{sizes}" width="{w}" height="{h}" alt="{E(alt)}" {a}>'

def flat(doc):
    """One folder, clean addresses: ../events/x/ -> x, assets/img/a.webp -> a.webp"""
    doc = re.sub(r'(?:\.\./)*assets/(?:css|js|img|fonts)/', '', doc)
    def fix(m):
        u = m[2]
        if re.match(r'[a-z]+:|#|\?|/sportryders', u): return m[0]
        base, tail = re.match(r'([^?#]*)(.*)', u).groups(); name = base.replace('../', '').strip('/')
        if name in ('', '.'): name = './'
        elif '.' not in name: name = name.split('/')[-1]
        return f'{m[1]}="{name}{tail}"'
    return re.sub(r'\b(href|action|data-root)="([^"]*)"', fix, doc)

def page(path, title, desc, body, js=(), cls='', key=None, dash=False, head='', after=''):
    r = '../' * path.count('/') if path else ''
    if path == '404.html': r = '{ROOT}'
    key = key if key is not None else path.strip('/').split('/')[0]
    cur = lambda k: ' aria-current="page"' if k == key else ''
    nav = ''.join(f'<a href="{r}{k}/"{cur(k)}>{E(t)}</a>' for k, t in NAV)
    tabs = ''.join(f'<a href="{r + (k + "/" if k else "") or "./"}"{cur(k)}>{ic(i)}{t}</a>' for k, t, i in TABS)
    menu = ''.join(f'<li><a class="btn line wide" href="{r}{k}/">{E(t)}</a></li>' for k, t in NAV + [('my-booking', 'My booking'), ('dashboard', 'Organiser dashboard')])
    scripts = ''.join(f'<script defer src="{r}assets/js/{s}.js?v={V}"></script>' for s in ('data', 'app', *js))
    foot = '' if dash else f'''<footer class="foot"><div class="wrap">
<div><a class="logo" href="{r or './'}">{LOGO}</a><p>Event registration, tickets and race day in one place.<br>A Growthryders platform.</p></div>
<div><h3>Runners</h3><a href="{r}events/">Find an event</a><a href="{r}my-booking/">My booking</a><a href="{r}results/">Results and certificates</a><a href="{r}store/">Store</a></div>
<div><h3>Teams and organisers</h3><a href="{r}groups/">Groups and corporate</a><a href="{r}organisers/">Host your event</a><a href="{r}dashboard/">Organiser dashboard</a></div>
<div><h3>Help</h3><a href="{r}support/">Get help</a><a href="tel:+{B['phoneE164']}">Call {B['phone']}</a><a href="{WA}" rel="noopener" target="_blank">WhatsApp us</a><a href="{r}policies/">Terms, privacy and refunds</a></div>
<div class="bigword" aria-hidden="true">{LOGO}</div><div class="base"><span>© 2026 Growthryders, Bengaluru, India</span><span>See our events work at <a href="https://growthryders.in/" rel="noopener" target="_blank">growthryders.in</a></span></div></div></footer>'''
    doc = f'''<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#0c0f2c">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:type" content="website">
<link rel="icon" href="{r}assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="{r}assets/img/icon-180.png"><link rel="manifest" href="{r}site.webmanifest">
<link rel="preload" href="{r}assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{r}assets/css/site.css?v={V}">{scripts}{head}<script type="speculationrules">{{"prefetch":[{{"where":{{"href_matches":"/*"}},"eagerness":"moderate"}}]}}</script></head>
<body data-root="{r or './'}" class="{cls}"><a class="skip" href="#main">Skip to content</a>
<p class="note">Preview: sample prices, no real payment or booking yet.</p>
<header class="top"><div class="wrap"><a class="logo" href="{r or './'}" aria-label="SPORTRYDERS home">{LOGO}</a><nav class="nav" aria-label="Main">{nav}</nav>
<a class="login" href="{r}my-booking/">Log in</a><button class="icbtn" data-cart aria-label="Open cart">{ic('bag')}<span class="count" hidden></span></button>
<button class="icbtn menu-b" data-open="menu" aria-label="Open menu">{ic('menu')}</button></div></header>{after}
<main id="main">{body}</main>{foot}<nav class="tabs" aria-label="Quick links">{tabs}</nav>
<dialog id="menu" class="side" aria-label="Menu"><div class="dh"><b>Menu</b><button class="icbtn" data-close aria-label="Close">{ic('x')}</button></div><div class="db"><ul class="pick">{menu}</ul></div></dialog>
<dialog id="cart" class="side" aria-label="Cart"><div class="dh"><b>Your cart</b><button class="icbtn" data-close aria-label="Close">{ic('x')}</button></div><div class="db" id="cart-body"></div></dialog>
</body></html>'''
    f = f'{OUT}/' + (path if path.endswith('.html') else (path.strip('/').split('/')[-1] or 'index') + '.html')
    open(f, 'w').write(flat(doc)); PAGES.append(path)

def bib(top, sub, num, name, l='', rr='', cat='5K', id=''):
    n = ' long' if len(num) > 3 else ''
    return f'<div class="bib" data-c="{cat}"{f" id={id}" if id else ""}><i></i><i></i><i></i><i></i><div class="bib-in"><div class="bib-t"><b>{E(top)}</b><span>{E(sub)}</span></div><div class="bib-m"><div class="bib-n{n}">{num}</div><div class="bib-w">{E(name)}</div></div><div class="bib-b"><span>{E(l)}</span><span>{E(rr)}</span></div></div></div>'

def evrow(e, r):
    d = e.get('date')
    if d:
        import datetime as dt; x = dt.date.fromisoformat(d); day = f'<div class="d">{x.day}<small>{x.strftime("%b %Y")}</small></div>'
    else: day = '<div class="d tba">Date soon</div>'
    tag = {'open': '<span class="tag ok">Registration open</span>', 'soon': '<span class="tag wait">Announcing soon</span>', 'past': '<span class="tag">Finished</span>'}[e['status']]
    act = {'open': 'Register', 'soon': 'Get notified', 'past': 'See event'}[e['status']]
    cats = ' / '.join(c['id'] for c in e['categories'])
    return f'''<a class="ev" href="{r}events/{e['id']}/" data-id="{e['id']}" data-status="{e['status']}" data-sport="{e['sport']}" data-city="{e['city']}" data-km="{' '.join(c['id'] for c in e['categories'])}" data-month="{(d or '')[:7]}" data-q="{E((e['name'] + ' ' + e['venue']).lower())}">{day}{pic(e['img'], e['alt'], '148px', r=r)}<div class="tx"><h3>{E(e['name'])}</h3><p>{E(e['venue'])}</p><p>{E(e['sport'])}{', ' + cats if cats else ''}</p></div><div class="r">{tag}<span class="btn sm{' line' if e['status'] != 'open' else ''}">{act}</span></div></a>'''

def good(p, r):
    return f'''<article class="good" data-type="{p['type']}"><div class="art">{art(p['art'])}</div><div class="tx"><h3>{E(p['name'])}</h3><p class="small muted">{E(p['desc'])}</p><p class="price"><b>₹{p['member']:,}</b><s>₹{p['price']:,}</s><span class="small rp">runner price</span></p></div><button class="btn sm line" data-add="{p['id']}">{'Choose size' if p.get('sizes') else 'Add to cart'}</button></article>'''

def desk(r):
    return f'''<div class="desk"><a href="{WA}" target="_blank" rel="noopener">{ic('chat')}<b>WhatsApp</b><span class="muted small">Booking lookup, quick answers and a person when you need one</span></a>
<a href="tel:+{B['phoneE164']}">{ic('call')}<b>Call</b><span class="muted small">Help with registration and payment on {B['phone']}</span></a>
<a href="mailto:{B['email']}">{ic('mail')}<b>Email</b><span class="muted small">Receipts, refunds, complaints and longer questions</span></a>
<div>{ic('sms')}<b>SMS</b><span class="muted small">OTP, payment alerts, booking ID and event reminders</span></div></div>'''

exec(open('pages.py').read())
open(OUT + '/robots.txt', 'w').write('User-agent: *\nDisallow: /\n')
json.dump({'name': 'SPORTRYDERS', 'short_name': 'SPORTRYDERS', 'start_url': './', 'display': 'standalone', 'background_color': '#0c0f2c', 'theme_color': '#0c0f2c', 'icons': [{'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]}, open(OUT + '/site.webmanifest', 'w'))
print(len(PAGES), 'pages', V)
