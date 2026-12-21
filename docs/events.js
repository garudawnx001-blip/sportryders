(() => { const { $, $$ } = SR, f = $('#filters'), rows = $$('#evlist .ev'), P = new URLSearchParams(location.search);
[...f.elements].forEach(i => { if (P.get(i.name)) i.value = P.get(i.name); });
const run = () => { const v = Object.fromEntries(new FormData(f)); let n = 0;
  rows.forEach(r => { const ok = (!v.q || r.dataset.q.includes(v.q.trim().toLowerCase())) && (!v.sport || r.dataset.sport === v.sport) && (!v.city || r.dataset.city === v.city) && (!v.status || r.dataset.status === v.status) && (!v.km || r.dataset.km.split(' ').includes(v.km)); r.hidden = !ok; n += ok; });
  $('#found').textContent = n + (n === 1 ? ' event' : ' events'); $('#none').hidden = !!n; $('#evlist').hidden = !n;
  const q = new URLSearchParams(Object.entries(v).filter(x => x[1])).toString(); history.replaceState(history.state, '', q ? '?' + q : location.pathname); };
f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); $('#clear').onclick = () => { f.reset(); [...f.elements].forEach(i => i.value = ''); run(); }; run();
})();
