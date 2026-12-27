/* Deterministic, build-free simulation. No UI or network dependency.
   Opening assumptions, annual plans and resolved turns are kept separate so a
   campaign can be reconstructed and checked from its decisions alone. */
const Europe = ((D, cases) => {
  const { members, sectors, projects, byId, profiles } = D;
  const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(n, b));
  const total = (a, fn = (x) => x) => a.reduce((v, x, i) => v + fn(x, i), 0);
  const mean = (a, fn) => total(a, fn) / a.length;
  const weights = total(sectors, (s) => s.weight);
  const weighted = (s, fn) => total(s.sectors, (x) => x.weight * fn(x)) / weights;
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const rates = [0, 0.1, 0.25, 0.5, 0.75, 1, 1.5, 2];
  const baseGDP = 18800;
  const shares = total(members, (m) => m.gdp);
  const population = total(members, (m) => m.pop);
  const labels = [
    'Prosperity',
    'Freedom of action',
    'Resilience',
    'Technology',
    'Cohesion',
    'Fiscal health',
  ];
  const scoreWeights = [0.25, 0.25, 0.15, 0.15, 0.1, 0.1];
  const targets = ['us', 'cn'];
  const blocs = {
    trade: 'Open trade',
    investment: 'Joint investment',
    atlantic: 'Atlantic ties',
    autonomy: 'European control',
  };
  const effectNames = {
    growth: 'Prosperity',
    unity: 'Cohesion',
    tech: 'Sector technology',
    US: 'US relations',
    CN: 'China relations',
    safety: 'Research security',
    cn: 'China exposure',
    us: 'US exposure',
    other: 'Other exposure',
    local: 'Local supply',
    control: 'Independence',
    power: 'Leverage',
    share: 'Market share',
    buffer: 'Buffer',
    years: 'Switch time',
    relief: 'Disruption relief',
  };
  const tierNames = ['Low', 'Moderate', 'High', 'Strategic'];
  const tierExamples = [
    'Ordinary goods · open science',
    'Industrial machinery · materials',
    'Chip tools · AI and quantum',
    'Exceptional security implications',
  ];
  const tradeLevels = ['Promote', 'Standard', 'Check', 'Licence', 'Usually deny', 'Halt'];
  const researchLevels = ['Encourage', 'Open', 'Review', 'Safeguard', 'Exceptions', 'Suspend'];
  const channels = [
    'Publications',
    'Joint labs',
    'Exchanges',
    'Overseas centres',
    'Grant access',
    'Facilities',
    'IP licensing',
  ];
  const investmentRules = [
    'Screen acquisitions',
    'Review outbound capital',
    'Protect strategic ownership',
    'Subsidise local production',
    'Prefer EU procurement',
    'Require joint venture safeguards',
  ];
  const defaultPolicy = () => ({
    us: {
      exports: [1, 1, 1, 3],
      research: [1, 1, 2, 3],
      access: [0, 0, 0, 0, 0, 0, 0],
      rules: [1, 0, 0, 0, 0, 0],
    },
    cn: {
      exports: [1, 2, 3, 4],
      research: [1, 1, 3, 4],
      access: [0, 1, 0, 1, 1, 1, 1],
      rules: [1, 0, 1, 0, 0, 1],
    },
  });
  // Stateless seeded draws keep previews and restored campaigns identical.
  function roll(s, key, t = s.t) {
    let h = (s.seed ^ Math.imul(t + 1, 2654435761)) >>> 0;
    for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const period = (t) => (t >= 28 ? 'End of 2040' : 2027 + Math.floor(t / 2) + ' H' + ((t % 2) + 1));
  const funding = [
    {
      name: 'Co-financed',
      cost: 0.6,
      effect: 0.85,
      note: 'Private firms pay 40%. Retain 85% of benefits and lose 7 points of independent control.',
    },
    { name: 'Standard', cost: 1, effect: 1, note: 'Full public cost and standard benefits.' },
    {
      name: 'Expanded',
      cost: 3,
      effect: 1.65,
      note: 'Triple the cost for 65% more impact, with 10 points of extra delay risk.',
    },
  ];
  const price = (id, mode = 1) => Math.round(byId[id].cost * funding[mode].cost * 10) / 10;
  const mandate = () => ({
    modes: {},
    rates: members.map(() => 0.1),
    policy: defaultPolicy(),
    calls: [],
    orders: [],
    pick: null,
  });
  function start(seed = 1) {
    const s = {
      seed: seed >>> 0,
      t: 0,
      event: 0,
      plan: mandate(),
      sectors: copy(sectors),
      gdp: baseGDP,
      base: baseGDP,
      unity: 67,
      fiscal: 82,
      safety: 60,
      relations: { us: 71, cn: 54 },
      trust: members.map(() => 0),
      spent: 0,
      annual: 0,
      used: 0,
      paid: [],
      pipeline: [],
      log: [],
      loss: 0,
      failed: 0,
    };
    s.initial = metrics(s);
    return s;
  }
  // A disruption can spread to downstream industries. A local factory needs
  // operational control to provide full cover. Leverage mitigates coercion.
  function vulnerability(s, i, k) {
    const x = s.sectors[i],
      upstream = {
        1: [0, 6],
        2: [1, 6],
        4: [3],
        5: [0, 3, 4],
        6: [3],
        7: [0],
        8: [0],
        9: [6],
        10: [0, 3],
        11: [2],
      };
    const direct = (y) =>
      y[k] * (1 - 0.005 * y.buffer) * (1 - 0.000041 * y.local * y.control) * (0.56 + 0.067 * y.years);
    const inputs = upstream[i] || [];
    return clamp(
      0.85 * direct(x) + 0.15 * Math.max(direct(x), ...inputs.map((j) => direct(s.sectors[j]))),
    );
  }
  function stress(s, k) {
    const coercion = k !== 'other';
    const rows = s.sectors
      .map((x, i) => {
        const exposure = vulnerability(s, i, k) * (coercion ? 1 - x.power * 0.0035 : 1);
        return { i, exposure, loss: (exposure * (x.value + 55 * x.weight) * 0.00047 * s.gdp) / baseGDP };
      })
      .sort((a, b) => b.loss - a.loss);
    const loss = total(rows, (r) => r.loss);
    const affected = rows.filter((r) => r.exposure >= 42);
    const months = Math.round(
      total(rows, (r) => r.loss * s.sectors[r.i].years * 12) / Math.max(0.01, loss),
    );
    const support = members.filter(
      (m, i) =>
        s.unity +
          s.trust[i] -
          vulnerability(s, m.sector, k) * 0.4 -
          (k === 'us' && m.bloc === 'atlantic' ? 11 : 0) -
          (k === 'cn' && m.bloc === 'trade' ? 7 : 0) >=
        40,
    ).length;
    return { k, loss, affected: affected.length, months, support, rows };
  }
  function metrics(s) {
    const costs = ['us', 'cn', 'other'].map((k) => stress(s, k));
    const [us, cn] = costs;
    const worst = Math.max(us.loss, cn.loss);
    const liberty =
      100 -
      (((us.loss + cn.loss) * 0.15 + 0.25 * worst) * baseGDP) / s.gdp +
      0.2 * (us.support + cn.support - 33);
    const resilience =
      100 -
      mean(s.sectors, (_, i) => Math.max(...costs.map((c) => vulnerability(s, i, c.k)))) * 0.9 +
      0.14 * (s.safety - 60);
    const scores = [
      62 + 440 * (s.gdp / s.base - 1),
      liberty,
      resilience,
      weighted(s, (x) => 0.78 * x.tech + 0.22 * x.power),
      s.unity,
      s.fiscal,
    ].map((n) => clamp(n));
    const overall = total(scores, (x, i) => x * scoreWeights[i]);
    return { scores, overall, costs, leverage: weighted(s, (x) => x.power), gdp: s.gdp };
  }
  const getCase = (s) => cases[s.event];
  const option = (s) => getCase(s)?.[4][s.plan.pick];
  const phase = (s) => (s.t % 2 ? 'Jul – Dec' : 'Jan – Jun');
  function cap(s, i) {
    const m = members[i],
      backing = s.trust[i] + (s.plan.calls.includes(i) ? 14 : 0);
    return clamp(
      m.cap + Math.floor((s.unity - 60 + backing) / 15) * 0.25 + (s.plan.calls.includes(i) ? 0.25 : 0),
      0.1,
      2,
    );
  }
  const gdpOf = (s, i) => (members[i].gdp / shares) * s.gdp;
  const accepted = (s, i) => (s.t % 2 ? s.paid[i] : Math.min(cap(s, i), s.plan.rates[i]));
  const bet = (s, i) =>
    ((members[i].gdp / shares) * (s.t % 2 ? s.yearGDP : s.gdp) * accepted(s, i)) / 100;
  function budget(s) {
    const pool = s.t % 2 ? s.annual : total(members, (_, i) => bet(s, i));
    const infrastructure = total(s.plan.orders, (id) => price(id, s.plan.modes[id]));
    const decision = option(s)?.[3].cost || 0;
    const industry = total(targets, (k) => s.plan.policy[k].rules[3]) * 2;
    const remaining = pool - s.used - infrastructure - decision - industry;
    return {
      pool,
      infrastructure,
      decision,
      industry,
      remaining: Math.abs(remaining) < 1e-7 ? 0 : remaining,
      now: infrastructure + decision + industry,
    };
  }
  function vote(s, pick = s.plan.pick) {
    const [, sector, authority, , choices] = getCase(s),
      stance = choices[pick]?.[0];
    const national = members.findIndex((m) => m.code === authority);
    const detail = members.map((m, i) => {
      const ally = m.bloc === stance,
        conflict =
          (m.bloc === 'atlantic' && stance === 'autonomy') ||
          (m.bloc === 'trade' && stance === 'atlantic') ||
          (m.bloc === 'autonomy' && stance === 'trade');
      const priority = m.sector === sector;
      const benefit = s.plan.orders.some((id) => byId[id].s === m.sector);
      const opinion =
        48 +
        (s.unity - 60) * 0.42 +
        s.trust[i] +
        (ally ? 15 : conflict ? -9 : 1) +
        (priority ? 4 : 0) +
        (benefit ? 8 : 0) +
        (s.plan.calls.includes(i) ? 26 : 0) +
        (roll(s, m.code + 'council') - 0.5) * 16 -
        (accepted(s, i) > 0.5 ? 5 : 0);
      return { opinion, yes: opinion >= 50, benefit, priority, ally };
    });
    const count = detail.filter((d) => d.yes).length;
    const pop = (100 * total(members, (m, i) => (detail[i].yes ? m.pop : 0))) / population;
    const passes =
      authority === '-' ||
      (national >= 0 ? detail[national].yes : count >= 15 && (pop >= 65 || count >= 24));
    return { national, detail, pop, count, authority, passes, stance };
  }
  // Each policy changes growth, transfer risk, new partnerships and the
  // intensity of efforts abroad to replace European suppliers.
  function policy(p) {
    const sensitive = ([a, b, c, d]) => a * 0.04 + b * 0.1 + c * 0.33 + d * 0.53;
    const exposure = ([a, b, c, d]) => a * 0.42 + b * 0.34 + c * 0.18 + d * 0.06;
    const guard = mean(p.access, (x, i) => x * [0.5, 1.4, 0.7, 1.3, 0.7, 1.1, 1.3][i]);
    const [inward, outward, acquire, subsidy, procure, venture] = p.rules;
    const friction =
      exposure(p.exports) + exposure(p.research) * 0.55 + guard * 0.32 + total(p.rules) * 0.13;
    const scrutiny =
      0.5 * sensitive(p.exports) +
      0.5 * sensitive(p.research) +
      guard * 0.48 +
      inward * 0.18 +
      outward * 0.18 +
      venture * 0.22;
    const autonomy =
      inward * 0.16 + outward * 0.08 + acquire * 0.33 + subsidy * 0.38 + procure * 0.42 + venture * 0.15;
    const science = (1.8 - exposure(p.research)) * 0.16 - 0.12 * guard - 0.045 * outward;
    return { friction, scrutiny, autonomy, science };
  }
  function ruleImpact(p, k) {
    const baseline = policy(defaultPolicy()[k]),
      x = policy(p);
    return {
      gdp: (baseline.friction - x.friction) * 0.035,
      safety: (x.scrutiny - baseline.scrutiny) * 0.54,
      tech: x.science - baseline.science,
      opinion: (baseline.friction - x.friction) * 0.57,
      exposure: 0.14 - x.autonomy * 0.49,
      erosion: Math.max(0, x.scrutiny - 2.6) * 0.105,
    };
  }
  const delivered = (s, id) => s.pipeline.some((p) => p.id === id && p.done);
  function barrier(s, id, mode = 1) {
    const p = byId[id];
    if (s.pipeline.some((q) => q.id === id)) return 'Already funded';
    if (s.plan.orders.includes(id)) return '';
    if (p.needs && !delivered(s, p.needs)) return 'Needs ' + byId[p.needs].name + ' in service';
    if (s.t + p.years * 2 > 28) return 'Delivery after 2040';
    if (s.plan.orders.length >= 3) return 'Three starts already planned';
    if (budget(s).remaining + 1e-7 < price(id, mode)) return 'Insufficient funds';
    return '';
  }
  const risk = (s, p, mode = s.plan.modes[p.id]) =>
    Math.round(
      clamp(
        0.07 +
          (mode === 2 ? 0.1 : 0) +
          p.years * 0.025 +
          Math.max(0, 60 - s.sectors[p.s].tech) * 0.004 +
          Math.max(0, s.pipeline.filter((q) => !q.done).length + s.plan.orders.length - 5) * 0.035,
        0.06,
        0.62,
      ) * 100,
    );
  function bump(x, k, v) {
    x[k] = k === 'years' ? clamp(x[k] + v, 0.5, 10) : clamp(x[k] + v);
  }
  function deliver(s, q, news) {
    const p = byId[q.id],
      x = s.sectors[p.s];
    if (!q.delay && roll(s, 'slip' + p.id) < q.risk / 100) {
      q.delay = true;
      q.due += 2;
      news.push(
        p.name +
          ' slipped by one year. ' +
          (q.due > 28
            ? 'It will miss the final review.'
            : 'The revised plan retains 75% of its benefits.'),
      );
      return;
    }
    const fraction = (q.delay ? 0.75 : 1) * funding[q.mode].effect;
    for (const [k, v] of Object.entries(profiles[p.type])) bump(x, k, v * fraction);
    if (q.mode === 0) bump(x, 'control', -7);
    if (p.partner === 'United States') bump(x, 'us', 6);
    if (p.id === 'wind') bump(x, 'us', -6);
    if (p.id === 'refine' || p.id === 'magnet' || p.id === 'stock') {
      for (const i of [4, 5, 6, 10])
        bump(s.sectors[i], p.id === 'stock' ? 'buffer' : 'cn', (p.id === 'stock' ? 6 : -4) * fraction);
    }
    q.done = s.t + 1;
    news.push(p.name + ' entered service. ' + p.note);
    s.unity += 0.35;
  }
  function nextEvent(s) {
    // A fixed opening, then weighted sampling without replacement. Draw
    // across the whole economy even when both external relationships are good.
    const seen = new Set(s.log.map((r) => r.event));
    const recent = s.log.slice(-3).map((r) => cases[r.event][1]);
    const choices = cases.map((c, i) => {
      if (seen.has(i)) return 0;
      let n = recent.includes(c[1]) ? 0.17 : 1;
      if (c[5])
        n *=
          0.7 +
          vulnerability(s, c[1], c[5]) / 65 +
          (c[5] === 'other' ? 0 : Math.max(0, 65 - s.relations[c[5]]) / 30);
      if (c[1] === 1 && s.safety < 45) n *= 2;
      if (i === 36 && s.sectors[0].power < 80) n *= 4;
      return n;
    });
    let r = roll(s, 'case') * total(choices);
    return choices.findIndex((n) => (r -= n) < 0);
  }
  function check(s) {
    if (s.t >= 28) return 'Campaign complete';
    if (!option(s)) return 'Choose a response in Briefing first.';
    if (budget(s).remaining < 0)
      return 'Your plan exceeds the annual budget. Remove a project, change the response or revise contributions.';
    return '';
  }
  function resolve(state) {
    const error = check(state);
    if (error) throw Error(error);
    const s = copy(state),
      before = metrics(s),
      b = budget(s),
      v = vote(s);
    const [, i, authority, , , shock] = getCase(s);
    const decider =
      v.national < 0 ? 'The Council' : authority === 'NL' ? 'The Netherlands' : members[v.national].name;
    const x = s.sectors[i],
      news = [],
      reactions = [],
      plan = copy(s.plan);
    const effects = v.passes ? option(s)[3] : { unity: -3, growth: -0.5 };
    const spend = b.now - (v.passes ? 0 : b.decision);
    if (!(s.t % 2)) {
      s.paid = members.map((m, j) => accepted(s, j));
      s.annual = b.pool;
      s.yearGDP = s.gdp;
    }
    s.used += spend;
    s.spent += spend;
    if (!v.passes) {
      s.failed++;
      news.push(
        decider +
          ' withheld support. Existing arrangements continue. ' +
          (b.decision ? 'The decision budget is released. ' : '') +
          'Other orders stand.',
      );
    } else
      news.push(
        authority === '-'
          ? 'The Commission implemented your response.'
          : v.national >= 0
            ? decider + ' backed your proposal.'
            : 'The measure passed with ' +
              v.count +
              ' governments and ' +
              v.pop.toFixed(1) +
              '% of the population.',
      );
    s.trust = s.trust.map((t, j) => {
      const d = v.detail[j];
      const strain = s.t % 2 ? 0 : Math.max(0, plan.rates[j] - s.paid[j]) * 4;
      return clamp(
        0.83 * t +
          (plan.calls.includes(j) ? 3 : 0) +
          (d.benefit ? 2 : 0) +
          (v.passes ? (d.ally ? 1 : -0.5) : 0) -
          strain,
        -16,
        18,
      );
    });
    for (const id of plan.orders) {
      const p = byId[id];
      s.pipeline.push({
        id,
        mode: plan.modes[id] ?? 1,
        start: s.t,
        due: s.t + p.years * 2,
        risk: risk(state, p),
        done: 0,
        delay: false,
      });
    }
    for (const [k, n] of Object.entries(effects)) {
      if (k === 'US' || k === 'CN') s.relations[k.toLowerCase()] += n;
      else if (k === 'unity' || k === 'safety') s[k] += n;
      else if (k in x) bump(x, k, n);
    }
    const fiscalRate = (100 * spend) / s.yearGDP;
    let loss = 0;
    // Maximum headline GDP changes are intentionally modest. The benchmark
    // advances at 0.70% each semester; individual choices move the gap.
    let growth =
      0.7 +
      (effects.growth || 0) * 0.16 -
      0.12 * fiscalRate +
      0.006 * (weighted(s, (z) => z.tech) - 69) +
      0.003 * (weighted(s, (z) => z.share) - 16);
    if (shock) {
      const severity = vulnerability(s, i, shock) * (1 - (effects.relief || 0) / 100);
      const impact = (severity * (0.34 + 0.16 * x.weight) * s.gdp) / baseGDP;
      loss += impact;
      news.push(
        'The disruption cost €' +
          impact.toFixed(1) +
          'bn of output' +
          (effects.relief ? ' after ' + effects.relief + '% relief.' : '.') +
          ' ' +
          (shock === 'other' ? 'Third-country' : shock === 'us' ? 'US' : 'Chinese') +
          ' exposure and upstream dependencies determined the loss.',
      );
    }
    for (const k of targets) {
      const change = ruleImpact(plan.policy[k], k);
      const actor = k === 'us' ? 'Washington' : 'Beijing';
      growth += change.gdp;
      s.safety += change.safety;
      // Competing investment erodes static strengths. A larger market share
      // improves the payoff from research and scale.
      for (const z of s.sectors) {
        bump(z, k, change.exposure);
        bump(z, 'control', 0.09 * policy(plan.policy[k]).autonomy);
        bump(z, 'tech', change.tech + (0.04 * (s.safety - 60)) / 12);
        bump(z, 'power', -0.065 - change.erosion + (z.tech - 70) * 0.0018);
      }
      s.relations[k] = clamp(s.relations[k] + change.opinion + (56 - s.relations[k]) * 0.045);
      const r = s.relations[k],
        sensitive = k === 'us' ? [1, 2, 8, 10, 11] : [3, 4, 5, 6, 0];
      const j = sensitive[Math.floor(roll(s, k + 'sector') * sensitive.length)];
      const z = s.sectors[j];
      let note;
      if (roll(s, k + 'move') < clamp((58 - r) / 67, 0, 0.86)) {
        const hit = vulnerability(s, j, k) * (0.22 + 0.17 * roll(s, 'scale' + k)) * (1 - z.power / 200);
        loss += hit;
        note =
          (k === 'us'
            ? 'tightens access to US services and components'
            : 'slows approvals for European firms') +
          ' in ' +
          z.name.toLowerCase() +
          '. Output falls by €' +
          hit.toFixed(1) +
          'bn.';
        bump(z, k, -1.2);
      } else if (r > 60 && roll(s, k + 'offer') < (r - 40) / 70) {
        note =
          'offers preferred contracts in ' +
          z.name.toLowerCase() +
          '. Output gains 0.05%, but exposure rises by 2 points.';
        growth += 0.05;
        bump(z, k, 2);
      } else {
        bump(z, 'power', -1.1);
        note =
          'invests in alternatives to European suppliers in ' +
          z.name.toLowerCase() +
          '. European leverage there slips by one point.';
      }
      reactions.push(actor + ' ' + note);
    }
    s.safety = clamp(s.safety);
    if (s.safety < 55 && roll(s, 'inquiry') < (55 - s.safety) * 0.026) {
      bump(x, 'power', -6);
      s.unity -= 2;
      news.push(
        'An undisclosed research agreement reduced European leverage in ' +
          x.name.toLowerCase() +
          '. Governments request stronger reviews.',
      );
    }
    for (const q of s.pipeline) if (!q.done && q.due <= s.t + 1) deliver(s, q, news);
    const running = s.pipeline.filter((p) => p.done).length;
    const overshoot = mean(members, (_, j) => Math.max(0, s.plan.rates[j] - s.paid[j]));
    s.fiscal = clamp(
      s.fiscal + 0.46 - 3.5 * fiscalRate - 0.012 * running + Math.min(0.6, (growth - 0.7) * 1.2),
    );
    s.unity = clamp(
      s.unity +
        0.045 * (64 - s.unity) +
        0.1 * plan.calls.length -
        overshoot * 1.65 -
        Math.max(0, fiscalRate - 0.35) * 2 -
        Math.max(0, 55 - s.fiscal) * 0.045 -
        loss / 55,
    );
    growth += 0.0016 * running - (s.fiscal < 55 ? 0.003 * (55 - s.fiscal) : 0);
    s.gdp = s.gdp * (1 + growth / 100) - loss;
    s.loss += loss;
    s.base *= 1.007;
    const after = metrics(s);
    s.log.push({
      event: s.event,
      plan,
      passed: v.passes,
      spend,
      loss,
      news,
      reactions,
      scores: after.scores,
      overall: after.overall,
      gdp: s.gdp,
      balances: copy(s.relations),
      pool: s.annual,
      remaining: s.annual - s.used,
      delta: after.scores.map((n, j) => n - before.scores[j]),
    });
    s.t++;
    if (!(s.t % 2)) {
      s.annual = 0;
      s.used = 0;
      s.paid = [];
    }
    s.plan = { ...plan, calls: [], pick: null, orders: [], modes: {} };
    s.event = s.t === 28 ? null : nextEvent(s);
    return s;
  }
  // No arbitrary state is trusted on load. Validate a compact decision tape,
  // reconstruct all results, then restore the uncommitted planning sheet.
  const save = (s) =>
    JSON.stringify({ v: 1, seed: s.seed, turns: s.log.map((l) => l.plan), draft: s.plan });
  function validate(s, p) {
    const fail = () => {
      throw Error('Invalid plan in campaign file.');
    };
    const list = (a, max, f) =>
      Array.isArray(a) && a.length <= max && new Set(a).size === a.length && a.every(f);
    const valid = (a, n, max) =>
      Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= 0 && v <= max);
    if (
      !Array.isArray(p.rates) ||
      p.rates.length !== 27 ||
      p.rates.some((v, i) => !rates.includes(v) || (s.t % 2 && v !== s.plan.rates[i]))
    )
      fail();
    if (
      !list(p.calls, 2, (x) => Number.isInteger(x) && x >= 0 && x < 27) ||
      !list(
        p.orders,
        3,
        (id) =>
          typeof id === 'string' &&
          Object.hasOwn(byId, id) &&
          (!byId[id].needs || delivered(s, byId[id].needs)) &&
          s.t + byId[id].years * 2 <= 28 &&
          !s.pipeline.some((q) => q.id === id),
      )
    )
      fail();
    if (p.pick !== null && (!Number.isInteger(p.pick) || !getCase(s)?.[4][p.pick])) fail();
    const clean = {};
    for (const k of targets) {
      const { exports, research, access, rules } = p.policy[k];
      if (!valid(exports, 4, 5) || !valid(research, 4, 5) || !valid(access, 7, 2) || !valid(rules, 6, 1))
        fail();
      clean[k] = { exports, research, access, rules };
    }
    const modes = {};
    for (const id of p.orders) {
      const mode = p.modes?.[id] ?? 1;
      if (![0, 1, 2].includes(mode)) fail();
      modes[id] = mode;
    }
    return { pick: p.pick, modes, calls: p.calls, orders: p.orders, rates: p.rates, policy: clean };
  }
  function restore(raw) {
    if (typeof raw !== 'string' || raw.length > 100000) throw Error('Invalid campaign file.');
    const a = JSON.parse(raw);
    if (a.v !== 1 || !Number.isInteger(a.seed) || !Array.isArray(a.turns) || a.turns.length > 28)
      throw Error('Unrecognised campaign format.');
    let s = start(a.seed);
    for (const p of a.turns) {
      s.plan = validate(s, p);
      s = resolve(s);
    }
    if (s.t < 28) s.plan = validate(s, a.draft);
    return s;
  }
  return {
    ...D,
    cases,
    funding,
    price,
    clamp,
    total,
    copy,
    start,
    period,
    phase,
    labels,
    scoreWeights,
    effectNames,
    blocs,
    rates,
    targets,
    tierNames,
    tierExamples,
    tradeLevels,
    researchLevels,
    channels,
    investmentRules,
    defaultPolicy,
    ruleImpact,
    getCase,
    option,
    bet,
    gdpOf,
    accepted,
    cap,
    budget,
    vote,
    metrics,
    stress,
    vulnerability,
    risk,
    delivered,
    barrier,
    check,
    resolve,
    save,
    restore,
  };
})(
  typeof module !== 'undefined' ? require('./data.js') : EuropeData,
  typeof module !== 'undefined' ? require('./cases.js') : EuropeCases,
);
if (typeof module !== 'undefined') module.exports = Europe;
