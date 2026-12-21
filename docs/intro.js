/* Opening, seen from the front: a runner comes at you through a FINISH gantry, breaks the tape,
   throws both arms up, and that pose becomes the Y of SPORTRYDERS. Tap to skip. */
(() => { const html = document.documentElement, o = document.getElementById('intro'), ended = () => { html.classList.remove('intro'); html.classList.add('go'); };
if (!html.classList.contains('intro')) { html.classList.add('go'); return; }
const box = o.querySelector('.il'), svg = box.querySelector('svg'), L = [...svg.querySelectorAll('.lt path')], Y = L[6], dot = svg.querySelector('.hd');
const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'cv'; o.prepend(cv);
const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
const cl = v => Math.max(0, Math.min(1, v)), mx = (a, b, k) => a + (b - a) * k, io = u => u * u * (3 - 2 * u), back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
/* the stage in metres: camera 1.45 m up, finish line 5 m away */
const PH = W < 700, F = 5, HW = PH ? 1.4 : 2.1, RW = HW * .97, CAM = 1.45, f = Math.min(H * 1.15, W * .455 * F / HW), hy = H * (PH ? .56 : .5), sx = (X, Z) => W / 2 + X * f / Z, sy = (h, Z) => hy + (CAM - h) * f / Z;
const quad = (a, fill) => { x.beginPath(); a.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); };
const flat = (X0, X1, Z0, Z1, c) => quad([[sx(X0, Z0), sy(0, Z0)], [sx(X1, Z0), sy(0, Z0)], [sx(X1, Z1), sy(0, Z1)], [sx(X0, Z1), sy(0, Z1)]], c);
const RUN = 1350, UP = 400, HOLD = 160, BE = 420, GO = 520, T0 = RUN + UP + HOLD, T1 = T0 + BE + 140, T2 = T1 + GO, END = T2 + 560;
const R = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, K = R.width / vb.width, bx = Y.getBBox(), CX = 852.4, SK = Math.tan(11 * Math.PI / 180);
const toX = R.left + (CX - vb.x) * K, toY = R.top + (100 - vb.y) * K;

function stage() { x.fillStyle = '#0c0f2c'; x.fillRect(0, 0, W, H);
  /* road, fading into the dark ahead, with centre dashes that give it speed */
  const g = x.createLinearGradient(0, sy(0, 26), 0, sy(0, F)); g.addColorStop(0, 'rgba(35,39,95,0)'); g.addColorStop(1, '#23275f'); quad([[sx(-RW, 1.2), sy(0, 1.2)], [sx(RW, 1.2), sy(0, 1.2)], [sx(RW, 40), sy(0, 40)], [sx(-RW, 40), sy(0, 40)]], g);
  const n = PH ? 10 : 16, z0 = F - .8, z1 = F + .5, d = (z1 - z0) / 3; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) flat(RW * (i / n * 2 - 1), RW * ((i + 1) / n * 2 - 1), z0 + k * d, z0 + (k + 1) * d, (i + k) % 2 ? '#0c0f2c' : '#fff'); }
