/* The SPORTRYDERS runner: a small jointed figure that runs, then raises both arms and becomes the Y of the logo.
   Drawn in the logo's own units: feet at y=100, centre at x=0. */
window.SR_RUNNER = (g, o = {}) => {
  const NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); g.append(e); return e; }, c = o.color || '#fff';
  const line = op => mk('polyline', { fill: 'none', stroke: c, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op });
  const armB = line(.62), legB = line(.62), body = line(1), legF = line(1), armF = line(1), head = mk('circle', { fill: o.head || '#ffc247', r: 15 });
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), P = (e, ...p) => e.setAttribute('points', p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '));
  /* t: stride angle, k: 0 running, 1 arms up (may overshoot), hop: height above ground */
  return (t, k = 0, hop = 0) => {
    const up = -Math.abs(Math.cos(t)) * 5 * (1 - k) - hop, hip = [-4, 58 + up], sh = [9, 27 + up], j = Math.min(1, k);
    const leg = f => { const s = t + f * Math.PI, a = Math.sin(s) * .95 + .12, b = a - .25 - 1.25 * Math.max(0, Math.cos(s)), n = [hip[0] + Math.sin(a) * 23, hip[1] + Math.cos(a) * 23]; return [n, [n[0] + Math.sin(b) * 23, n[1] + Math.cos(b) * 23]]; };
    const arm = f => { const a = -Math.sin(t + f * Math.PI) * 1.05 - .1, b = a + 1.5, e = [sh[0] + Math.sin(a) * 19, sh[1] + Math.cos(a) * 19]; return [e, [e[0] + Math.sin(b) * 18, e[1] + Math.cos(b) * 18]]; };
    const [l1, l2] = [leg(0), leg(1)], [a1, a2] = [arm(0), arm(1)], H = mix(hip, [0, 66 - hop], j), S = mix(sh, [0, 55 - hop], j);
    P(body, S, H); body.setAttribute('stroke-width', 23 + 3 * j);
    [[legF, l1, 4], [legB, l2, -4]].forEach(([e, l, x]) => { P(e, H, mix(l[0], [x * .3, 80 - hop], j), mix(l[1], [x * .3, 90 - hop * .7], j)); e.setAttribute('stroke-width', 15 + 6 * j); });
    [[armF, a1, 1], [armB, a2, -1]].forEach(([e, a, x]) => { P(e, S, mix(a[0], [x * 25, 17 - hop], k), mix(a[1], [x * 41, -9 - hop], k)); e.setAttribute('stroke-width', 12 + 10 * j); });
    armB.setAttribute('opacity', .62 + .38 * j); legB.setAttribute('opacity', .62 + .38 * j);
    const hd = mix([17, 1 + up], [0, 1 - hop], j); head.setAttribute('cx', hd[0].toFixed(1)); head.setAttribute('cy', hd[1].toFixed(1));
  };
};
