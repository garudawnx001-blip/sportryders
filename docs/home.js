(() => { const { $, $$, sess, setBib } = SR, f = $('#hero-form'), n = $('#hero-name'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* opening: the logo builds, then travels into the header */
const o = $('#intro'); if (document.documentElement.classList.contains('intro')) { const end = () => { document.documentElement.classList.remove('intro'); document.documentElement.classList.add('go'); };
  const fly = () => { if (o.dataset.x) return; o.dataset.x = 1; const a = $('.il', o).getBoundingClientRect(), b = $('.top .logo svg').getBoundingClientRect(), k = b.width / a.width;
    $('.il', o).animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${k})` }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    document.documentElement.classList.add('go'); o.animate([{ backgroundColor: '#0c0f2c' }, { backgroundColor: 'rgba(12,15,44,0)' }], { duration: 520, fill: 'forwards' }).onfinish = end; };
  const t = setTimeout(fly, 1500); o.onclick = () => { clearTimeout(t); fly(); }; } else document.documentElement.classList.add('go');
/* hero form */
const cat = () => f.cat.value, paint = () => { $('[data-cat]').textContent = cat(); };
f.addEventListener('change', paint); f.addEventListener('submit', e => { e.preventDefault(); location.href = `register?e=vigilathon-2027&c=${cat()}`; }); paint(); addEventListener('pageshow', paint);
$('#finder').addEventListener('submit', e => { e.preventDefault(); const q = new URLSearchParams([...new FormData(e.target)].filter(x => x[1])).toString(); location.href = 'events' + (q ? '?' + q : ''); });
/* countdown */
const cd = $('#cd'), to = +new Date(cd.dataset.t), B = $$('b', cd), tick = () => { const s = Math.max(0, Math.floor((to - Date.now()) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; B.forEach((b, i) => { const t = String(v[i]).padStart(2, '0'); if (b.textContent !== t) { b.textContent = t; if (!calm && i === 3) b.animate([{ transform: 'translateY(-35%)', opacity: .2 }, { transform: 'none', opacity: 1 }], 220); } }); }; tick(); setInterval(tick, 1000);
/* athletes: tap or hover to bring one forward; they take turns until someone touches */
const art = $('#art'), P = $$('.pn', art); let k = 1, held = calm; const pick = i => { k = i; P.forEach((p, j) => p.classList.toggle('on', j === i)); };
P.forEach((p, i) => { p.onpointerenter = e => { if (e.pointerType === 'mouse') { held = true; pick(i); } }; p.onclick = () => { held = true; pick(i); const s = $('#finder [name=sport]'); s.value = i === 2 ? 'Running' : i === 1 ? 'Run + ride' : ''; }; });
let seen = true; const io = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('live', e.isIntersecting); if (e.target.id === 'hx') seen = e.isIntersecting; if (e.target.id === 'tilt') tour = e.isIntersecting; })); let tour = false; $$('#hx,.tick,#tilt').forEach(x => io.observe(x));
setInterval(() => { if (!held && seen && !document.hidden) pick((k + 1) % 3); }, 3800);
if (!calm && matchMedia('(hover:hover)').matches) { const hx = $('#hx'); let r; hx.addEventListener('pointermove', e => { cancelAnimationFrame(r); r = requestAnimationFrame(() => { hx.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); hx.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); }); });
  const T = $('#tilt'); T.addEventListener('pointermove', e => { const b = T.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; T.style.cssText = `--rx:${(-y * 16).toFixed(1)}deg;--ry:${(x * 20).toFixed(1)}deg;--sx:${(x * 100 + 50).toFixed(0)}%`; }); T.addEventListener('pointerleave', () => T.style.cssText = ''); }
/* the pass and its course */
const S = JSON.parse($('#stages').textContent), tabs = $$('.track button'), track = $('.track'); let at = 0, user = calm;
const go = (i, focus) => { at = i; const s = S[i], me = n.value.trim(); tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; t.classList.toggle('done', j < i); }); track.style.setProperty('--p', i / 8);
  $('#stage').innerHTML = `<h3>${s[1]}</h3><p>${s[2]}</p>`; $('#stage').setAttribute('aria-labelledby', 'st' + i); setBib($('#stage-bib'), { cat: '5K', num: s[3], name: me || s[4] }); $('#stage-l').textContent = s[5]; const r = $('#stage-r'); r.textContent = s[6]; r.className = 'tag ' + (i < 2 ? 'wait' : 'ok'); if (focus) tabs[i].focus(); };
tabs.forEach((t, i) => { t.onclick = () => { user = true; go(i); }; t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); user = true; go((i + d + 9) % 9, true); } }; });
n.value = n.value || sess.get('name', ''); n.addEventListener('input', () => { user = true; sess.set('name', n.value.trim()); go(at); }); go(0);
setInterval(() => { if (!user && tour && !document.hidden) go((at + 1) % 9); }, 2600);
})();
