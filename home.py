# Home page. Runs inside pages.py.
P0 = lambda c: c['prices'][phase(c)]
PH = [('early', 'Early bird'), ('regular', 'Regular'), ('last', 'Last-minute')]
def phase(c): return next((k for k, _ in PH if c['left'][k] > 0), None)
A3 = [('swim', 'Swim + run', 'A swimmer coming up for air in open water'), ('ride', 'Ride', 'A smiling road cyclist racing towards you'), ('run', 'Run', 'A runner in a race suit mid-stride')]
hopt = lambda xs, first: f'<option value="">{first}</option>' + ''.join(f'<option>{x}</option>' for x in xs)
TICK = ['Running', 'Cycling', 'Swim + run', 'Group and corporate booking', 'UPI, cards, net banking, wallets', 'WhatsApp support', 'Bib and goodie bag', 'Results and certificates']
segs = ''.join(f'<label><input type="radio" name="cat" value="{c["id"]}"{" checked" if c["id"] == "5K" else ""}><span>{c["id"]}</span></label>' for c in VG['categories'])
tiles = ''.join(f'''<a class="dist" href="register/?e={VG['id']}&amp;c={c['id']}" style="--k:{c['km'] / 10}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="arc" pathLength="100" cx="60" cy="60" r="52"/><circle class="dot" cx="60" cy="8" r="6"/></svg><b>{c['id']}</b><span>{c['note']}</span><em data-pr="{VG['id']}:{c['id']}" data-pre="from ">from ₹{P0(c):,}</em></a>''' for c in VG['categories'])
R1, T1 = EV['runcle'], EV['tu-race-laga-2026']
small = lambda e, tag, cls, act: f'''<a class="pc" href="events/{e['id']}/">{pic(e['img'], e['alt'], '(max-width:760px) 100vw, 420px')}<div class="pc-t"><span class="tag {cls}">{tag}</span><h3>{E(e['name'])}</h3><p>{E(e['dateText'])}, {E(e['city'])}</p><u>{act}</u></div></a>'''
home = f'''<section class="hx" id="hx"><div class="glow"></div>{LANES}
<div class="hx-art" id="art">{''.join(f'<button type="button" class="pn {k}{" on" if k == "ride" else ""}" data-s="{k}" aria-label="{t}"><i></i><img src="assets/img/{k}.webp" srcset="assets/img/{k}-s.webp 420w, assets/img/{k}.webp 900w" sizes="(max-width:760px) 60vw, 480px" alt="{a}" {"fetchpriority=high" if k == "ride" else ""} width="900" height="1150"><span>{t}</span></button>' for k, t, a in A3)}</div>
<div class="wrap hx-in"><div class="hx-tx"><h1><span class="mk"><span>Your start line</span></span> <span class="mk"><span>is waiting.</span></span></h1>
<p class="lede">Find a race, book in minutes and carry one race pass all the way to your result.</p>
<div class="feat"><div class="feat-h"><div><b>{VG['name']}</b><span>{VG['dateText']}, {VG['venue']}</span></div><div class="cd" id="cd" data-t="{VG['date']}T00:00:00+05:30" role="timer" aria-label="Time left until race day"><span><b>--</b>days</span><span><b>--</b>hrs</span><span><b>--</b>min</span><span class="s"><b>--</b>sec</span></div></div>
<form id="hero-form" action="register/"><fieldset class="seg"><legend class="vh">Choose a distance</legend>{segs}</fieldset><button class="btn amber"><span>Register for <span data-cat>5K</span></span></button></form></div></div></div>
<form class="finder wrap" id="finder" action="events/" role="search"><div class="fin"><label>Sport<select name="sport">{hopt(sorted({e['sport'] for e in D['events']}), 'Any sport')}</select></label><label>City<select name="city">{hopt(sorted({e['city'] for e in D['events']}), 'Any city')}</select></label><label>Distance<select name="km">{hopt(['3K', '5K', '10K'], 'Any distance')}</select></label><button class="btn amber">Find races</button></div></form></section>
<div class="tick" aria-hidden="true"><div>{(''.join(f'<span>{t}</span>' for t in TICK)) * 2}</div></div>

<section class="sec"><div class="wrap"><div class="head row"><h2>Featured races</h2><a class="link" href="events/">See all events</a></div>
<div class="bento"><a class="pc big" href="events/{VG['id']}/">{pic('go', 'Runners in race T-shirts leaving the start arch', '(max-width:760px) 100vw, 800px')}<div class="pc-d"><b>14</b>Mar 2027</div><div class="pc-t"><span class="tag ok">Registration open</span><h3>{VG['name']}</h3><p>{VG['venue']}</p><ul>{''.join(f"<li><b>{c['id']}</b><span data-pr='{VG['id']}:{c['id']}'>₹{P0(c):,}</span></li>" for c in VG['categories'])}</ul><u>View race</u></div></a>{small(R1, 'Announcing soon', 'wait', 'Get notified')}{small(T1, 'Finished', '', 'See the race')}</div></div></section>

<section class="sec tight0"><div class="wrap"><div class="head"><h2>Pick your distance</h2></div><div class="dists">{tiles}</div></div></section>

<section class="sec deep passx"><div class="glow g2"></div><div class="wrap"><div class="head"><h2>One pass, start to finish</h2><p class="lede">Your bib, ticket, kit and result live on one card. Follow the course to see it change.</p></div>
<div class="track" role="tablist" aria-label="Your race, step by step"><svg class="rn" viewBox="-60 -34 120 140" aria-hidden="true"><g></g></svg>{''.join(f'<button role="tab" id="st{i}" aria-controls="stage" aria-selected="{"true" if i == 0 else "false"}" aria-label="{s[0]}" tabindex="{0 if i == 0 else -1}"><span data-n="{i + 1}"></span><em style="font-style:normal">{s[0]}</em></button>' for i, s in enumerate(STAGES))}</div>
<div class="course"><div><div class="stage" id="stage" role="tabpanel"><h3>{STAGES[0][1]}</h3><p>{STAGES[0][2]}</p></div><label class="bibname">Put your name on the bib<input id="hero-name" maxlength="18" autocomplete="given-name" placeholder="Your name"></label></div>
<div class="tilt" id="tilt"><div class="pass" style="--hole:#171a44">{bib(VG['short'], VG['dateText'], '5K', 'Your name', 'RMZ Ecoworld', 'Bengaluru', id='stage-bib')}<div class="strip"><span id="stage-l">Not booked yet</span><span class="tag wait" id="stage-r">Pick a distance</span></div><i class="sheen"></i></div></div></div></div></section>
<script type="application/json" id="stages">{json.dumps(STAGES)}</script>

<section class="team">{pic('pack', 'A pack of runners filling the road at a race', '100vw', w=1500, h=1000)}<div class="wrap"><div><h2>Bring the whole team</h2><p class="lede">Up to 20 runners in one payment. Use your company code or upload the full list, and everyone still gets their own pass.</p><div class="btns"><a class="btn amber" href="register/?e={VG['id']}&amp;mode=group">Book a group</a><a class="btn line" href="groups/">Corporate booking</a></div></div></div></section>

<section class="sec"><div class="wrap"><div class="head row"><div class="head" style="margin:0"><h2>Race kit, runner prices</h2><p class="lede">Any ticket unlocks the lower price. Collect at the race or get it delivered.</p></div><a class="link" href="store/">Visit the store</a></div>
<div class="goods four">{''.join(good(p, '') for p in D['products'][:4])}</div></div></section>

<section class="sec sky"><div class="wrap split orgx"><div><h2>Run your event on SPORTRYDERS</h2><p class="lede" style="margin-top:12px">Your tickets, payments, bibs and race day in one dashboard. No new website for every event.</p>
<ul class="ticks"><li>Your own categories, prices, form and branding</li><li>Refunds, GST invoices and daily settlement</li><li>Bibs, T-shirts, QR check-in and results</li></ul><div class="btns"><a class="btn amber" href="organisers/">Host your event</a><a class="btn line" href="dashboard/">Try the dashboard</a></div></div>
<div class="lap"><div class="scr"><img src="assets/img/dash.webp" width="1200" height="750" alt="The organiser dashboard with registrations, sales and bookings" loading="lazy"></div><i></i></div></div></section>

<section class="sec"><div class="wrap"><div class="head"><h2>Already out on the road</h2><p class="lede">Built by Growthryders, the team behind Tu Race Laga and Runcle. About 1,600 participants and guests joined Tu Race Laga in October 2026.</p></div>
<div class="mos"><figure class="m1">{pic('group', 'Runners and crew under the Tu Race Laga start arch', '(max-width:760px) 100vw, 600px')}<figcaption>Tu Race Laga, 2026</figcaption></figure><figure>{pic('runcle-start', 'Cyclists and runners leaving the Runcle 24 start arch', '(max-width:760px) 50vw, 300px')}<figcaption>Runcle ’24</figcaption></figure><figure>{pic('medals', 'Finisher medals laid out before a race', '(max-width:760px) 50vw, 300px')}<figcaption>Finisher medals</figcaption></figure><figure class="m4">{pic('finish', 'Three finishers holding their medals', '(max-width:760px) 100vw, 600px')}<figcaption>Finish line, Tu Race Laga</figcaption></figure></div></div></section>

<section class="sec sky"><div class="wrap"><div class="head row"><h2>Help at every step</h2><a class="link" href="support/">Raise or track a request</a></div>{desk('')}</div></section>'''
INTRO_JS = "<script>(function(){try{if(!sessionStorage.getItem('sr.intro')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){sessionStorage.setItem('sr.intro','1');document.documentElement.classList.add('intro')}}catch(e){}})()</script>"
page('', 'SPORTRYDERS | Race registration, tickets and race day', 'Find running, cycling and multi-sport events, register, pay, collect your bib and get your result from one race pass. A Growthryders platform.', home, ['runner', 'intro', 'home'], key='', head=INTRO_JS, after=f'<div class="intro-o" id="intro" aria-hidden="true"><div class="il">{LOGO}</div></div>')