function gantry() { const P = F + .45, p = f / P, l = sx(-HW, P), r = sx(HW, P), w = .1 * p, top = sy(PH ? 2.75 : 2.95, P), b = sy(PH ? 2.3 : 2.35, P);
  [l, r].forEach(X => { const g = x.createLinearGradient(X - w / 2, 0, X + w / 2, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff'); x.fillStyle = '#f2f0f8'; x.fillRect(X - w / 2, top, w, sy(0, P) - top);  });
  x.fillStyle = '#ff5b2e'; x.fillRect(l - w / 2, top, r - l + w, b - top);
  const c = (b - top) * .16, m = Math.round((r - l + w) / c), cw = (r - l + w) / m; for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#0c0f2c' : '#fff'; x.fillRect(l - w / 2 + i * cw, b + j * c - .5, cw + .5, c + .5); }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${(b - top) * .74}px Archivo, Arial, sans-serif`; if ('fontStretch' in x) x.fontStretch = 'expanded'; if ('letterSpacing' in x) x.letterSpacing = (b - top) * .1 + 'px'; x.fillText('FINISH', W / 2 + (b - top) * .05, (top + b) / 2 + (b - top) * .04); if ('letterSpacing' in x) x.letterSpacing = '0px'; }
/* tape across the posts at chest height; it bows on his chest, then snaps and both halves whip outwards */
function tape(hit) { const p = f / F, l = sx(-HW, F), r = sx(HW, F), y = sy(1.22, F), h = .11 * p; x.fillStyle = '#ffc247';
  if (hit <= 0) { x.fillRect(l, y, r - l, h); return; } const e = cl(hit), a = 1 - Math.pow(1 - e, 2); x.globalAlpha = 1 - cl((hit - .55) / .45);
  [-1, 1].forEach(k => { const X0 = k < 0 ? l : r, len = (r - l) / 2, N = 14, A = [], B = []; for (let i = 0; i <= N; i++) { const u = i / N, X = X0 - k * len * u * (1 - a * .62), w = Math.sin(u * 7 - hit * 11) * u * p * .2 * a, Yy = y + w + u * u * a * p * (.55 * hit - .25); A.push([X, Yy]); B.unshift([X, Yy + h * (1 - u * .15)]); } quad([...A, ...B], '#ffc247'); }); x.globalAlpha = 1; }
/* the runner from the front, in logo units: feet y=100, centre x=0. k: arms up, m: how much he is already the Y */
function man(px, py, s, t, k, m, hop) { x.save(); x.translate(px, py); x.transform(1, 0, -SK * m, 1, 0, 0); x.scale(s, s); x.translate(0, -100 - hop);
  const j = cl(k), limb = (a, b, r1, r2, c) => { const q = Math.atan2(b[1] - a[1], b[0] - a[0]); x.beginPath(); x.arc(a[0], a[1], r1, q + Math.PI / 2, q - Math.PI / 2); x.arc(b[0], b[1], r2, q - Math.PI / 2, q + Math.PI / 2); x.closePath(); x.fillStyle = c; x.fill(); };
  const mc = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mx(v, B[i], m))).join()})`; }, white = '#ffffff', skin = white, skinD = mc('#a3a2b8', white), vest = white, short = white, shoe = white;
  const bob = -Math.abs(Math.cos(t)) * 4 * (1 - j), sway = Math.sin(t) * 1.6 * (1 - j);
  const leg = d => { const p = Math.sin(t) * d * (1 - j), up = Math.max(0, p), bk = Math.max(0, -p); const h = [mx(d * 5, d * 3, m), mx(57 + bob, 62, m)], kn = [mx(d * (5.8 + up * 1.4), d * 3, m), mx(78 - up * 13 + bob, 80, m)], ft = [mx(d * (4.6 + up * .8), d * 3, m), mx(97 - up * 17 - bk * 24, 92, m)];
    return { z: up - bk, d() { const c = bk > .25 ? skinD : skin, shoe = c, short = up > bk || bk < .25 ? white : skinD; limb(kn, ft, mx(5.4 + up, 8, m), mx(4.4 + up, 8, m), c); limb(ft, [ft[0] + d * mx(1.2, 0, m), ft[1] + mx(3, 0, m)], mx(4.4 + up, 8, m), mx(4.6 + up, 8, m), shoe); limb(h, kn, mx(6.8, 8.5, m), mx(5.4 + up, 8, m), c); } }; };
  const arm = d => { const p = -Math.sin(t) * d * (1 - j), S = [mx(d * 13, d * 5, m) + sway, mx(28 + bob, 46, m)], e0 = [d * (20.5 + Math.abs(p) * 2), 44 + bob - Math.max(0, p) * 5], h0 = [d * (17 - Math.max(0, p) * 9 + Math.max(0, -p) * 5), 45 + bob - p * 13], E = [mx(e0[0], d * 26 + 6 * m, k), mx(e0[1], 14, k)], N = [mx(h0[0], d * 38 + (d > 0 ? 9 : 5) * m, k), mx(h0[1], -9, k)];
    return { z: p, d() { const skin = p < -.15 ? skinD : white; limb(S, E, mx(5.2, 10.5, m), mx(4.6, 10.5, m), skin); limb(E, N, mx(4.6, 10.5, m), mx(4.2, 10.5, m), skin); } }; };
  const lg = [leg(-1), leg(1)].sort((a, b) => a.z - b.z), ar = [arm(-1), arm(1)]; lg.forEach(q => q.d()); ar.filter(a => a.z < 0).forEach(a => a.d());
  /* torso, vest and race number */
  limb([sway * .5, mx(16 + bob, 50, m)], [sway * .5, 26 + bob], 4, 5, white); x.beginPath(); const sw = mx(14, 13, m), ww = mx(8, 11, m), ty = mx(23 + bob, 46, m), by = mx(59 + bob, 66, m); x.moveTo(-sw + sway, ty + 3); x.quadraticCurveTo(-sw + sway, ty - 1, -sw + 5 + sway, ty - 1); x.lineTo(sw - 5 + sway, ty - 1); x.quadraticCurveTo(sw + sway, ty - 1, sw + sway, ty + 3); x.lineTo(ww, by); x.lineTo(-ww, by); x.closePath(); x.fillStyle = vest; x.fill();
  ar.filter(a => a.z >= 0).forEach(a => a.d());
  /* head: gold, as in the logo */
  x.beginPath(); x.ellipse(sway * .6 + HX * m, mx(6 + bob, HD, m), mx(9, HR, m), mx(9.6, HR, m), 0, 0, 7); x.fillStyle = '#ffc247'; x.fill(); x.restore(); }
const db = dot.getBBox(), HR = db.width / 2, HD = db.y + HR, HX = db.x + HR - CX - SK * (100 - HD), YP = new Path2D(Y.getAttribute('d'));
const bigY = (px, py, s, a) => { x.save(); x.globalAlpha = a; x.translate(px, py); x.scale(s, s); x.translate(-CX, -100); x.fillStyle = '#fff'; x.fill(YP); x.beginPath(); x.arc(db.x + HR, HD, HR, 0, 7); x.fillStyle = '#ffc247'; x.fill(); x.restore(); };

L.forEach(p => { p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 100%'; p.style.transform = 'scaleY(0)'; }); dot.style.opacity = 0; Y.style.opacity = 0; Y.style.transform = 'none'; box.style.visibility = 'visible';
let t0 = 0, gone = false;
const frame = now => { if (gone) return; t0 ||= now; const t = now - t0, r = cl(t / RUN), Z = mx(24, F - .35, Math.pow(r, .8)), hit = (t - RUN + 60) / 640, k = t < RUN ? 0 : back(cl((t - RUN) / UP)), g = cl((t - T1) / GO), e = io(g), m = io(cl((t - T0) / BE)), hop = Math.sin(Math.PI * cl((t - RUN) / 440)) * 13;
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  if (m < 1) stage(r, hit, t); else if (e < 1) { x.fillStyle = '#0c0f2c'; x.fillRect(0, 0, W, H); }
  const s0 = f / Z * 1.78 / 113, px = W / 2, py = sy(0, Z), ps = Math.exp(mx(Math.log(s0), Math.log(K), e));
  if (m < 1) { x.fillStyle = 'rgba(12,15,44,.45)'; x.beginPath(); x.ellipse(px, py, s0 * (24 - hop * .5), s0 * 4.5, 0, 0, 7); x.fill(); }
  const behind = Z > F + .45; if (behind) { man(px, py, s0, t / 58, 0, 0, 0); gantry(); tape(0); } else { if (m < 1) { gantry(); if (hit > 0 && hit < 1) tape(hit); } }
  if (m > 0 && m < 1) { x.fillStyle = `rgba(12,15,44,${m})`; x.fillRect(0, 0, W, H); }
  if (!behind && g < 1) { const X = mx(px, toX, e), Q = mx(py, toY, e), a = cl((m - .5) / .45); if (a < .98) man(X, Q, ps, t / 58, k, m, hop); if (a) bigY(X, Q, ps, a); if (hit <= 0) tape(0); }
  if (g >= 1) { Y.style.opacity = dot.style.opacity = 1; }
  /* the other letters grow outwards from the Y */
  L.forEach((p, i) => { if (i === 6) return; const u = cl((t - T1 - GO * .5 - Math.abs(i - 6) * 48) / 340); p.style.transform = `scaleY(${u ? back(u).toFixed(3) : 0})`; });
  t < END ? requestAnimationFrame(frame) : fly(); };
const fly = () => { if (gone) return; gone = true; cv.remove(); L.forEach(p => { p.style.transform = 'none'; p.style.opacity = 1; }); dot.style.opacity = 1; const a = svg.getBoundingClientRect(), b = document.querySelector('.top .logo svg').getBoundingClientRect(), k = b.width / a.width;
  box.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${k})` }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
  html.classList.add('go'); o.animate([{ backgroundColor: '#0c0f2c' }, { backgroundColor: 'rgba(12,15,44,0)' }], { duration: 520, fill: 'forwards' }).onfinish = ended; };
requestAnimationFrame(frame); o.onclick = fly; })();
