import sys,json
from shot import BASE,sync_playwright
fails=[]
def ok(c,m): print(('ok   ' if c else 'FAIL ')+m); c or fails.append(m)
PG=['','events','vigilathon-2027','runcle','tu-race-laga-2026','runcle-2024','register','my-booking','results','groups','store','checkout','support','organisers','policies','404.html']+['dashboard#'+x for x in 'overview events tickets payments runners groups merch bibs messages support checkin reports'.split()]
OV="""()=>{const w=document.documentElement.clientWidth,o=[];document.querySelectorAll('body *').forEach(e=>{if(e.closest('dialog:not([open]),.scroll,.dnav,.vh,.lanes,.hx-art,.glow,.tick,.intro-o,.team>img,.lap,.tilt,.skip,svg'))return;const r=e.getBoundingClientRect();if(r.width&&r.right>w+1)o.push(e.tagName+'.'+e.className+' '+Math.round(r.right-w))});
 const t=[];document.querySelectorAll('button,.btn,h1,h2,h3,.tag').forEach(e=>{if(e.closest('dialog:not([open])')||!e.offsetWidth||e.closest('.vh,.tick,.hx-art,.track'))return;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline')t.push(e.className+':'+e.textContent.slice(0,24))});return {o:o.slice(0,4),t:t.slice(0,4),s:document.documentElement.scrollWidth-w}}"""
def fill(g,i,first='Asha',dob='1994-05-21',main=True):
    q=lambda n:f'#{n}{i}'
    g.fill(q('first'),first); g.fill(q('last'),'Rao')
    if main:
        g.fill(q('email'),'asha@example.com'); g.fill(q('mobile'),'9876543210'); 
        for n,v in(('address','12 Lake Road'),('city','Bengaluru'),('state','Karnataka'),('pin','560103')): g.fill(q(n),v)
    g.select_option(q('gender'),'Female'); g.fill(q('dob'),dob); g.select_option(q('tee'),'M'); g.fill(q('en'),'Ravi Rao'); g.fill(q('em'),'9876543211')
