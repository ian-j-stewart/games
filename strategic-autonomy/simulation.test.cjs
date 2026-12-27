// Run with node --test simulation.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const G = require('./simulation');
const start = () => G.start(2027);
function close(a, b) {
  assert.ok(Math.abs(a - b) < 1e-6, a + ' != ' + b);
}
function add(s, id, mode = 1) {
  assert.equal(G.barrier(s, id, mode), '');
  s.plan.orders.push(id);
  s.plan.modes[id] = mode;
}
function cheap(s) {
  s.plan.pick = G.getCase(s)[4].findIndex((o) => !o[3].cost);
}
test('27 countries, normalised GDP, 12 sectors and distinct projects', () => {
  const s = start();
  assert.equal(G.members.length, 27);
  assert.equal(
    G.total(G.members, (m) => m.pop),
    453849003,
  );
  close(
    G.total(G.members, (_, i) => G.gdpOf(s, i)),
    18800,
  );
  close(G.budget(s).pool, 18.8);
  assert.equal(G.sectors.length, 12);
  assert.equal(new Set(G.projects.map((p) => p.id)).size, 62);
  for (const p of G.projects) {
    assert.ok(G.profiles[p.type] && G.sectors[p.s] && (!p.needs || G.byId[p.needs]));
  }
});
test('national consent, blocked expenditure and promised benefits', () => {
  const s = start();
  s.plan.pick = 0;
  assert.equal(G.vote(s).national, 4);
  assert.equal(G.vote(s).passes, false);
  const failed = G.resolve(s);
  assert.equal(failed.failed, 1);
  s.plan.calls = [4];
  assert.ok(G.vote(s).passes);
  const passed = G.resolve(s);
  assert.ok(passed.relations.us > failed.relations.us);
  assert.ok(passed.sectors[0].power < failed.sectors[0].power);
  s.plan.calls = [];
  s.plan.pick = 3;
  s.trust[4] = -15;
  const blocked = G.resolve(s);
  assert.equal(blocked.spent, 0);
  assert.equal(blocked.failed, 1);
});
test('double majority and minimum blocking minority', () => {
  const s = start();
  s.event = 2;
  s.plan.pick = 0;
  function coalition(indices) {
    s.trust = s.trust.map((_, i) => (indices.includes(i) ? 100 : -100));
    return G.vote(s).passes;
  }
  const all = G.members.map((_, i) => i);
  assert.ok(!coalition(all.slice(0, 14)));
  assert.ok(!coalition(all.slice(-15)));
  assert.ok(coalition(all.slice(0, 15)));
  assert.ok(coalition(all.slice(3)));
});
test('budget is locked across semesters and unused authority expires', () => {
  let s = start();
  assert.throws(() => G.resolve(s));
  s.plan.pick = 3;
  add(s, 'pack');
  add(s, 'labs');
  s.plan.policy.us.rules[3] = 1;
  assert.equal(G.budget(s).now, 18);
  s = G.resolve(s);
  close(s.used, 18);
  close(G.budget(s).pool, 18.8);
  cheap(s);
  assert.throws(() => G.resolve(s), /budget/);
  s.plan.policy.us.rules[3] = 0;
  assert.equal(G.barrier(s, 'stock'), 'Insufficient funds');
  s = G.resolve(s);
  close(s.used, 0);
  close(G.budget(s).pool, s.gdp * 0.001);
});
test('time to delivery, dependencies, delayed projects, co-financing and cross-sector effects', () => {
  const s = start();
  cheap(s);
  assert.ok(G.barrier(s, 'frontier').includes('Open pilot'));
  add(s, 'stock', 0);
  add(s, 'labs');
  close(G.budget(s).infrastructure, 5.8);
  let x = G.resolve(s);
  assert.equal(x.sectors[3].buffer, 0);
  while (x.t < 6) {
    cheap(x);
    x = G.resolve(x);
  }
  assert.ok(x.sectors[3].buffer > 0 && x.sectors[5].buffer > 0);
  assert.ok(x.sectors[3].control < s.sectors[3].control);
  assert.ok(G.delivered(x, 'labs'));
  x.plan.rates.fill(0.25);
  assert.equal(G.barrier(x, 'frontier'), '');
  assert.equal(G.barrier(x, 'stock'), 'Already funded');
  let delayed = false;
  for (let j = 0; j < 40 && !delayed; j++) {
    let t = G.start(j);
    cheap(t);
    add(t, 'labs', 2);
    for (let i = 0; i < 4; i++) {
      cheap(t);
      t = G.resolve(t);
    }
    if (t.pipeline[0].delay) {
      delayed = true;
      assert.equal(t.pipeline[0].due, 6);
      assert.equal(t.pipeline[0].done, 0);
    }
  }
  assert.ok(delayed);
});
test('policy channels diverge and sensitivity matters', () => {
  const s = start(),
    a = G.copy(s),
    b = G.copy(s);
  cheap(a);
  cheap(b);
  a.plan.policy.us.research[0] = 5;
  b.plan.policy.us.research[3] = 5;
  const x = G.resolve(a),
    y = G.resolve(b);
  assert.ok(x.gdp < y.gdp && x.safety < y.safety);
  assert.equal(x.relations.cn, y.relations.cn);
  assert.notEqual(x.relations.us, y.relations.us);
  assert.ok(G.stress(s, 'us').loss > 0);
  const m = G.metrics(s);
  s.sectors.forEach((x) => {
    x.us = 0;
  });
  assert.equal(G.stress(s, 'us').loss, 0);
  assert.ok(G.metrics(s).scores[1] > m.scores[1]);
});
test('every case has working, affordable options and recognised effects', () => {
  assert.equal(G.cases.length, 50);
  let count = 0;
  for (const [i, c] of G.cases.entries()) {
    assert.ok(G.sectors[c[1]]);
    assert.ok(['EU', '-', ...G.members.map((m) => m.code)].includes(c[2]));
    assert.ok(c[4].some((o) => !o[3].cost));
    for (const [j, o] of c[4].entries()) {
      const s = start();
      s.event = i;
      s.plan.pick = j;
      assert.ok(Object.keys(o[3]).every((k) => k === 'cost' || G.effectNames[k]));
      assert.ok(G.blocs[o[0]]);
      assert.ok(Number.isFinite(G.metrics(G.resolve(s)).overall));
      count++;
    }
  }
  assert.equal(count, 152);
});
test('save validation rejects duplicate orders, arbitrary state and illegal changes', () => {
  let s = start();
  cheap(s);
  add(s, 'stock');
  const data = JSON.parse(G.save(s));
  data.draft.orders.push('stock');
  assert.throws(() => G.restore(JSON.stringify(data)));
  const a = JSON.parse(G.save(G.resolve(s)));
  a.draft.rates[0] = 2;
  assert.throws(() => G.restore(JSON.stringify(a)));
  const invalid = JSON.parse(G.save(s));
  invalid.draft.orders = ['frontier'];
  assert.throws(() => G.restore(JSON.stringify(invalid)));
  assert.throws(() => G.restore('[]'));
  assert.throws(() => G.restore('not json'));
});
test('full campaigns replay exactly, remain bounded and offer a winning strategy', () => {
  let wins = 0;
  const seen = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    let s = G.start(seed);
    for (let t = 0; t < 28; t++) {
      seen.add(s.event);
      if (!(s.t % 2)) s.plan.rates.fill(0.25);
      cheap(s);
      const c = G.getCase(s);
      let best = -Infinity,
        pick = s.plan.pick,
        calls = [];
      for (let j = 0; j < c[4].length; j++) {
        s.plan.pick = j;
        s.plan.calls = [];
        if (G.check(s)) continue;
        const v = G.vote(s);
        if (v.national >= 0) s.plan.calls = [v.national];
        else s.plan.calls = v.detail.flatMap((d, i) => (d.yes ? [] : [i])).slice(0, 2);
        const e = c[4][j][3];
        const value =
          (G.vote(s).passes ? 10 : 0) +
          (e.unity || 0) +
          (e.growth || 0) / 2 +
          (e.safety || 0) / 3 -
          (e.cn || 0) / 9 -
          (e.us || 0) / 9;
        if (value > best) {
          best = value;
          pick = j;
          calls = s.plan.calls;
        }
      }
      s.plan.pick = pick;
      s.plan.calls = calls;
      for (const p of G.projects) if (!G.barrier(s, p.id)) add(s, p.id);
      s = G.resolve(s);
      const m = G.metrics(s);
      assert.ok(m.scores.every((v) => v >= 0 && v <= 100));
      assert.ok(s.used <= s.annual + 1e-7);
    }
    if (G.metrics(s).overall >= 70) wins++;
    assert.equal(s.event, null);
    assert.equal(s.t, 28);
    assert.equal(new Set(s.log.map((r) => r.event)).size, 28);
    assert.throws(() => G.resolve(s), /complete/);
    assert.deepEqual(G.restore(G.save(s)), s);
  }
  assert.equal(seen.size, 50);
  assert.ok(wins > 0);
});
