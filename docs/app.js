/* Shared: data access (API), cart, dialogs, header, bib, helpers */
(() => {
const D = window.SR_DATA, root = document.body.dataset.root;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${SR_IC[n]}</svg>`;
const art = n => `<img src="p-${n}.webp" width="640" height="576" alt="">`;
const mem = {};
const store = (kind) => ({
  get(k, d) { try { const v = window[kind].getItem('sr.' + k); return v ? JSON.parse(v) : (mem[kind + k] ?? d); } catch { return mem[kind + k] ?? d; } },
  set(k, v) { mem[kind + k] = v; try { window[kind].setItem('sr.' + k, JSON.stringify(v)); } catch {} },
  del(k) { delete mem[kind + k]; try { window[kind].removeItem('sr.' + k); } catch {} }
});
const local = store('localStorage'), sess = store('sessionStorage');
const rnd = (n, set = '23456789ABCDEFGHJKMNPQRSTUVWXYZ') => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => set[x % set.length]).join('');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---- API: the only place that talks to a server. Replace each body with fetch() when the backend is ready. ---- */
const api = {
  /* events edited or created in the dashboard sit on top of the published list */
  edits: () => local.get('d.events', []).filter(e => e.id),
  events() { const ed = api.edits(), ids = ed.map(e => e.id); return [...D.events.map(e => ed.find(x => x.id === e.id) || e), ...ed.filter(e => !D.events.some(x => x.id === e.id))].filter(e => e.live !== false); },
  event: id => api.edits().find(e => e.id === id) || D.events.find(e => e.id === id),
  TYPES: ['early', 'regular', 'last', 'corporate', 'group', 'comp', 'promo', 'bulk'],
  on(ev, type) { return (local.get('d.tk', {})[ev?.id] || {})[type] !== false; },
  closed(ev) { return !!ev.closes && Date.now() > +new Date(ev.closes + 'T23:59:59+05:30'); },
  phase(c, ev) { if (ev && api.closed(ev)) return; const early = !ev?.earlyEnds || Date.now() <= +new Date(ev.earlyEnds + 'T23:59:59+05:30'); return ['early', 'regular', 'last'].find(k => c.left[k] > 0 && api.on(ev, k) && (k !== 'early' || early)); },
  changed: id => api.edits().some(e => e.id === id) || Object.values(local.get('d.tk', {})[id] || {}).includes(false),
  phaseName: { early: 'Early bird', regular: 'Regular', last: 'Last-minute' },
  async checkCode(code, mode, ev) {
    await wait(250); const c = { ...D.codes, ...local.get('d.codes', {}) }[code.trim().toUpperCase()];
    if (!c) return { error: 'That code is not valid. Check the spelling and try again.' };
    if (!api.on(ev, { Corporate: 'corporate', Complimentary: 'comp', Promotional: 'promo' }[c.kind])) return { error: 'The organiser has switched off this type of code for this event.' };
    if (c.kind === 'Corporate' && mode !== 'corporate') return { error: 'This is a company code. Choose Corporate in the first step to use it.' };
    return { code: code.trim().toUpperCase(), label: c.pct + '% off', ...c };
  },
  quote(lines, code) {
    const sub = lines.filter(l => l.kind === 'ticket').reduce((a, l) => a + l.price * l.qty, 0), goods = lines.filter(l => l.kind !== 'ticket').reduce((a, l) => a + l.price * l.qty, 0);
    const off = code ? Math.round(sub * code.pct / 100) : 0, net = sub - off + goods, tax = Math.round(net * D.taxRate);
    return { sub, goods, off, tax, total: net + tax };
  },
  createOrder: async (kind, total) => { await wait(200); return { id: 'ORD-' + rnd(8), kind, total, status: 'initiated', at: Date.now() }; },
  /* The server, never the browser, decides if a payment is good (signature + webhook). Preview returns the chosen outcome. */
  async verify(order, outcome) { await wait(1300); order.status = outcome; api.logOrder(order); return outcome; },
  logOrder(o) { const all = local.get('orders', []).filter(x => x.id !== o.id); local.set('orders', [o, ...all]); },
  bookings: () => local.get('bookings', []),
  saveBookings(list) { local.set('bookings', [...list, ...api.bookings()]); },
  updateBooking(id, patch) { const all = api.bookings(); const b = all.find(x => x.id === id); if (b) { Object.assign(b, patch); local.set('bookings', all); } return b; },
  findBooking(q) { q = q.trim().toUpperCase(); return api.bookings().filter(b => b.id === q || b.runner.mobile === q || b.bib === q); },
  tickets: () => local.get('tickets', []),
  addTicket(t) { t = { id: 'SR-' + rnd(4, '0123456789'), status: 'Open', at: Date.now(), ...t }; local.set('tickets', [t, ...api.tickets()]); return t; },
  updateTicket(id, p) { const all = api.tickets(), t = all.find(x => x.id === id); if (t) { Object.assign(t, p); local.set('tickets', all); } return t; },
  feedback: () => local.get('feedback', []),
  addFeedback(f) { local.set('feedback', [{ at: Date.now(), ...f }, ...api.feedback().filter(x => x.id !== f.id)]); },
  isMember: () => api.bookings().some(b => b.status !== 'Cancelled')
};

/* ---- bib ---- */
const bib = o => { const n = String(o.num); return `<div class="bib" data-c="${esc(o.cat)}"${/^#[0-9a-f]{6}$/i.test(o.col || '') ? ` style="--cat:${o.col}"` : ''}><i></i><i></i><i></i><i></i><div class="bib-in"><div class="bib-t"><b>${esc(o.top)}</b><span>${esc(o.sub)}</span></div><div class="bib-m"><div class="bib-n${n.length > 3 ? ' long' : ''}">${esc(n)}</div><div class="bib-w">${esc(o.name)}</div></div><div class="bib-b"><span>${esc(o.l)}</span><span>${esc(o.r)}</span></div></div></div>`; };
const setBib = (el, o) => { if (!el) return; if (o.cat) el.dataset.c = o.cat; if (o.num) { const n = $('.bib-n', el); n.textContent = o.num; n.classList.toggle('long', o.num.length > 3); } if (o.name) $('.bib-w', el).textContent = o.name; };

/* ---- toast ---- */
let tt; const toast = m => { $('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; ($('dialog[open]') || document.body).append(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), 3200); };

/* ---- dialogs: the phone's Back button closes them ---- */
const open = id => { const d = document.getElementById(id); if (!d || d.open) return; d.showModal(); d.scrollTop = 0; history.pushState({ dlg: id }, ''); };
const close = d => { if (d?.open) { d.close(); if (history.state?.dlg) history.back(); } };
addEventListener('popstate', () => $$('dialog[open]:not([data-lock])').forEach(d => d.close()));
addEventListener('pageshow', e => { if (e.persisted) { $$('dialog[open]').forEach(d => d.close()); paintCart(); } });
document.addEventListener('cancel', e => { if (e.target.matches('dialog')) { e.preventDefault(); if (!e.target.dataset.lock) close(e.target); } }, true);
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) return open(o.dataset.open);
  if (e.target.closest('[data-close]')) return close(e.target.closest('dialog'));
  if (e.target.matches('dialog') && !e.target.dataset.lock) return close(e.target);
  const a = e.target.closest('dialog a[href]'); if (a && !a.target && !a.download && !/^(tel|mailto|blob)/.test(a.getAttribute('href')) && history.state?.dlg && !e.metaKey && !e.ctrlKey) { e.preventDefault(); location.replace(a.href); }
});

/* ---- header hides going down, returns going up ---- */
const top = $('.top'); let last = 0;
addEventListener('scroll', () => { const y = Math.max(0, scrollY); if (Math.abs(y - last) < 6) return; top.classList.toggle('up', y > last && y > 140); last = y; }, { passive: true });
top.addEventListener('focusin', () => top.classList.remove('up'));

/* ---- cart ---- */
const cart = () => local.get('cart', []);
const saveCart = c => { local.set('cart', c.filter(x => x.qty > 0)); paintCart(); document.dispatchEvent(new Event('cart')); };
const product = id => D.products.find(p => p.id === id);
const addCart = (id, size = '') => { const c = cart(), f = c.find(x => x.id === id && x.size === size); f ? f.qty = Math.min(20, f.qty + 1) : c.push({ id, size, qty: 1 }); saveCart(c); };
const unit = p => api.isMember() ? p.member : p.price;
const stepper = (v, a) => `<div class="stepper sm"><button type="button" ${a} data-d="-1" aria-label="One less">−</button><span class="num">${v}</span><button type="button" ${a} data-d="1" aria-label="One more">+</button></div>`;
const cartRows = () => cart().map((x, i) => { const p = product(x.id); return `<div class="up"><div class="art">${art(p.art)}</div><div><b>${esc(p.name)}</b><br><span class="small muted">${x.size ? 'Size ' + x.size + ', ' : ''}${money(unit(p) * x.qty)}</span></div>${stepper(x.qty, `data-ci="${i}"`)}</div>`; }).join('');
function paintCart() {
  const c = cart(), n = c.reduce((a, x) => a + x.qty, 0), b = $('.count'); if (b) { b.textContent = n; b.hidden = !n; }
  const el = $('#cart-body'); if (!el) return;
  el.innerHTML = c.length ? `<div>${cartRows()}</div>${api.isMember() ? '<p class="info ok">Runner price applied.</p>' : '<p class="info">Have a ticket? Runner prices apply as soon as you book any event.</p>'}<div class="sum"><div class="tot"><span>Total before tax</span><span>${money(c.reduce((a, x) => a + unit(product(x.id)) * x.qty, 0))}</span></div></div><a class="btn wide" href="${root}checkout">Checkout</a>` : `<h3>Your cart is empty</h3><p class="muted">Add race kit and it will show here.</p><a class="btn" href="${root}store">Visit the store</a>`;
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-ci]'); if (s) { const c = cart(); c[+s.dataset.ci].qty += +s.dataset.d; saveCart(c); return; }
  if (e.target.closest('[data-cart]')) { paintCart(); open('cart'); }
  const a = e.target.closest('[data-add]'); if (a) { const p = product(a.dataset.add); if (!p.sizes) { addCart(p.id); return toast(p.name + ' added to cart'); }
    let d = $('#sizedlg'); if (!d) { d = document.createElement('dialog'); d.id = 'sizedlg'; document.body.append(d); }
    d.setAttribute('aria-label', 'Choose a size'); d.innerHTML = `<div class="dh"><b>${esc(p.name)}</b><button class="icbtn" data-close aria-label="Close">${icon('x')}</button></div><div class="db"><p class="muted">Choose a size</p><div class="btns">${p.sizes.map(z => `<button class="btn line" data-size="${z}" data-p="${p.id}">${z}</button>`).join('')}</div></div>`; open('sizedlg'); }
  const z = e.target.closest('[data-size]'); if (z) { addCart(z.dataset.p, z.dataset.size); close($('#sizedlg')); setTimeout(() => toast(product(z.dataset.p).name + ', size ' + z.dataset.size + ', added to cart'), 60); }
});