def otp(g): g.click('[data-so]'); g.fill('#code','123456'); g.click('[data-vo]')
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def ctx(w=390,h=800,**k):
        c=b.new_context(viewport={'width':w,'height':h},accept_downloads=True,**k); g=c.new_page(); g.on('pageerror',lambda e:errs.append(g.url+' '+str(e))); g.on('console',lambda m:m.type=='error' and errs.append(g.url+' '+m.text)); g.on('requestfailed',lambda r:errs.append('REQ '+r.url)); return g
    if 'sweep' in sys.argv:
        g=ctx()
        for w in(320,344,360,375,390,412,480,600,768,820,1000,1024,1180,1280,1440,1920):
            g.set_viewport_size({'width':w,'height':800})
            for u in PG:
                g.goto('about:blank') if '#' in u else None
                g.goto(BASE+u); r=g.evaluate(OV)
                if r['o'] or r['t'] or r['s']>0: ok(False,f'{w} {u} {json.dumps(r)}')
        print('sweep done')
        links=set()
        for u in PG: g.goto(BASE+u); links|=set(g.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href.split('#')[0]).filter(h=>h.startsWith(location.origin))"))
        for l in links: r=g.request.get(l); r.ok or ok(False,'link '+l)
        print(len(links),'links')
    g=ctx(has_touch=True,is_mobile=True)
    # home -> event -> back keeps the scroll; new pages open at the top
    g.goto(BASE); g.wait_for_timeout(2600); ok(not g.evaluate("document.documentElement.classList.contains('intro')"),'opening animation ends by itself'); g.fill('#hero-name','Asha'); g.evaluate('scrollTo(0,900)'); g.wait_for_timeout(300); y=g.evaluate('scrollY')
    g.click('.pc >> nth=1'); g.wait_for_url('**/runcle'); g.wait_for_timeout(300); ok(g.evaluate('scrollY')==0,'new page opens at top')
    g.go_back(); g.wait_for_timeout(500); ok(abs(g.evaluate('scrollY')-y)<60,f'back returns to same place {y}->{g.evaluate("scrollY")}'); ok(g.input_value('#hero-name')=='Asha','name kept')
    # menu + phone back button
    g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(300); g.click('[data-open=menu]'); g.go_back(); g.wait_for_timeout(200); ok(not g.evaluate("document.querySelector('#menu').open") and g.url==BASE,'Back closes menu, stays on page')
    g.click('[data-open=menu]'); g.click('#menu a >> text=Store'); g.wait_for_url('**/store'); g.go_back(); g.wait_for_timeout(400); ok(g.url==BASE and not g.evaluate("!!document.querySelector('dialog[open]')"),'one Back from menu link returns home')
    # filters in URL survive back
    g.goto(BASE+'events'); g.select_option('[name=status]','past'); ok(g.inner_text('#found')=='2 events','filter works'); g.click('.ev:visible >> nth=0'); g.wait_for_timeout(300); g.go_back(); g.wait_for_timeout(400); ok(g.inner_text('#found')=='2 events','filter kept after back')
    g.fill('[name=q]','zzz'); ok(g.is_visible('#none'),'empty state'); g.click('#clear'); ok(g.inner_text('#found')=='4 events','clear')
    # individual booking
    g.goto(BASE); g.check('.seg input[value="10K"]',force=True); g.click('#hero-form .btn.amber'); g.wait_for_url('**/register?**'); g.wait_for_timeout(200); ok(g.is_checked('[name=cat][value="10K"]'),'distance carried from home')
    g.click('text=Continue to details'); g.wait_for_timeout(200); ok(g.url.endswith('#details') and g.evaluate('scrollY')==0,'details opens at top')
    g.click('text=Review booking'); ok(g.locator('.err').count()>5,'empty form shows errors')
    fill(g,0,dob='2012-01-01'); ok(g.is_visible('#gn0'),'guardian appears under 18'); g.fill('#gn0','Ravi'); g.fill('#gm0','9876543211'); otp(g); g.click('text=Review booking'); g.wait_for_timeout(100); ok('age 18' in g.inner_text('.f.bad .err'),'age rule stops 10K under 18')
    g.fill('#dob0','1994-05-21'); g.click('text=Review booking'); g.wait_for_timeout(200); ok(g.url.endswith('#review'),'review reached')
    g.go_back(); g.wait_for_timeout(200); ok(g.input_value('#last0')=='Rao','Back keeps details'); g.reload(); g.wait_for_timeout(200); ok(g.input_value('#last0')=='Rao','refresh keeps details'); g.click('text=Review booking'); g.wait_for_timeout(200)
    g.fill('#cc','BADCODE'); g.click('[data-ap]'); g.wait_for_selector('.err'); g.fill('#cc','TEAM15'); g.click('[data-ap]'); g.wait_for_timeout(400); ok('company code' in g.inner_text('.err'),'corporate code blocked for one runner'); g.fill('#cc','run10'); g.click('[data-ap]'); g.wait_for_selector('.tag.ok >> text=RUN10')
    g.click('text=Continue to payment'); ok(g.locator('.err').count()==3,'consents required'); [g.check(f'[name={c}]') for c in('c1','c2','c3')]; g.screenshot(path='/tmp/r_review.png',full_page=True); g.click('text=Continue to payment'); g.wait_for_timeout(200)
    ok('1,061' in g.inner_text('.acts .btn:last-child'),'total right (999-10%+18%) '+g.inner_text('.acts .btn:last-child')); g.screenshot(path='/tmp/r_pay.png',full_page=True)
    g.click('.acts .btn:last-child'); g.click('[data-x=failed]'); g.wait_for_selector('text=did not go through'); g.click('[data-x=retry]'); g.click('[data-x=pending]'); g.wait_for_selector('text=Payment is pending'); g.click('[data-x=again]'); g.wait_for_url('**/my-booking?**'); g.wait_for_timeout(500)
    ok('You are registered' in g.inner_text('h1'),'failed, retried, pending, then booked'); g.screenshot(path='/tmp/r_pass.png',full_page=True); one=g.inner_text('.qr b')
    g.click('[data-m=mail]'); ok('officially registered' in g.inner_text('#mbb'),'confirmation email'); g.click('#mbdlg [data-close]'); g.wait_for_timeout(200); g.click('[data-m=size]'); g.select_option('#ns','XL'); g.click('text=Save size'); g.wait_for_timeout(300); ok('XL' in g.inner_text('.sum'),'t-shirt change')
    with g.expect_download() as d: g.click('[data-ics]')
    ok(d.value.suggested_filename.endswith('.ics'),'calendar file')
    g.go_back(); g.wait_for_timeout(500); ok('register' in g.url or 'my-booking' in g.url,'back after booking ok: '+g.url); ok(g.locator('#pane form').count()==1 if 'register' in g.url else True,'no broken page after back')
    # group by CSV + corporate code
    import tempfile; f='/tmp/t.csv'; H='First name,Last name,Email,Mobile,Gender,Date of birth (YYYY-MM-DD),Distance,T-shirt size,Emergency name,Emergency number,Employee ID'
    open(f,'w').write(H+''.join(f'\n{n},Rao,{n.lower()}@example.com,987654321{i},Female,1990-01-0{i+1},{c},M,Ravi,9876543219,E{i}' for i,(n,c) in enumerate((('Mira','5K'),('Tara','3K'),('Dev','10K')))))
    g.goto(BASE+'register?mode=corporate'); g.wait_for_timeout(200); g.screenshot(path='/tmp/r_ticket.png',full_page=True); g.click('text=Continue to details'); g.fill('#gname','Test Co'); g.set_input_files('#up',f); g.wait_for_selector('text=3 runners added'); 
    for n,v in(('address','12 Lake Road'),('city','Bengaluru'),('state','Karnataka'),('pin','560103')): g.fill(f'#{n}0',v)
    otp(g); g.screenshot(path='/tmp/r_group.png',full_page=True); g.click('text=Review booking'); g.wait_for_timeout(200); g.fill('#cc','TEAM15'); g.click('[data-ap]'); g.wait_for_selector('.tag.ok >> text=TEAM15'); [g.check(f'[name={c}]') for c in('c1','c2','c3')]; g.click('text=Continue to payment'); g.wait_for_timeout(200); g.click('.acts .btn:last-child'); g.click('[data-x=success]'); g.wait_for_url('**/my-booking?**'); g.wait_for_timeout(300); ok(g.locator('a.up').count()==2,'three passes from one payment')
    # group by hand + complimentary = zero pay
    g.goto(BASE+'register?mode=group&c=5K'); g.wait_for_timeout(200); g.click('text=Continue to details'); g.fill('#gname','Friends'); fill(g,0); otp(g); g.click('.runner >> nth=1 >> summary'); fill(g,1,'Meera',main=False); g.click('text=Review booking'); g.wait_for_timeout(200); g.fill('#cc','GUEST100'); g.click('[data-ap]'); g.wait_for_selector('.tag.ok >> text=GUEST100'); [g.check(f'[name={c}]') for c in('c1','c2','c3')]; g.click('text=Continue to payment'); g.click('text=Confirm booking'); g.wait_for_url('**/my-booking?**'); ok(True,'complimentary group booked')
    g.goto(BASE+'my-booking'); ok(g.locator('a.up').count()==6,'all bookings listed'); g.fill('#fq',one.lower()); g.click('text=Find my booking'); g.wait_for_url('**id=**'); ok(one in g.inner_text('.qr'),'lookup by ID'); g.click('[data-m=cancel]'); g.click('#cy'); g.wait_for_timeout(300); ok('Refund reference' in g.inner_text('.pane'),'cancel')
    # store
    g.goto(BASE+'store'); g.click('[data-add=tee]'); g.click('[data-size=M]'); g.wait_for_timeout(300); g.click('[data-add=cap]'); g.wait_for_timeout(100); g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(400); ok(g.inner_text('.count')=='2','cart count'); g.click('[data-cart]'); g.wait_for_timeout(100); ok('Runner price' in g.inner_text('#cart-body'),'member price'); g.click('#cart-body [data-d="1"] >> nth=0'); g.screenshot(path='/tmp/r_cart.png'); g.click('#cart-body >> text=Checkout'); g.wait_for_url('**/checkout'); g.wait_for_timeout(300); g.check('[value=home]'); [g.fill('#'+n,v) for n,v in(('name','Asha Rao'),('mobile','9876543210'),('email','a@example.com'),('address','12 Lake'),('city','Bengaluru'),('pin','560103'))]; g.screenshot(path='/tmp/r_co.png',full_page=True); g.click('#cobtn'); g.click('[data-x=success]'); g.wait_for_selector('text=Order placed'); ok(True,'store order')
    # support + results
    g.goto(BASE+'support'); g.select_option('#tc',index=2); g.fill('#tm','9876543210'); g.fill('#tx','Paid twice'); g.click('text=Send request'); t=g.inner_text('#tout h3'); g.fill('#tq',t); g.click('text=Check status'); ok(t in g.inner_text('#tout'),'support ticket '+t)
    g.goto(BASE+'results'); g.fill('#rq','5014'); g.click('text=Find my result')
    with g.expect_download() as d: g.click('#cert')
    ok('certificate' in d.value.suggested_filename,'certificate'); g.goto(BASE+'organisers'); [g.fill('#'+n,v) for n,v in(('oe','My Run'),('on','A B'),('om','9876543210'))]; g.click('#talk .btn:has-text("Send")'); ok(g.is_visible('text=Request saved'),'host form')
    # dashboard
    g.goto(BASE+'dashboard#support'); ok(t in g.inner_text('#dmain'),'runner request reaches dashboard'); g.select_option(f'[data-ss="{t}"]','Resolved'); g.goto(BASE+'support'); ok('Resolved' in g.inner_text('#tout'),'status goes back to runner')
    g.goto(BASE+'dashboard#bibs'); g.click('[data-a=allot]'); g.wait_for_timeout(200); g.goto(BASE+'my-booking'); g.click('a.up >> nth=0'); g.wait_for_timeout(300); n=g.inner_text('.bib-n'); ok(n.isdigit(),'bib number on pass '+n)
    g.goto(BASE+'dashboard#checkin'); g.fill('#sq',n); g.click('text=Find runner'); g.click('[data-k]'); g.wait_for_timeout(100); g.click('[data-in]'); g.wait_for_timeout(100); g.fill('#sq','XX'); g.click('text=Find runner'); ok('No runner' in g.inner_text('#so'),'scan, kit, check-in, unknown')
    g.click('#dnav a[href="#events"]'); g.click('[data-a=new]'); [g.fill('#'+n,v) for n,v in(('e1','Lake Run'),('e2','2027-05-02'),('e3','Mysuru'),('e5','500'))]; g.click('text=Save as draft'); g.wait_for_timeout(300); g.click('[data-pub="0"]'); ok('Live' in g.inner_text('tr:has-text("Lake Run")'),'create and publish event'); 
    g.click('#dnav a[href="#runners"]'); g.wait_for_timeout(100); g.click('#pn'); ok('Page 2' in g.inner_text('#rt'),'paging')
    with g.expect_download() as d: g.click('[data-a=csv]')
    ok(d.value.suggested_filename=='participants.csv','export'); g.click('[data-vw] >> nth=0'); g.go_back(); g.wait_for_timeout(200); ok('#runners' in g.url and not g.evaluate("!!document.querySelector('dialog[open]')"),'back closes runner sheet'); g.go_back(); g.wait_for_timeout(200); ok('#events' in g.url and 'Events' in g.inner_text('h1'),'back walks dashboard tabs: '+g.url[-12:])
    ok(not errs,'no console errors '+str(errs[:5]))
print('FAILS',len(fails),fails)
