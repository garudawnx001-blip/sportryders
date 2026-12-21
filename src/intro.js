/* Opening: the name appears with its Y missing and a finish ribbon stretched across the gap. A runner comes from
   far away, breaks the ribbon with his chest in slow motion, comes right up to us with both arms raised,
   and settles back into the gap as the missing Y. Tap to skip. */
(() => { const html = document.documentElement, o = document.getElementById('intro'), ended = () => { html.classList.remove('intro'); html.classList.add('go'); };
if (!html.classList.contains('intro')) { html.classList.add('go'); return; }
const box = o.querySelector('.il'), svg = box.querySelector('svg'), L = [...svg.querySelectorAll('.lt path')], Y = L[6], dot = svg.querySelector('.hd');
const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'cv'; o.append(cv);
const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
const cl = v => Math.max(0, Math.min(1, v)), mx = (a, b, k) => a + (b - a) * k, io = u => u * u * (3 - 2 * u), back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, K = R.width / vb.width, CX = 852.4, SK = Math.tan(11 * Math.PI / 180), X0 = (CX - vb.x) * K, Y0 = (100 - vb.y) * K;
/* the name never moves; he does. FAR: how much smaller he starts. HERO: how large he gets in front of the name before he settles in as the Y */
const FAR = 11, HERO = W < 700 ? 5.2 : 3.5, GO = 1250, RUN = 2150, T0 = GO + RUN, NEAR = 760, T1 = T0 + 900, BE = 420, TS = T1 + BE + 320, SET = 760, T2 = TS + SET, END = T2 + 820;
function man(px, py, s, t, k, m, hop) { x.save(); x.translate(px, py); x.transform(1, 0, -SK * m, 1, 0, 0); x.scale(s, s); x.translate(0, -100 - hop);
  const j = cl(k), limb = (a, b, r1, r2, c) => { const q = Math.atan2(b[1] - a[1], b[0] - a[0]); x.beginPath(); x.arc(a[0], a[1], r1, q + Math.PI / 2, q - Math.PI / 2); x.arc(b[0], b[1], r2, q - Math.PI / 2, q + Math.PI / 2); x.closePath(); x.fillStyle = c; x.fill(); };
  const mc = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mx(v, B[i], m))).join()})`; }, white = '#ffffff', skin = white, skinD = mc('#a3a2b8', white), vest = white, short = white, shoe = white;
  const bob = -Math.abs(Math.cos(t)) * 4 * (1 - j), sway = Math.sin(t) * 1.6 * (1 - j);
  const leg = d => { const p = Math.sin(t) * d * (1 - j), up = Math.max(0, p), bk = Math.max(0, -p); const h = [mx(d * 5, d * 3, m), mx(57 + bob, 62, m)], kn = [mx(d * (5.8 + up * 1.4), d * 3, m), mx(78 - up * 13 + bob, 80, m)], ft = [mx(d * (4.6 + up * .8), d * 3, m), mx(97 - up * 17 - bk * 24, 92, m)];
    return { z: up - bk, d() { const c = bk > .25 ? skinD : skin, shoe = c, short = up > bk || bk < .25 ? white : skinD; limb(kn, ft, mx(5.4 + up, 8, m), mx(4.4 + up, 8, m), c); limb(ft, [ft[0] + d * mx(1.2, 0, m), ft[1] + mx(3, 0, m)], mx(4.4 + up, 8, m), mx(4.6 + up, 8, m), shoe); limb(h, kn, mx(6.8, 8.5, m), mx(5.4 + up, 8, m), c); } }; };
  const arm = d => { const p = -Math.sin(t) * d * (1 - j), S = [mx(d * 13, d * 5, m) + sway, mx(28 + bob, 46, m)], e0 = [d * (20.5 + Math.abs(p) * 2), 44 + bob - Math.max(0, p) * 5], h0 = [d * (17 - Math.max(0, p) * 9 + Math.max(0, -p) * 5), 45 + bob - p * 13], E = [mx(e0[0], d * 26 + 6 * m, k), mx(e0[1], 14, k)], N = [mx(h0[0], d * 38 + (d > 0 ? 9 : 5) * m, k), mx(h0[1], -9, k)];
    return { z: p, d() { const skin = p < -.15 ? skinD : white; limb(S, E, mx(5.2, 10.5, m), mx(4.6, 10.5, m), skin); limb(E, N, mx(4.6, 10.5, m), mx(4.2, 10.5, m), skin); } }; };
  const lg = [leg(-1), leg(1)].sort((a, b) => a.z - b.z), ar = [arm(-1), arm(1)]; lg.forEach(q => q.d()); ar.filter(a => a.z < 0).forEach(a => a.d());
  limb([-3.6, 57 + bob + 6 * m], [3.6, 57 + bob + 6 * m], 7.4, 7.4, white);
  /* torso */
  limb([sway * .5, mx(16 + bob, 50, m)], [sway * .5, 26 + bob], 4, 5, white); x.beginPath(); const sw = mx(14, 13, m), ww = mx(8, 11, m), ty = mx(23 + bob, 46, m), by = mx(59 + bob, 66, m); x.moveTo(-sw + sway, ty + 3); x.quadraticCurveTo(-sw + sway, ty - 1, -sw + 5 + sway, ty - 1); x.lineTo(sw - 5 + sway, ty - 1); x.quadraticCurveTo(sw + sway, ty - 1, sw + sway, ty + 3); x.lineTo(ww, by); x.lineTo(-ww, by); x.closePath(); x.fillStyle = vest; x.fill();
  ar.filter(a => a.z >= 0).forEach(a => a.d());
  /* head: gold, as in the logo */
  x.beginPath(); x.ellipse(sway * .6 + HX * m, mx(6 + bob, HD, m), mx(9, HR, m), mx(9.6, HR, m), 0, 0, 7); x.fillStyle = '#ffc247'; x.fill(); x.restore(); }
const bR = L[5].getBBox(), bD = L[7].getBBox(), RL = bR.x + bR.width - CX - 7, RR = bD.x - CX + 9, YP = new Path2D(Y.getAttribute('d')), db = dot.getBBox(), HR = db.width / 2, HD = db.y + HR, HX = db.x + HR - CX - SK * (100 - HD);
L.forEach(p => { p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 100%'; p.style.transform = 'scaleY(0)'; }); dot.style.opacity = 0; Y.style.opacity = 0; Y.style.transform = 'none'; svg.style.overflow = 'visible'; svg.style.transformOrigin = '0 0'; box.style.visibility = 'visible';
let t0 = 0, gone = false;
const frame = now => { if (gone) return; t0 ||= now; const real = now - t0, A = T0 - 130, SL = 620, t = real < A ? real : real < A + SL ? A + (real - A) * .4 : real - SL * .6; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  const px = R.left + X0, py = R.top + Y0, S = K, near = io(cl((t - T0 - 40) / NEAR)), set = io(cl((t - TS) / SET)), front = near * (1 - set);
  /* the name rises, all but the Y; it dims while he stands in front of it and lights up again, outwards from the Y, when he lands */
  L.forEach((p, i) => { if (i === 6) return; const n = Math.abs(i - 6), a = cl((t - i * 55) / 620), hit = cl((t - T2 + 160 - n * 42) / 460), on = 1 - .86 * near * (1 - io(hit)); p.style.opacity = on.toFixed(3); p.style.transform = `scaleY(${((a ? back(a) : 0) + Math.sin(Math.PI * hit) * .07).toFixed(3)})`; });
  const u = cl((t - GO) / RUN), far = t < T0 + 40 ? Math.exp(Math.log(FAR) * (1 - u)) : 1 / mx(1, HERO, front);
  /* the ribbon, tied from R to D at chest height: it bows on his chest, snaps, and both halves whip out at us */
  const ribbon = () => { const d = io(cl((t - 760) / 460)), y0 = py - 62 * S, th = 9 * S, press = cl((t - T0 + 70) / 70), q = (t - T0) / 760; if (!d || q >= 1) return; const lx = px + RL * S, rx = px + RR * S, N = 22, B = q <= 0;
    [[lx, 1], [rx, -1]].forEach(([X, k]) => { const len = (k > 0 ? px - lx : rx - px) * (B ? d : 1), P = [], a = B ? 0 : 1 - Math.pow(1 - q, 2.4); for (let i = 0; i <= N; i++) { const v = i / N; let X1 = X + k * len * v, Y1 = y0 + Math.sin(t / 130 + v * 5 * k) * S * .9 * (1 - press) * Math.sin(v * 3.14 / 2), h = th; if (B) { Y1 += press * v * v * S * 5; h += press * v * v * S * 2; } else { X1 = X + k * len * v * (1 - a * .42); const w = Math.sin(v * 5.2 - q * 12) * v * S * 11 * a; Y1 += S * 5 * v * v * (1 - a) + w + S * v * v * (q * q * 70 - a * 10); h = th * (1 - .12 * v) * (.8 + .2 * Math.cos(v * 5.2 - q * 12)); } P.push([X1, Y1 - h / 2, h]); }
      const g = x.createLinearGradient(0, y0 - th, 0, y0 + th); g.addColorStop(0, '#ffe08a'); g.addColorStop(.5, '#ffc247'); g.addColorStop(1, '#ff9a2e'); x.globalAlpha = B ? 1 : 1 - cl((q - .5) / .5); x.fillStyle = g; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); P.reverse().forEach(p => x.lineTo(p[0], p[1] + p[2])); x.fill(); }); x.globalAlpha = 1; };
  if (t > T0) ribbon();
  /* the runner: comes from far away at eye level, on through the ribbon, right up to us */
  if (t > GO && t < T2) { const z = S / far, foot = py - 74 * S * (1 - 1 / far), k = t < T0 + 230 ? 0 : back(cl((t - T0 - 230) / 520)), hop = Math.sin(Math.PI * cl((t - T0 - 230) / 560)) * 9, m = io(cl((t - T1) / BE)), a = cl((m - .5) / .45); x.globalAlpha = cl((t - GO) / 260);
    if (a < .98) man(px, foot, z, (t - GO) / 74, k, m, hop); if (a) { x.save(); x.globalAlpha = a; x.translate(px, foot); x.scale(z, z); x.translate(-CX, -100); x.fillStyle = '#fff'; x.fill(YP); x.beginPath(); x.arc(db.x + HR, HD, HR, 0, 7); x.fillStyle = '#ffc247'; x.fill(); x.restore(); } x.globalAlpha = 1; }
  if (t <= T0) ribbon(); if (t >= T2) Y.style.opacity = dot.style.opacity = 1;
  t < END && real < 12000 ? requestAnimationFrame(frame) : fly(); };
const fly = () => { if (gone) return; gone = true; cv.remove(); L.forEach(p => { p.style.transform = 'none'; p.style.opacity = 1; }); dot.style.opacity = 1; const a = svg.getBoundingClientRect(), b = document.querySelector('.top .logo svg').getBoundingClientRect(), k = b.width / a.width;
  box.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${k})` }], { duration: 760, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
  html.classList.add('go'); o.animate([{ backgroundColor: '#0c0f2c' }, { backgroundColor: 'rgba(12,15,44,0)' }], { duration: 760, fill: 'forwards' }).onfinish = ended; };
requestAnimationFrame(frame); o.onclick = fly; })();