/* ---- validation ---- */
const MSG = { tel: 'Enter a 10-digit Indian mobile number', email: 'Enter an email like name@example.com' };
const setErr = (inp, m) => { const f = inp.closest('.f,.chk'); if (!f) return; $('.err', f)?.remove(); f.classList.toggle('bad', !!m); inp.setAttribute('aria-invalid', !!m); if (m) { const s = document.createElement('span'); s.className = 'err'; s.id = (inp.id || inp.name) + '-e'; s.textContent = m; f.append(s); inp.setAttribute('aria-describedby', s.id); } else inp.removeAttribute('aria-describedby'); };
const check = inp => { let m = ''; const v = inp.validity, lab = (inp.closest('.f')?.querySelector('label')?.firstChild?.textContent || 'this').trim();
  if (inp.type !== 'checkbox' && inp.required && !inp.value.trim()) m = inp.tagName === 'SELECT' ? 'Choose an option' : 'Enter ' + lab.charAt(0).toLowerCase() + lab.slice(1);
  else if (v.valueMissing) m = 'Tick this to continue';
  else if (v.patternMismatch) m = inp.dataset.msg || MSG.tel; else if (v.typeMismatch) m = MSG.email; else if (!v.valid && !v.customError) m = inp.validationMessage;
  setErr(inp, m); return !m; };
