// Air is the only vehicle. Glide U->D: Air + one rider (anyone), needs launch. Draught D->U: Air + one of F/W, needs fan && gate.
// Spots U: U pU lU ; D: D pD lD mD (second light plate). Boulder may start in alcove K (upstairs) behind door Y.
const P = ['F', 'W', 'E', 'A'];
const SP = { U: ['U', 'pU', 'lU'], D: ['D', 'pD', 'lD', 'mD', 'nD'] };
const zone = (s) => (s === 'X' ? 'X' : s === 'K' ? 'U' : s.endsWith('U') ? 'U' : 'D');
const T = ['fan', 'launch', 'gate', 'exit', 'Y'];
export function solve(w, start, opts = {}) {
  const pressed = (st, plate) => {
    const heavy = plate[0] === 'p';
    if (st.B === plate) return true;
    return P.some((n) => st[n] === plate && (!heavy || n === 'E'));
  };
  const raw = (st, k) => { const c = w[k]; if (!c || !c.src) return true; const srcs = Array.isArray(c.src) ? c.src : [c.src]; const n = srcs.filter((s) => pressed(st, s)).length; let v = n >= (c.req ?? 1); if (c.inv) v = !v; return v; };
  const sig = (st, k) => raw(st, k) || (w[k]?.latch && st.L.includes(k[0]));
  const key = (st) => P.map((n) => st[n]).join() + '|' + st.B + '|' + st.L;
  const norm = (st) => { let L = st.L; for (const k of T) if (w[k]?.latch && !L.includes(k[0]) && raw(st, k)) L += k[0]; return { ...st, L }; };
  const s0 = norm({ ...start, L: '' });
  const seen = new Map([[key(s0), null]]);
  let q = [s0];
  const free = (st, spot) => !P.some((n) => st[n] === spot) && st.B !== spot;
  let found = null, count = 0; const edges = opts.graph ? new Map() : null;
  while (q.length && !found) {
    const nq = [];
    for (const st of q) {
      if (!opts.graph && P.every((n) => st[n] === 'X')) {
        const path = []; let k = key(st);
        while (seen.get(k)) { const e = seen.get(k); path.push(e.m); k = e.prev; }
        found = path.reverse(); break;
      }
      const out = [];
      const mv = (ch, m) => out.push([norm({ ...st, ...ch }), m]);
      for (const n of P) {
        const s = st[n]; if (s === 'X') continue;
        const z = zone(s);
        for (const t of SP[z]) if (t !== s && (t === 'U' || t === 'D' || free(st, t))) mv({ [n]: t }, `${n} ${s}->${t}`);
        if (z === 'D' && sig(st, 'exit')) mv({ [n]: 'X' }, `${n} exits`);
        if (n === 'E' && zone(st.B) === z && st.B !== 'X') {
          if (st.B === 'K') { if (sig(st, 'Y')) mv({ B: 'U' }, 'E pulls B out of the alcove'); }
          else if (opts.chain) { const nx = { U: 'lU', lU: 'pU' }[st.B]; if (nx && free(st, nx)) mv({ B: nx }, `E pushes B ${st.B}->${nx}`); }
          else if (!(opts.permanent && st.B === 'pU')) for (const t of SP[z]) if (t !== st.B && (t === 'U' || t === 'D' || free(st, t))) mv({ B: t }, `E pushes B ${st.B}->${t}`);
        }
      }
      if (st.A === 'U' && sig(st, 'launch')) {
        mv({ A: 'D' }, 'A glides alone');
        for (const r of ['F', 'W', 'E']) if (st[r] === 'U') mv({ A: 'D', [r]: 'D' }, `A glides with ${r}`);
      }
      if (st.A === 'D' && sig(st, 'fan') && sig(st, 'gate')) {
        mv({ A: 'U' }, 'A rides up');
        for (const r of (opts.noLift ? [] : ['F', 'W'])) if (st[r] === 'D') mv({ A: 'U', [r]: 'U' }, `A carries ${r} up`);
      }
      if (edges) edges.set(key(st), out.map(([n]) => key(n)));
      for (const [n, m] of out) { const k = key(n); if (!seen.has(k)) { seen.set(k, { prev: key(st), m }); nq.push(n); } }
    }
    q = nq;
  }
  if (opts.graph) return edges;
  if (!found) return null;
  return found;
}
// Dead-end check: states reachable from start from which the goal is unreachable.
export function deadEnds(w, start) {
  return null;
}