const validate = form => { const bad = $$('input,select,textarea', form).filter(i => i.willValidate && !check(i)); if (bad[0]) { const d = bad[0].closest('details'); if (d) d.open = true; bad[0].focus({ preventScroll: true }); (bad[0].closest('.f,.chk') || bad[0]).scrollIntoView({ block: 'center' }); } return !bad.length; };
document.addEventListener('change', e => { if (e.target.matches('.f.bad .in,.chk.bad input')) check(e.target); });
$$('form').forEach(f => f.noValidate = true);
$$('form[data-simple]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); if (!validate(f)) return; const l = local.get('leads', []); l.unshift({ page: location.pathname, at: Date.now(), ...Object.fromEntries(new FormData(f)) }); local.set('leads', l); f.innerHTML = `<div class="info ok full" role="status"><b>${esc(f.dataset.simple)}</b></div>`; }));

/* ---- files ---- */
const save = (name, text, type = 'text/csv') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([type === 'text/csv' ? '\ufeff' + text : text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const csv = rows => rows.map(r => r.map(c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',')).join('\r\n');
const COLS = ['First name', 'Last name', 'Email', 'Mobile', 'Gender', 'Date of birth (YYYY-MM-DD)', 'Distance', 'T-shirt size', 'Emergency name', 'Emergency number', 'Employee ID'];
document.addEventListener('click', e => {
  if (e.target.closest('[data-csv]')) save('sportryders-team-list.csv', csv([COLS, ['Asha', 'Rao', 'asha@example.com', '9876543210', 'Female', '1994-05-21', '5K', 'M', 'Ravi Rao', '9876543211', 'E1024']]));
  const i = e.target.closest('[data-ics]'); if (i) { const v = api.event(i.dataset.ics); if (!v.date) return toast('The date is not announced yet'); const d = v.date.replace(/-/g, ''), n = new Date(v.date + 'T00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
    save(v.id + '.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SPORTRYDERS//EN', 'BEGIN:VEVENT', 'UID:' + v.id + '@sportryders', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + n.toISOString().slice(0, 10).replace(/-/g, ''), 'SUMMARY:' + v.name, 'LOCATION:' + v.venue.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); toast('Calendar file downloaded'); }
  if (e.target.closest('[data-share]')) { const s = { title: document.title, url: location.href }; navigator.share ? navigator.share(s).catch(() => {}) : navigator.clipboard?.writeText(s.url).then(() => toast('Link copied'), () => toast('Copy the link from your address bar')); }
});

/* ---- payment sheet, shared by tickets and store ---- */
async function pay({ kind, total, method, onPaid, onChange }) {
  const d = $('#paydlg'), b = $('#paybody'); d.dataset.lock = 1; b.innerHTML = '<div class="spin"></div><p style="text-align:center">Creating your order</p>'; d.showModal();
  const order = await api.createOrder(kind, total); order.method = method;
  const end = () => { delete d.dataset.lock; d.close(); };
  const run = async out => { b.innerHTML = `<div class="spin"></div><p style="text-align:center" role="status"><b>Checking the payment with the bank</b><br><span class="muted small">Order ${order.id}. Keep this page open.</span></p>`; result(await api.verify(order, out)); };
  const result = r => {
    if (r === 'success') { end(); return onPaid(order); }
    if (r === 'failed') { b.innerHTML = `<h3>Payment did not go through</h3><p class="info bad">The bank declined the payment. No ticket was created. Order ${order.id}.</p><p class="muted">Your details are saved. Try again or choose another way to pay.</p><div class="btns"><button class="btn" data-x="retry">Try again</button><button class="btn line" data-x="change">Change payment method</button></div>`; }
    if (r === 'pending') { b.innerHTML = `<h3>Payment is pending</h3><p class="info wait">Your bank has not confirmed yet. Please do not pay again. Order ${order.id}.</p><p class="muted">Your ticket is created as soon as the bank confirms.</p><div class="btns"><button class="btn" data-x="again">Check status</button><a class="btn line" href="${root}support">Get help</a></div>`; }
  };
  const gate = () => { b.innerHTML = `<h3>${esc(method)}</h3><p class="price"><b>${money(total)}</b><span class="muted small">Order ${order.id}</span></p><p class="info">Preview: the payment gateway opens here once it is connected. Choose what the bank should answer.</p><div class="pick"><button class="btn" data-x="success">Payment succeeds</button><button class="btn line" data-x="failed">Payment fails</button><button class="btn line" data-x="pending">Payment stays pending</button><button class="link" data-x="change">Cancel and go back</button></div>`; };
  b.onclick = e => { const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return; if (x === 'change') { order.status = 'cancelled'; end(); onChange?.(); } else if (x === 'retry') gate(); else run(x === 'again' ? 'success' : x); };
  total > 0 ? gate() : run('success');
}
const METHODS = [['UPI', 'Any UPI app'], ['Credit or debit card', 'Visa, Mastercard, RuPay'], ['Net banking', 'All major banks'], ['Wallet', 'Supported wallets']];
const methods = sel => `<fieldset class="pick"><legend class="vh">Payment method</legend>${METHODS.map(m => `<label class="opt-c"><input type="radio" name="method" value="${m[0]}" ${m[0] === sel ? 'checked' : ''}><b>${m[0]}</b><span class="small muted">${m[1]}</span></label>`).join('')}</fieldset>`;

window.SR = { D, root, $, $$, esc, money, icon, art, local, sess, rnd, wait, api, bib, setBib, toast, open, close, cart, saveCart, cartRows, product, unit, validate, check, setErr, save, csv, COLS, pay, methods };
/* prices printed in the page follow the dashboard */
$$('[data-pr]').forEach(x => { const [id, c] = x.dataset.pr.split(':'); if (!api.changed(id)) return; const ev = api.event(id), k = ev?.categories.find(y => y.id === c), p = k && api.phase(k, ev); x.textContent = p ? (x.dataset.pre || '') + money(k.prices[p]) : 'Closed'; });
paintCart();
})();
