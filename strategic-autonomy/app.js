/* Browser interface. All game changes go through the current draft or resolve(). */
(() => {
  'use strict';
  const G = Europe,
    $ = (id) => document.getElementById(id);
  const storage = 'strategic-autonomy.eu.v1';
  let page = 0;
  let s,
    tab = 'Briefing',
    party = 'cn',
    mode = 1,
    filter = -1,
    view = 'available',
    only = 'all',
    toastTimer,
    autosaved = false,
    savedError = false;
  const dialog = $('dialog');
  const freshSeed = () => Math.floor(Math.random() * 4294967296);
  try {
    const raw = localStorage.getItem(storage);
    s = raw ? G.restore(raw) : G.start(2027);
    autosaved = !!raw;
  } catch {
    s = G.start(2027);
    savedError = true;
  }
  const icons = {
    brief: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
    policy: 'M4 6h7m5 0h4M4 12h2m5 0h9M4 18h9m5 0h2M11 4h5v4h-5zM6 10h5v4H6zM13 16h5v4h-5z',
    council: 'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
    fund: 'M4 20V10h4v10M10 20V6h4v14M16 20V3h4v17M2 20h20',
    sector: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    history: 'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l4 2',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    menu: 'M3 6h18M3 12h18M3 18h18',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    next: 'M9 5l7 7-7 7',
    up: 'M3 17l6-6 4 4 8-10m-7 0h7v7',
    shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6Zm-4 10 3 3 5-6',
    compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2 6-6 2 2-6Z',
    chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
    people: 'M15 21v-2a6 6 0 0 0-12 0v2M9 10a4 4 0 1 0 0-8 4 4 0 1 0 0 8m7-7a4 4 0 0 1 0 7m1 4q5 0 5 7',
    wallet: 'M4 6h16v14H4Q2 20 2 18V6q0-2 3-2l12-2v4M20 10h-6v6h6m-3-3h.1',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-10-1v6m0-10v.3',
    close: 'M5 5l14 14M5 19 19 5',
    plus: 'M4 12h16M12 4v16',
    check: 'M4 12l5 5L20 6',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
    save: 'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
    load: 'M12 15V3M7 8l5-5 5 5M3 15v6h18v-6',
    phone: 'M5 3h4l2 5-3 3 5 5 3-3 5 2v4q-1 4-6 2A23 23 0 0 1 3 7Q2 3 5 3Z',
    star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  };
  const ico = (k) =>
    `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  function stars(n, r, x, y, size) {
    return Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return `<path transform="translate(${x + r * Math.sin(a)} ${y - r * Math.cos(a)}) scale(${size})" d="M0-1 .22-.31 .95-.31 .36.12 .59.81 0 .38-.59.81-.36.12-.95-.31-.22-.31Z"/>`;
    }).join('');
  }
  function flag(k) {
    return `<svg class="flag" aria-hidden="true" viewBox="0 0 30 20">${
      k === 'us'
        ? '<path fill="white" d="M0 0h30v20H0z"/><path stroke="#ba3545" stroke-width="1.55" d="M0 .77h30M0 3.85h30M0 6.92h30M0 10h30M0 13.08h30M0 16.15h30M0 19.23h30"/><path fill="#20477d" d="M0 0h14v10.77H0z"/><path stroke="white" stroke-dasharray="1 1.7" d="M1 2h12M1 5h12M1 8h12"/>'
        : '<path fill="#d73b32" d="M0 0h30v20H0z"/><g fill="#ffdf54">' +
          stars(1, 0, 5, 5, 3) +
          [2, 4.5, 7, 9.5].map((y, i) => stars(1, 0, i === 0 || i === 3 ? 9 : 11, y, 1)).join('') +
          '</g>'
    }</svg>`;
  }
  const logo = `<svg class="emblem" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="25" fill="#0b4098"/><g fill="#ffce38">${stars(12, 16.1, 25, 25, 2.85)}</g></svg>`;
  const round = Math.round;
  const num = (n, dp = 1) =>
    n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const euro = (n, dp = 1) => `${n < -0.00001 ? '−' : ''}€${num(Math.abs(n), dp)}bn`;
  const signed = (x, d = 0) => (+x.toFixed(d) > 0 ? '+' : '') + (+x.toFixed(d)).toFixed(d);
  const country = (i) => (G.members[i].code === 'NL' ? 'The Netherlands' : G.members[i].name);
  const name = (k) => ({ us: 'United States', cn: 'China', other: 'Other suppliers' })[k];
  const colour = (n) => (n < 45 ? '#cf8931' : n < 65 ? '#2f65ae' : '#158572');
  const bar = (n, c = 'var(--blue)') =>
    `<span class="bar"><i style="width:${G.clamp(n)}%;background:${c}"></i></span>`;
  const ring = (n) =>
    `<div class="ring"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" fill="none" stroke="#e9eef5" stroke-width="4"/><circle cx="25" cy="25" r="22" fill="none" stroke="#1954b2" stroke-width="4" stroke-linecap="round" stroke-dasharray="${n * 1.3823} 139"/></svg><b>${round(n)}</b></div>`;
  const act = (key, label, cls = 'btn', attr = '') =>
    `<button class="${cls}" data-act="${key}" ${attr}>${label}</button>`;
  const link = (key, label) => act(key, label + ' ' + ico('arrow'), 'link');
  const pill = (text, cls = '') => `<span class="pill ${cls}">${text}</span>`;
  const select = (key, opts, current, label) =>
    `<select data-change="${key}" aria-label="${label}">${opts.map(([v, n]) => `<option value="${v}" ${v === current ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const options = (a) => a.map((x, i) => [i, x]);
  const moneyRate = G.rates.map((n) => [n, n + '%']);
  const stats = (a) =>
    `<div class="statline">${a.map(([k, v]) => `<div><span class="slabel">${k}</span><div class="number">${v}</div></div>`).join('')}</div>`;
  const pair = (k, v) => `<div class="between tableline"><span>${k}</span><strong>${v}</strong></div>`;
  const heading = (title, desc, side = '') =>
    `<div class="headline"><div><h1>${title}</h1><p class="pageIntro">${desc}</p></div>${side}</div>`;
  const segment = (key, items, current) =>
    `<div class="tabstrip">${items.map(([val, label]) => act(key + ':' + val, label, 'tab-btn' + (current === val ? ' active' : ''), 'aria-pressed="' + (current === val) + '"')).join('')}</div>`;
  const done = () => s.t >= 28;
  const suffix = (t) => G.period(t).replace(' H1', ' · Jan–Jun').replace(' H2', ' · Jul–Dec');
  const nav = [
    ['Briefing', 'brief'],
    ['Policy', 'policy'],
    ['Council', 'council'],
    ['Investments', 'fund'],
    ['Sectors', 'sector'],
    ['Record', 'history'],
  ];
  function masthead() {
    return `<header><div class="wrap">
    <div class="top">
      <button class="brand" data-act="tab:Briefing" aria-label="Strategic Autonomy home">${logo}<span><b>Strategic Autonomy</b><small>European economic security</small></span></button>
      <div class="timeline"><div class="between"><strong>${done() ? '2040' : G.period(s.t)}</strong><span class="eyebrow">${done() ? 'Final review' : 'Turn ' + (s.t + 1) + ' / 28'}</span></div><div class="ticks">${Array.from({ length: 28 }, (_, i) => '<i class="' + (i < s.t ? 'past' : i === s.t ? 'now' : '') + '"></i>').join('')}</div></div>
      <div class="actions row">${act('guide', ico('book') + '<span class="guideLabel">Guide</span>', 'link guide', 'aria-label="How to play"')}${done() ? act('new', 'Play again ' + ico('arrow'), 'btn primary') : act('review', 'End turn ' + ico('arrow'), 'btn primary')}${act('menu', ico('menu'), 'iconbtn', 'aria-label="Game menu"')}</div>
    </div>
    <nav class="nav" aria-label="Game areas">${nav
      .filter(([n]) => !done() || !['Policy', 'Council'].includes(n))
      .map(([n, k]) =>
        act(
          'tab:' + n,
          ico(k) + (done() && n === 'Briefing' ? 'Verdict' : n),
          tab === n ? 'active' : '',
          tab === n ? 'aria-current="page"' : '',
        ),
      )
      .join('')}
    ${done() ? '' : act('tab:Investments', ico('wallet') + euro(G.budget(s).remaining) + ' available', 'funds')}</nav>
  </div></header>`;
  }
  const iconList = ['up', 'compass', 'shield', 'chip', 'people', 'wallet'];
  function outlook(m) {
    return `<section class="card inset"><div class="between">
    <div><h2 class="side">Union outlook</h2><div class="small muted mt8">Economic security · out of 100</div></div>${ring(m.overall)}
  </div><hr>${m.scores.map((v, i) => `<div class="metric">${ico(iconList[i])}<span>${G.labels[i]}</span>${bar(v, colour(v))}<b>${round(v)}</b></div>`).join('')}
    <div class="between small mt"><span class="muted">GDP <b class="ink">€${num(s.gdp / 1000, 2)}tn</b></span>${link('score', 'Score guide')}</div>
  </section>`;
  }
  function costCard(m) {
    return `<section class="card inset"><h2 class="side">The cost of saying no</h2><div class="small muted mt8">Annual output at risk if Europe resists pressure from each power.</div>
    ${m.costs
      .slice(0, 2)
      .map(
        ({ k, loss }) =>
          `<div class="between tableline"><span class="row">${flag(k)}<b>${name(k)}</b></span><span class="number" style="font-size:23px">${euro(loss)}</span></div>`,
      )
      .join('')}
    <div class="mt">${link('stress', 'Run stress tests')}</div>
    </section>`;
  }
  function budgetCard() {
    const b = G.budget(s);
    return `<section class="card inset">
   <div class="between"><h2 class="side">Investment budget</h2>${pill(2027 + Math.floor(s.t / 2))}</div>
   <div class="mt"><span class="number ${b.remaining < 0 ? 'red' : ''}">${euro(b.remaining)}</span><span class="small muted"> of ${euro(b.pool)} left</span></div>
   <div class="budgetbar mt8">${[s.used, b.infrastructure, b.decision + b.industry].map((n) => '<i style="width:' + (n ? G.clamp((n / Math.max(0.0001, b.pool)) * 100) : 0) + '%"></i>').join('')}</div>
   ${b.remaining < 0 ? '<p class="red small mt8">Cut spending or revise contributions before ending the turn.</p>' : ''}
   <div class="between mt">${link('tab:Investments', 'Choose projects')}${act('tab:Council', 'Contributions', 'link')}</div></section>`;
  }
  function allies() {
    return `<section class="card inset"><h2 class="side mb">External relations</h2>${G.targets.map((k) => `<div class="mt"><div class="between mb8"><span class="row">${flag(k)}${name(k)}</span><b>${round(s.relations[k])} <small>/ 100</small></b></div>${bar(s.relations[k], colour(s.relations[k]))}</div>`).join('')}${!done() ? '<div class="mt">' + link('tab:Policy', 'Set engagement policy') + '</div>' : ''}</section>`;
  }
  function effects(o) {
    return (
      '<span class="chips">' +
      Object.entries(o)
        .filter(([k]) => k !== 'cost')
        .map(([k, n]) => {
          const negative = ['cn', 'us', 'other', 'years'].includes(k) ? n > 0 : n < 0;
          return `<span class="${negative ? 'red' : 'green'}">${G.effectNames[k]} ${signed(n, Number.isInteger(n) ? 0 : 1)}${k === 'relief' ? '%' : k === 'years' ? ' yr' : ''}</span>`;
        })
        .join('') +
      '</span>'
    );
  }
  function authorityText(v) {
    return v.national >= 0
      ? G.members[v.national].name + ' · National consent'
      : v.authority === 'EU'
        ? 'Council vote'
        : 'Commission decision';
  }
  function voteText(v) {
    if (v.authority === '-') return 'No vote required';
    if (v.national >= 0) return country(v.national) + (v.passes ? ' supports this' : ' opposes this');
    return v.count + '/27 states · ' + num(v.pop) + '% population';
  }
  function voteBlock() {
    if (!G.option(s)) return '';
    const v = G.vote(s);
    if (v.authority === '-') return '';
    return `<div class="promo ${v.passes ? '' : 'warning'} between wraprow mt"><div><b>${v.passes ? 'Support secured' : 'Support missing'}</b><div>${voteText(v)}</div></div>${link('tab:Council', v.passes ? 'See support' : 'Negotiate')}</div>`;
  }
  function brief(m) {
    const [title, i, au, body, choices, shock] = G.getCase(s),
      v = G.vote(s);
    const b = G.budget(s);
    return `<div class="layout"><div class="stack">
   <div class="mobile mobileSummary between">${act('score', ico('compass') + ' Outlook ' + round(m.overall), 'row tight')}${act('tab:Investments', ico('wallet') + euro(b.remaining) + ' left', 'row tight')}${act('guide', ico('book') + ' Guide', 'row tight')}</div>
   <article class="card">
    <img src="cover.jpg" class="hero" alt="An EU flag over the Brussels skyline, the Commission building and a container port">
    <div class="pad"><div class="between wraprow mb"><span class="kicker">${shock ? 'Disruption' : 'Decision'} ${String(s.t + 1).padStart(2, '0')} · ${G.sectors[i].name}</span>${pill(ico(au === '-' ? 'brief' : 'council') + authorityText(v), 'info')}</div>
    <h1>${title}</h1><p class="lede">${body}</p>
    ${shock ? `<div class="promo warning mb">Before relief, ${name(shock)} exposure puts <b>${euro((G.vulnerability(s, i, shock) * (0.34 + 0.16 * s.sectors[i].weight) * s.gdp) / 18800)}</b> of output at risk this turn.</div>` : ''}
    <div class="between mb"><b>Choose your response</b>${act('sector:' + i, 'Sector brief ' + ico('next'), 'link')}</div>
    <div class="choices">${choices
      .map(([stance, n, desc, e], j) => {
        const selected = s.plan.pick === j;
        return act(
          'pick:' + j,
          `<span class="letter">${'ABCDE'[j]}</span>
        <span class="grow"><strong>${n} ${e.cost ? pill(euro(e.cost, 0), 'gold') : ''}</strong><span class="desc">${desc}</span>${selected ? effects(e) : ''}</span><span class="radio"></span>`,
          'choice',
          'aria-pressed="' + selected + '"',
        );
      })
      .join('')}</div>${voteBlock()}
    <p class="small muted mt">You can change this response, negotiate support and order projects until you confirm the turn.</p></div>
    <div class="cardfoot between wraprow">${link('tab:Investments', 'Plan investments')}${act('review', 'Review turn ' + ico('arrow'), 'btn primary')}</div>
   </article>
   <div class="promo between wraprow"><div><b>Your mandate</b><br>Keep Europe prosperous and able to choose its own policies through 2040.</div>${link('guide', 'How to play')}</div>
  </div><aside class="stack asidegrid">${outlook(m)}${budgetCard()}${costCard(m)}${allies()}${s.t ? act('report:' + (s.t - 1), ico('history') + ' Last turn’s report', 'btn') : ''}</aside></div>`;
  }
  function council() {
    const v = G.vote(s),
      b = G.budget(s),
      selected = !!G.option(s),
      fixed = s.t % 2 === 1;
    const national = v.national >= 0,
      need = v.authority !== '-';
    const rows = G.members
      .map((m, i) => ({ m, i, d: v.detail[i] }))
      .sort((a, b) => Number(b.i === v.national) - Number(a.i === v.national));
    const same = s.plan.rates.every((x) => x === s.plan.rates[0]);
    return (
      heading(
        'The Council',
        'Propose annual contributions and make up to two calls each half-year. Governments protect their own industries and foreign ties.',
        link('tab:Briefing', 'Back to decision'),
      ) +
      `<div class="layout"><div class="stack"><div class="card pad">
      <div class="between smcol mb"><div><h2>National contributions</h2><div class="small muted mt8">${fixed ? 'This year’s pledges are locked until January.' : 'Set a request for all 27 governments or adjust individual offers.'}</div></div>
       ${fixed ? pill('Agreed · ' + (2027 + Math.floor(s.t / 2))) : select('rate:all', [[-1, 'Custom rates'], ...moneyRate], same ? s.plan.rates[0] : -1, 'Request from all states')}</div>
      ${!fixed ? '<p class="small muted">Each state caps its pledge. A call raises its ceiling. Repeated demands above the ceiling cost trust and cohesion.</p>' : ''}
      <div class="between wraprow mb">${segment(
        'only',
        [
          ['all', 'All states'],
          ['swing', 'Opposed'],
          ['calls', 'Contacted'],
        ],
        only,
      )}${pill(s.plan.calls.length + ' of 2 calls', 'info')}</div>
      <div class="mobile between mobileSummary mb">${G.option(s) ? voteText(v) : 'No response selected'}${link('tab:Investments', euro(b.remaining) + ' left')}</div>
      <div class="country head slabel"><span>Member · interest</span><span>Position</span><span>GDP ask</span><span>Pledge</span><span>Outreach</span></div>
      ${
        rows
          .filter(
            ({ i, d }) =>
              only === 'all' ||
              (only === 'calls'
                ? s.plan.calls.includes(i)
                : selected && need && (!national || v.national === i) && !d.yes),
          )
          .map(({ m, i, d }) => {
            const contact = s.plan.calls.includes(i),
              votes = selected && need && (v.national === i || !national);
            return `<div class="country">
         <div><b>${m.name}</b>${i === v.national ? ' <span class="blue">★</span>' : ''}<small style="display:block">${G.sectors[m.sector].name}</small><span class="tiny muted">${G.blocs[m.bloc]}</span></div>
         <div>${votes ? pill(d.yes ? 'Supports' : 'Opposes', d.yes ? 'good' : 'bad') : pill(!selected ? 'No proposal' : 'Advisory')}
         <div class="tiny muted mt8">${num(m.pop / 4538490.03)}% pop.</div></div>
         <div>${fixed ? s.plan.rates[i] + '%' : select('rate:' + i, moneyRate, s.plan.rates[i], m.name + ' request as % of GDP')}<div class="tiny muted">${fixed ? 'Requested' : 'Cap ' + num(G.cap(s, i), 2) + '%'}</div></div>
         <div class="small"><b>${euro(G.bet(s, i), 2)}</b><div class="tiny ${G.accepted(s, i) < s.plan.rates[i] ? 'red' : 'muted'}">${num(G.accepted(s, i), 2)}% GDP</div></div>
         ${act('call:' + i, (contact ? ico('check') : '') + (contact ? 'Called' : 'Call'), 'btn smallbtn' + (contact ? ' picked' : ''), 'aria-label="Call ' + m.name + '" aria-pressed="' + contact + '" ' + (!contact && s.plan.calls.length === 2 ? 'disabled' : ''))}
        </div>`;
          })
          .join('') || '<p class="promo">No states match this selection.</p>'
      }
     </div></div>
     <aside class="stack sticky">${budgetCard()}
     <div class="card inset"><h2 class="side mb">${authorityText(v)}</h2>
      ${selected ? `<p><b>${G.option(s)[1]}</b></p>${pill(voteText(v), v.passes ? 'good' : 'bad')}` : link('tab:Briefing', 'Choose a response')}
      <p class="small muted mt">${national ? 'Only the starred government must agree. Other states can advise and contribute.' : need ? 'A proposal needs 15 states representing 65% of the population. With 24 in favour, the remaining three cannot block it.' : 'The Commission can act directly. Use your calls to build trust or improve national pledges.'}</p>
      <p class="small muted">Calls and projects in a government’s priority sector can secure its support. Without approval, the existing policy remains in force and cohesion falls.</p>
      ${act('review', 'Review turn ' + ico('arrow'), 'btn primary mt')}</div>
     <div class="card inset"><h3 class="mb8">Annual plan</h3>${pair('GDP requested', num(G.total(G.members, (_, i) => G.gdpOf(s, i) * s.plan.rates[i]) / s.gdp, 2) + '%')}${pair('Agreed pool', euro(b.pool))}${pair('Countries limiting pledges', G.members.filter((_, i) => G.accepted(s, i) < s.plan.rates[i]).length)}</div>
    </aside></div>`
    );
  }
  function policy() {
    const p = s.plan.policy[party],
      imp = G.ruleImpact(p, party);
    return (
      heading(
        'Engagement policy',
        'Set separate rules for the US and China. They persist until you change them. All actions assume compliance with applicable law.',
        segment(
          'party',
          G.targets.map((k) => [k, flag(k) + name(k)]),
          party,
        ),
      ) +
      `<div class="layout"><div class="stack"><section class="card pad"><div class="between wraprow mb"><h2>Exports & research</h2>${act('baseline', 'Restore baseline', 'link')}</div>
   <p class="muted small">Choose how closely to work with ${name(party) === 'China' ? 'China' : 'the United States'} in each sensitivity band.</p>
   <div class="policyrow head slabel"><span>Sensitivity</span><span>Export policy</span><span>Research policy</span></div>
   ${G.tierNames.map((n, i) => `<div class="policyrow"><div><b>${n}</b><div class="small muted">${G.tierExamples[i]}</div></div>${['exports', 'research'].map((k) => '<div><div class="mobile slabel">' + (k === 'exports' ? 'Exports' : 'Research') + '</div>' + select('rule:' + k + ':' + i, options(k === 'exports' ? G.tradeLevels : G.researchLevels), p[k][i], n + ' ' + k) + '</div>').join('')}</div>`).join('')}
   </section>
   <section class="card pad"><h2 class="mb8">Research access</h2><p class="small muted">Apply additional conditions to specific forms of collaboration, including work conducted abroad.</p>
    ${G.channels.map((n, i) => `<div class="between tableline"><label>${n}</label>${select('rule:access:' + i, options(['Open', 'Safeguards', 'Closed']), p.access[i], n)}</div>`).join('')}
   </section>
   <section class="card pad"><h2 class="mb">Investment rules</h2>
    <div class="cols">${G.investmentRules.map((n, i) => `<label class="checkrow"><input type="checkbox" data-change="rule:rules:${i}" ${p.rules[i] ? 'checked' : ''}>${n}${i === 3 ? ' · €2bn/turn' : ''}</label>`).join('')}</div>
    <p class="small muted mt">Screening protects sensitive assets. Subsidies and procurement build alternatives faster, while a broad set of restrictions raises costs for firms.</p></section>
   </div>
   <aside class="stack sticky"><div class="card inset"><div class="row mb">${flag(party)}<h2 class="side">Policy effects</h2></div>
   <p class="small muted">Each half-year, relative to the starting policy for ${name(party)}.</p>
   ${pair('GDP growth', signed(imp.gdp, 3) + ' pp')}${pair('Research security', signed(imp.safety, 2))}${pair('Technology per sector', signed(imp.tech, 2))}${pair('Relations', signed(imp.opinion, 2))}
   <hr><small>Including underlying trends</small>${pair('Exposure per sector', signed(imp.exposure, 2))}${pair('Substitution pressure', signed(-imp.erosion, 2))}
   <p class="small muted mt">The more you restrict access, the greater the incentive to replace European suppliers. Broad research restrictions also reduce what European labs learn.</p></div>
   ${allies()}${budgetCard()}</aside></div>`
    );
  }

  function investments() {
    const b = G.budget(s);
    const available = G.projects.filter(
      (p) => !s.pipeline.some((q) => q.id === p.id) && (filter === -1 || p.s === filter),
    );
    const selected = s.plan.orders;
    const bySector = filter === -1 ? s.pipeline : s.pipeline.filter((q) => G.byId[q.id].s === filter);
    const showOrders = !done() && view === 'available';
    const pages = Math.max(1, Math.ceil(available.length / 8));
    page = Math.min(page, pages - 1);
    const pager =
      pages === 1
        ? ''
        : `<div class="between pager">
    ${act('page:' + (page - 1), '← Previous', 'btn smallbtn', page === 0 ? 'disabled' : '')}
    <span class="small muted">${page * 8 + 1}–${Math.min(available.length, (page + 1) * 8)} of ${available.length} projects</span>
    ${act('page:' + (page + 1), 'Next →', 'btn smallbtn', page + 1 >= pages ? 'disabled' : '')}
  </div>`;
    return (
      heading(
        'Investment programme',
        done()
          ? 'The programme at the end of 2040.'
          : 'Choose up to three new projects per turn. Commit the full public cost now. Benefits arrive when work finishes.',
        done() ? '' : link('tab:Council', 'Negotiate funding'),
      ) +
      `<div class="layout"><div class="stack">
   <div class="catalogue"><div class="between smcol">${
     done()
       ? ''
       : segment(
           'view',
           [
             ['available', 'Catalogue'],
             ['funded', 'Portfolio · ' + s.pipeline.length],
           ],
           view,
         )
   }
   ${select('filter', [[-1, 'All sectors'], ...G.sectors.map((x, i) => [i, x.name])], filter, 'Filter investments by sector')}</div>
   ${done() ? '' : `<div class="mobile between mt8"><b class="small ${b.remaining < 0 ? 'red' : ''}">${euro(b.remaining)} left · ${selected.length}/3 starts</b>${link('plan', 'Your plan')}</div>`}</div>
   ${
     showOrders
       ? `<div class="card inset"><div class="between smcol"><h3>Financing</h3>${segment(
           'mode',
           G.funding.map((m, i) => [i, m.name]),
           mode,
         )}</div>
   <p class="small muted mt8">${G.funding[mode].note} Applies to new selections.</p></div>
   ${pager}<div class="cols">${
     available
       .slice(page * 8, page * 8 + 8)
       .map((p) => {
         const planned = selected.includes(p.id),
           md = planned ? s.plan.modes[p.id] : mode;
         const why = G.barrier(s, p.id, md),
           amount = G.price(p.id, md);
         return `<section class="card inset flexcol"><div class="between mb"><span class="slabel">${G.sectors[p.s].name}</span>${pill(p.years + ' yr · ' + (s.t + p.years * 2 > 28 ? 'Beyond term' : G.period(s.t + p.years * 2 - 1)), s.t + p.years * 2 > 28 ? 'bad' : '')}</div>
      <h3 class="mb8">${p.name}</h3><p class="small muted grow">${p.note}</p>
      <div class="between"><b>${euro(amount, Number.isInteger(amount) ? 0 : 1)}</b>${act('project:' + p.id, 'Details ' + ico('next'), 'link')}</div>
      ${why && !planned ? '<div class="small red mt8">' + why + '</div>' : ''}
      ${act('order:' + p.id + ':' + md, planned ? ico('check') + 'Remove · ' + G.funding[md].name : ico('plus') + 'Add to plan', 'btn mt' + (planned ? ' picked' : ''), (!planned && why ? 'disabled ' : '') + 'aria-label="' + (planned ? 'Remove ' : 'Fund ') + p.name + '"')}
     </section>`;
       })
       .join('') || '<p>No unfunded projects in this sector.</p>'
   }</div>${pager}`
       : `<div class="stack">${
           bySector
             .slice()
             .sort((a, b) => (a.done || 0) - (b.done || 0) || a.due - b.due)
             .map((q) => {
               const p = G.byId[q.id];
               return `<section class="card inset"><div class="between wraprow mb8"><span class="slabel">${G.sectors[p.s].name} · ${G.funding[q.mode].name} · ${euro(G.price(q.id, q.mode))}</span>${pill(q.done ? 'In service · ' + G.period(q.done - 1) : q.due > 28 ? 'After 2040' : (q.delay ? 'Delayed · ' : 'Due · ') + G.period(q.due - 1), q.done ? 'good' : q.delay ? 'bad' : 'info')}</div>
      <div class="between"><h3>${p.name}</h3>${link('project:' + q.id, 'Details')}</div>
      <p class="small muted mt8">${p.note}</p>${q.done ? '' : bar((100 * (s.t - q.start)) / (q.due - q.start))}</section>`;
             })
             .join('') || '<p class="promo">No funded projects in this view.</p>'
         }</div>`
   }
    </div><aside class="stack sticky">
    ${
      done()
        ? ''
        : `<section class="card inset">
      <div class="between mb" id="plan"><h2 class="side">Your plan</h2>${pill(selected.length + ' / 3 starts', 'info')}</div>
      ${selected.map((id) => `<div class="between tableline small"><span>${G.byId[id].name}<span class="slabel">${G.funding[s.plan.modes[id]].name} · ${euro(G.price(id, s.plan.modes[id]))}</span></span>${act('order:' + id, ico('close'), 'iconbtn', 'aria-label="Drop ' + G.byId[id].name + '"')}</div>`).join('') || '<p class="small muted">No new starts planned.</p>'}
      <hr>${pair('Annual pool', euro(b.pool))}${pair('Already spent', euro(s.used))}${pair('Decision & subsidies', euro(b.decision + b.industry))}${pair('Project orders', euro(b.infrastructure))}
      <div class="between mt"><b>Available</b><span class="number ${b.remaining < 0 ? 'red' : ''}">${euro(b.remaining)}</span></div>
      <p class="muted small mt8">${s.t % 2 ? 'Unused funds expire at year-end.' : 'The remaining budget also covers July to December.'}</p>
      ${act('review', 'Review turn ' + ico('arrow'), 'btn primary mt')}
      <div class="mt">${link('tab:Briefing', 'Return to briefing')}</div></section>`
    }
    <section class="card inset"><h2 class="side mb">Delivery</h2>${pair('In service', s.pipeline.filter((p) => p.done).length)}${pair('Under construction', s.pipeline.filter((p) => !p.done).length)}${pair('Delayed at least once', s.pipeline.filter((p) => p.delay).length)}
     <p class="small muted mt">More than five simultaneous builds raise the delay risk for new starts. A delay costs a year and a quarter of the planned benefits.</p>
    </section></aside></div>`
    );
  }
  function projectDialog(id) {
    const p = G.byId[id],
      q = s.pipeline.find((q) => q.id === id),
      md = q?.mode ?? s.plan.modes[id] ?? mode;
    const planned = s.plan.orders.includes(id),
      reason = G.barrier(s, id, md);
    const amount = G.funding[md].effect * (q?.delay ? 0.75 : 1);
    const outcome = Object.fromEntries(
      Object.entries(G.profiles[p.type]).map(([k, v]) => [k, v * amount]),
    );
    if (md === 0) outcome.control = (outcome.control || 0) - 7;
    if (p.partner === 'United States') outcome.us = 6;
    if (p.id === 'wind') outcome.us = -6;
    modal(
      p.name,
      `<div class="kicker mb">${G.sectors[p.s].name}</div><p class="lede">${p.note}</p>
    ${pair(G.funding[md].name + ' · public cost', euro(G.price(id, md)))}${pair('Construction', p.years + ' years')}
    ${pair('Delay risk at commitment', (q?.risk ?? G.risk(s, p, md)) + '%')}${pair('Partner', p.partner || 'EU consortium')}
    ${p.needs ? pair('Requires', G.byId[p.needs].name) : ''}
    <h3 class="mt2">Expected sector changes</h3>${effects(outcome)}
    <p class="small muted mt">Changes are capped at 100. Building locally can still leave support or vital inputs under foreign control.</p>
    ${['stock', 'refine', 'magnet'].includes(id) ? '<p class="small muted">Also protects batteries, automotive, energy and defence from mineral disruptions.</p>' : ''}
    ${!q && !planned && reason ? '<div class="promo warning mt">' + reason + '</div>' : ''}`,
      !done() && !q
        ? act(
            'order:' + id + ':' + md,
            planned ? 'Remove from plan' : 'Add to plan',
            'btn primary',
            reason && !planned ? 'disabled' : '',
          )
        : '',
    );
  }
  function sectorsPage(m) {
    return (
      heading(
        'Strategic sectors',
        'Where can Europe act independently? Select a sector to inspect its suppliers, strengths and investment options.',
        act('stress', ico('compass') + ' Stress tests', 'btn'),
      ) +
      `<div class="card inset mb">${stats([
        ['European leverage', num(m.leverage, 0) + '/100'],
        ['Research security', num(s.safety, 0) + '/100'],
        ['Technology', num(m.scores[3], 0) + '/100'],
      ])}</div>
    <div class="three">${s.sectors
      .map((x, i) =>
        act(
          'sector:' + i,
          `<span class="between mb"><strong>${x.name}</strong>${ico('next')}</span>
    ${['us', 'cn', 'other'].map((k) => `<span class="between small mt8"><span style="width:110px">${name(k)}</span><span class="grow">${bar(x[k], x[k] >= 70 ? '#c8753b' : x[k] > 45 ? '#456da7' : '#7394b8')}</span><b style="width:24px;text-align:right">${round(x[k])}</b></span>`).join('')}
    <span class="between small muted mt"><span>Local supply <b>${round(x.local)}%</b></span><span>Leverage <b>${round(x.power)}</b></span></span>`,
          'item',
        ),
      )
      .join('')}</div>
    <p class="small muted mt">Exposure indices run from 0 to 100. Dependencies overlap, so the three bars do not sum to 100%. Figures are simulation assumptions.</p>`
    );
  }
  function sectorDialog(i) {
    const x = s.sectors[i];
    modal(
      x.name,
      `<p class="lede">${x.note}</p>
    ${stats([
      ['Local supply', round(x.local) + '%'],
      ['Operating control', round(x.control) + '%'],
      ['Switch time', num(x.years) + ' yr'],
    ])}
    <p class="small muted mt">Local supply covers a share of EU demand. Operating control measures the share of that local output Europe can run independently.</p>
    ${pair('Technology · leverage', round(x.tech) + ' / ' + round(x.power))}
    ${pair('Global market share', num(x.share) + '%')}
    ${pair('Modelled value added at baseline', euro(x.value, 0))}
    ${pair('Systemic importance', x.weight + ' / 5')}${pair('Buffer', round(x.buffer) + ' / 100')}
    <h3 class="mt2">Supply risks</h3>
    ${['us', 'cn', 'other'].map((k) => pair(name(k), round(x[k]) + ' exposure · ' + round(G.vulnerability(s, i, k)) + ' net risk')).join('')}
    <p class="small muted mt8">Net risk includes upstream inputs, buffers, control and the time it would take to switch.</p>
    ${
      i === 0
        ? `<h3 class="mt2">Semiconductor value chain</h3>
    <p class="small muted mt8">Illustrative European capability by stage. Each stage benefits from its linked project.</p>
    ${G.chipChain
      .map(([label, note, val, id]) => {
        const q = s.pipeline.find((q) => q.id === id && q.done);
        const score = G.clamp(val + (q ? 23 * G.funding[q.mode].effect * (q.delay ? 0.75 : 1) : 0));
        return `<div class="tableline"><div class="between"><b>${label}</b>${round(score)}</div><div class="small muted mb8">${note} · ${G.byId[id].name}</div>${bar(score, colour(score))}</div>`;
      })
      .join('')}`
        : ''
    }
    <h3 class="mt2">Funded projects</h3>${
      s.pipeline
        .filter((q) => G.byId[q.id].s === i)
        .map((q) =>
          pair(
            G.byId[q.id].name,
            q.done ? 'In service' : q.due > 28 ? 'After 2040' : G.period(q.due - 1),
          ),
        )
        .join('') || '<p class="muted small mt">No projects funded yet.</p>'
    }`,
      act('invest:' + i, 'View projects ' + ico('arrow'), 'btn primary'),
    );
  }
  function stressPanel(m) {
    return `<p>Apply the same one-year interruption to the opening economy and your current economy. Figures show lost output at each date’s GDP. A test never advances the game.</p>
   ${m.costs
     .map(({ k, loss, months, affected, support, rows }, i) => {
       const initial = s.initial.costs[i];
       return `<div class="mt2"><div class="between wraprow"><h3>${i === 2 ? 'Wider supply disruption' : name(k) + ' pressure'}</h3>${pill(euro(initial.loss) + ' → ' + euro(loss), loss < initial.loss ? 'good' : 'bad')}</div>
     <p class="small muted mt8">Loss share of GDP · ${num(initial.loss / 188, 2)}% → ${num((loss / s.gdp) * 100, 2)}%</p>
     ${bar(((100 * loss) / s.gdp) * 100, '#bc6536')}<div class="small">
     ${pair('Sectors under severe pressure', initial.affected + ' → ' + affected)}${pair('Weighted switching time', initial.months + ' → ' + months + ' months')}${i < 2 ? pair('Governments willing to resist', initial.support + ' → ' + support) : ''}
     <p class="mt8"><b>Largest losses</b> · ${rows
       .slice(0, 3)
       .map((r) => G.sectors[r.i].name + ' ' + euro(r.loss))
       .join(' · ')}</p></div></div>`;
     })
     .join('')}
   <p class="small muted mt2">Each bar spans 0–1% of GDP. Separate shocks overlap. Adding the three amounts would overstate a combined shock. Figures are scenario comparisons, not forecasts.</p>`;
  }
  function scoreGuide(m) {
    const guide = [
      'GDP performance against a reference economy growing 0.7% per half-year. One percentage point above the reference adds 4.4 points to the initial 62.',
      'The cost of resisting each power relative to GDP, with extra weight on the worse shock and a bonus for willing governments. Agreeing voluntarily carries no direct penalty.',
      'The worst supply exposure in each sector after buffers, upstream inputs and operational control. Research security also helps.',
      'A sector-weighted mix of technical capability (78%) and strategic leverage (22%).',
      'Support across the Union. Defeats, disruptions and unaffordable demands weaken it. Outreach and shared projects help.',
      'Actual spending, ongoing commitments and growth affect fiscal space. Unused funds expire without a spending penalty.',
    ];
    return `<div class="row mb">${ring(m.overall)}<b>Economic security · ${num(m.overall)} / 100</b></div><p>Reach 70 by December 2040 to win your mandate. Each measure is capped at 100. The score uses unrounded values.</p>
   ${G.labels.map((n, i) => `<div class="tableline"><div class="between mb8"><b>${n} · ${G.scoreWeights[i] * 100}%</b><b>${num(m.scores[i])}</b></div>${bar(m.scores[i], colour(m.scores[i]))}<p class="small muted mt8">${guide[i]}</p></div>`).join('')}`;
  }

  function trend() {
    const pts = [s.initial.overall, ...s.log.map((r) => r.overall)];
    const y = (n) => 130 - 1.18 * n;
    return `<svg class="chart" viewBox="0 0 520 159" role="img" aria-label="Economic security over the campaign, from ${num(pts[0])} to ${num(pts.at(-1))}">
   ${[0, 35, 70, 100].map((n) => `<text x="0" y="${y(n) + 4}" font-size="11" fill="#596b81">${n}</text><path d="M30 ${y(n)}H509" stroke="${n === 70 ? '#1a8969' : '#e1e8f0'}" stroke-dasharray="${n === 70 ? '5 4' : '0'}"/>`).join('')}
   <polyline points="${pts.map((v, j) => 30 + j * 17 + ',' + y(v)).join(' ')}" fill="none" stroke="#144ba1" stroke-width="2.5"/>
   <circle cx="${30 + s.t * 17}" cy="${y(pts.at(-1))}" r="4" fill="#144ba1"/>
   ${[2027, 2030, 2033, 2036, 2040].map((n) => `<text x="${30 + (n - 2027) * 34}" y="151" font-size="11" fill="#596b81">${n}</text>`).join('')}
   </svg>`;
  }
  function record(m) {
    return (
      heading(
        'Campaign record',
        'Every confirmed decision, reaction and delivery. Select a turn to read the full report.',
        s.t ? act('csv', ico('save') + ' Export CSV', 'btn') : '',
      ) +
      `<div class="layout"><div class="stack">
      <section class="card inset"><div class="between mb"><h2>Economic security</h2>${pill('Target · 70', 'good')}</div>${trend()}
      <div class="mt">${stats([
        ['Spent', euro(s.spent, 0)],
        ['Disruption losses', euro(s.loss, 0)],
        ['Defeats', s.failed],
      ])}</div></section>
      <div class="list">${
        s.log
          .map((r, i) =>
            act(
              'report:' + i,
              `<span class="between mb8"><span class="slabel">${suffix(i)}</span>${pill(r.passed ? 'Adopted' : 'Blocked', r.passed ? 'good' : 'bad')}</span>
       <span class="between"><span><b>${G.cases[r.event][0]}</b><br><small>${G.cases[r.event][4][r.plan.pick][1]}</small></span><span class="row"><b>${num(r.overall)}</b>${ico('next')}</span></span>`,
              'item',
            ),
          )
          .reverse()
          .join('') ||
        '<p class="promo">Your first decision will appear here when you finish the turn.</p>'
      }</div>
    </div><aside class="stack">${outlook(m)}${costCard(m)}${allies()}</aside></div>`
    );
  }
  function verdict(m) {
    const pass = m.overall >= 70;
    const best = m.scores.map((n, i) => ({ n, i })).sort((a, b) => b.n - a.n);
    return `<div class="layout"><div class="stack"><section class="card">
    <img src="cover.jpg" class="hero" alt=""><div class="pad">
    <div class="kicker mb">December 2040 · ${pass ? 'Mandate achieved' : 'Target missed'}</div>
    <h1>${pass ? 'Europe secured room to act' : 'Europe still faces hard choices'}</h1>
    <p class="lede">Your final score is <b>${num(m.overall)} / 100</b> against a target of 70. Your strongest result was ${G.labels[best[0].i].toLowerCase()}. Your weakest was ${G.labels[best.at(-1).i].toLowerCase()}. ${m.costs[0].loss > m.costs[1].loss ? 'Washington' : 'Beijing'} can impose the higher cost on European output.</p>
     ${trend()}
     ${G.labels.map((n, i) => pair(n, num(s.initial.scores[i]) + ' → ' + num(m.scores[i]))).join('')}
     <div class="row wraprow mt2">${act('new', 'Play again ' + ico('arrow'), 'btn primary')}${act('csv', ico('save') + ' Export decisions', 'btn')}${link('tab:Record', 'Campaign record')}</div>
    </div></section>
    <section class="card pad"><h2 class="mb">Final stress tests</h2>${stressPanel(m)}</section>
   </div><aside class="stack"><div class="card inset"><h2 class="side mb">Fourteen years in office</h2>
     ${pair('Public spending', euro(s.spent))}${pair('Output lost to disruptions', euro(s.loss))}${pair('Projects delivered', s.pipeline.filter((q) => q.done).length + ' / ' + s.pipeline.length)}${pair('Proposals blocked', s.failed)}${pair('GDP vs reference', signed(100 * (s.gdp / s.base - 1), 2) + '%')}${pair('Strategic leverage', num(m.leverage) + '/100')}
     </div>${outlook(m)}${allies()}</aside></div>`;
  }
  function report(i) {
    const r = s.log[i],
      c = G.cases[r.event],
      o = c[4][r.plan.pick];
    const next = i === s.t - 1;
    modal(
      suffix(i) + ' · Turn report',
      `
    <div class="between mb">${pill(r.passed ? 'Adopted' : 'Blocked', r.passed ? 'good' : 'bad')}<b>Score ${num(r.overall)} / 100</b></div>
    <h2 class="mb8">${c[0]}</h2><p><b>${o[1]}</b></p>${r.passed ? effects(o[3]) : ''}<div class="mt8"></div>
    ${r.news.map((n) => '<p class="small">' + n + '</p>').join('')}
    <div class="promo mt mb">${r.reactions.map((n, j) => '<div class="row start ' + (j ? 'mt' : '') + '">' + flag(G.targets[j]) + '<span>' + n + '</span></div>').join('')}</div>
    ${stats([
      ['Outlay', euro(r.spend)],
      ['Lost output', euro(r.loss)],
      ['GDP', '€' + num(r.gdp / 1000, 2) + 'tn'],
    ])}
    <p class="small muted mt">${r.plan.orders.length ? 'Projects started · ' + r.plan.orders.map((id) => G.byId[id].name).join(', ') + '. ' : ''}${euro(r.remaining)} ${i % 2 ? 'expired at year-end.' : 'carried into the second half.'}</p>
    <details><summary>Changes to your score</summary>${G.labels.map((n, j) => pair(n, num(r.scores[j]) + ' (' + signed(r.delta[j], 1) + ')')).join('')}</details>
    ${next && !done() ? '<p class="small muted mt8">Next briefing · ' + G.getCase(s)[0] + '</p>' : ''}`,
      act(
        'close',
        (next ? (done() ? 'See final review' : 'Next briefing') : 'Back') + ' ' + ico('arrow'),
        'btn primary',
      ),
    );
  }
  function review() {
    const error = G.check(s);
    if (error) {
      modal(
        'Before you end the turn',
        '<p>' + error + '</p>',
        act(
          G.option(s) ? 'tab:Investments' : 'tab:Briefing',
          G.option(s) ? 'Review budget' : 'Choose a response',
          'btn primary',
        ),
      );
      return;
    }
    const b = G.budget(s),
      v = G.vote(s),
      o = G.option(s);
    modal(
      'Confirm · ' + suffix(s.t),
      `<div class="kicker mb">${G.getCase(s)[0]}</div><h2 class="mb8">${o[1]}</h2>
     ${pill(voteText(v), v.passes ? 'good' : 'bad')}
     ${v.passes ? effects(o[3]) : '<div class="promo warning mt">This proposal will fail. The existing policy stays in place, cohesion falls and the decision cost is released. Your projects still proceed.<div class="mt8">' + link('tab:Council', 'Negotiate support') + '</div></div>'}
     <hr><div class="between"><b>Investment orders</b>${link('tab:Investments', 'Edit')}</div>
     ${s.plan.orders.map((id) => pair(G.byId[id].name, euro(G.price(id, s.plan.modes[id])))).join('') || '<p class="small muted mt8">No new projects. You may proceed without investing.</p>'}
     ${pair('Decision and industrial support', euro((v.passes ? b.decision : 0) + b.industry))}
     ${pair(s.t % 2 ? 'Unspent funds expiring' : 'Available for July–December', euro(b.remaining + (v.passes ? 0 : b.decision)))}
     <p class="small muted mt">Policy settings continue until changed. This confirms your choices and advances six months.</p>`,
      act('close', 'Keep planning') +
        act('confirm', s.t === 27 ? 'Finish campaign' : 'Confirm turn ' + ico('arrow'), 'btn primary'),
    );
  }
  const references = [
    [
      'European economic security strategy · 2023',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52023JC0020',
      'The four risks behind the game.',
    ],
    [
      'Strengthening EU economic security · 2025',
      'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52025JC0977',
      'Priority dependencies and critical capabilities.',
    ],
    [
      'Strategic foresight report · 2026',
      'https://commission.europa.eu/strategy-and-policy/strategic-foresight/2026-strategic-foresight-report_en',
      'The role of European strengths and bargaining leverage.',
    ],
    [
      'Eurostat · Key figures on Europe 2026',
      'https://ec.europa.eu/eurostat/documents/15216629/23964567/KS-01-26-035-EN-N.pdf/f922271a-da8c-3d8e-30a0-daa5843b6a75#page=38',
      '2025 GDP of €18.8tn and rounded national shares, normalised to 100% as a fixed geographic baseline.',
    ],
    [
      'Council voting rules',
      'https://www.consilium.europa.eu/en/council-eu/how-does-the-council-vote/qualified-majority/',
      'Double majority and the four-state blocking rule.',
    ],
    [
      'Council document 14916/26',
      'https://data.consilium.europa.eu/doc/document/ST-14916-2026-INIT/en/pdf',
      'Population table for 2027, held constant in the simulation.',
    ],
    [
      'Council statement on the MATCH Act · 21 December 2026',
      'https://www.consilium.europa.eu/en/press/press-releases/2026/12/21/statement-by-president-costa-on-the-adoption-by-the-us-congress-of-the-match-act/',
      'Inspiration for the fictional opening negotiation.',
    ],
    [
      'Dutch semiconductor controls',
      'https://www.government.nl/latest/news/2024/09/06/the-netherlands-expands-export-control-measure-advanced-semiconductor-manufacturing-equipment',
      'National authority over equipment licences.',
    ],
    [
      'ASML annual report 2025',
      'https://ourbrand.asml.com/m/6ea363f69344ebd4/original/asml-2025-annual-report-based-on-ifrs.pdf#page=66',
      'China accounted for 29.1% of 2025 net sales.',
    ],
    [
      'Commission · ESMC Dresden',
      'https://digital-strategy.ec.europa.eu/en/news/commission-approves-eu5-billion-german-state-aid-measure-support-esmc-setting-new-semiconductor',
      '€5bn German state aid benchmark for an industrial chip plant.',
    ],
    [
      'Intel · Fab 34 in Ireland',
      'https://www.intel.com/content/www/us/en/newsroom/news/new-fab-ireland-high-volume-production-intel-4-technology.html',
      'Advanced production on European soil.',
    ],
    [
      'Council · Research security',
      'https://www.consilium.europa.eu/en/press/press-releases/2024/05/23/council-adopts-a-recommendation-to-enhance-research-security/',
      'Balancing research cooperation and safeguards.',
    ],
    [
      'European Parliament · Cloud and AI',
      'https://research.europarl.europa.eu/EPRS_BRI%282026%29797046?locale=EN',
      'The three largest US providers held about 70% of EU cloud infrastructure and platform services in 2024.',
    ],
    [
      'Commission · Permanent magnets',
      'https://single-market-economy.ec.europa.eu/sectors/raw-materials/areas-specific-interest/rare-earth-elements-permanent-magnets-and-motors_en',
      'Shows how dependence on Chinese magnets links motors, cars and wind turbines.',
    ],
  ];
  function guide() {
    modal(
      'How to play',
      `<h2 class="mb8">Keep Europe free to choose</h2><p>Lead the Commission from 2027 to 2040. Reach a score of 70 while managing the costs of saying no to Washington and Beijing. Each turn covers six months. There is no timer.</p>
    <div class="promo mb"><b>Try the first turn</b><br>Choose a response on ASML. If the Netherlands objects, call its government in Council. Fund a magnet reserve or a cloud exit drill, then select <b>End turn</b> to review the package.</div>
    <details open><summary>What happens each turn?</summary>
      <p><b>1. Read the briefing.</b> Choose one response. The effects shown are immediate tendencies. Growth, external reactions and shocks also change your score.</p>
      <p><b>2. Set policy.</b> Review exports, research and investment independently for each partner. The starting rules remain if you make no changes.</p>
      <p><b>3. Negotiate.</b> Agree national contributions in January. Make up to two calls per turn. A refusal blocks that response but leaves the rest of your investment plan intact.</p>
      <p><b>4. Invest.</b> Fund up to three starts. The initial 0.1% request gives €18.8bn for both half-years. Money left in December expires. All project costs are paid upfront.</p>
      <p><b>5. Confirm.</b> Read the outcome and inspect your sectors. The next crisis depends on your vulnerabilities, relationships and the campaign seed.</p>
    </details>
    <details><summary>Which decisions are European?</summary><p>Commission decisions need no vote here. Common proposals use a simplified qualified majority of 15 governments and 65% of the population, or at least 24 supporters. National cases need one named government. The simulation compresses treaty procedures, parliamentary review, company decisions and national law. No setting authorises activity prohibited by law.</p></details>
    <details><summary>Understanding a choice</summary><p>Exposure measures dependence. Lower is safer. Technology, leverage, local supply and operating control describe the affected sector. The prosperity indicator on a choice represents a push to growth of 0.16 percentage points per point before other effects. A buffer cushions supply shocks. Strong research safeguards limit loss of sensitive know-how. High restrictions can cost market share and slow innovation.</p></details>
    <details><summary>How other powers respond</summary><p>High trust brings preferred contracts that can also increase dependence. Lower trust increases the likelihood of delays or restrictions. Both sides invest in alternatives even in calm years. Stress tests compare identical shocks across different European strategies.</p></details>
    <details><summary>For classrooms and repeat play</summary><p>Use the same seed to start from the same world. The opening case is fixed, then the simulation draws from 49 other cases without replacement. Strategies can change which cases appear. Use the game menu to export a save or use Record to download the discussion log.</p></details>
    <div class="between mt2 wraprow">${link('score', 'Scoring')}${link('sources', 'Evidence & assumptions')}</div>`,
      '',
      true,
    );
  }
  function modal(title, body, buttons = '', wide = false) {
    dialog.className = wide ? 'wide' : '';
    dialog.innerHTML = `<div class="dialoghead between"><h2 id="dialogTitle">${title}</h2>${act('close', ico('close'), 'iconbtn', 'aria-label="Close"')}</div>
    <div class="pad">${body}</div>${buttons ? '<div class="dialogfoot row end">' + buttons + '</div>' : ''}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function menu() {
    modal(
      'Game menu',
      `<p>Campaign ${s.seed} · ${G.period(s.t)}</p>
     <p class="small muted">${autosaved ? 'Saved in this browser. Export a file to continue on another device.' : 'Use Export save to keep an independent copy of your decisions.'}</p>
     <div class="list">${act('guide', ico('book') + ' How to play')}${act('sources', ico('info') + ' Evidence & assumptions')}
     ${act('save', ico('save') + ' Export save')}${act('load', ico('load') + ' Load campaign')}${act('new', ico('history') + ' New campaign')}</div>
     <div class="mt2"><a href="../index.html">All games ↗</a></div>`,
    );
  }
  function newGame() {
    modal(
      'New campaign',
      `<p>This replaces your current campaign in this browser. ${act('save', 'Export it first', 'link')} to keep a copy.</p>
    <label for="seed" class="slabel mb8">Campaign seed · reuse ${s.seed} to replay</label><input type="number" id="seed" min="0" max="4294967295" step="1" required value="${freshSeed()}">`,
      act('close', 'Cancel') + act('restart', 'Start in 2027', 'btn primary'),
    );
  }
  function download(data, type, file) {
    const a = document.createElement('a'),
      url = URL.createObjectURL(new Blob([data], { type }));
    a.href = url;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  function csv() {
    const rows = [
      [
        'Half-year',
        'Seed',
        'Case',
        'Response',
        'Adopted',
        'Calls',
        'Projects',
        'Pool EUR bn',
        'Spent EUR bn',
        'Disruption EUR bn',
        'GDP EUR bn',
        ...G.labels,
        'Overall',
        'US relations',
        'China relations',
        'News',
        'Responses',
        'Policy',
        'GDP requests in member order',
      ],
    ];
    s.log.forEach((r, i) => {
      const c = G.cases[r.event];
      rows.push([
        G.period(i),
        s.seed,
        c[0],
        c[4][r.plan.pick][1],
        r.passed,
        r.plan.calls.map((j) => G.members[j].name).join(', '),
        r.plan.orders
          .map((id) => G.byId[id].name + ' (' + G.funding[r.plan.modes[id]].name + ')')
          .join(', '),
        r.pool,
        r.spend,
        r.loss,
        r.gdp,
        ...r.scores,
        r.overall,
        r.balances.us,
        r.balances.cn,
        r.news.join(' '),
        r.reactions.join(' '),
        JSON.stringify(r.plan.policy),
        r.plan.rates.map((v, j) => G.members[j].code + ' ' + v + '%').join(', '),
      ]);
    });
    download(
      '\uFEFF' +
        rows
          .map((row) =>
            row
              .map(
                (v) =>
                  '"' +
                  (typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(3) : String(v)).replaceAll(
                    '"',
                    '""',
                  ) +
                  '"',
              )
              .join(','),
          )
          .join('\r\n'),
      'text/csv;charset=utf-8',
      'Strategic-Autonomy-' + s.seed + '.csv',
    );
  }

  function notice(message) {
    clearTimeout(toastTimer);
    $('toast').textContent = message;
    toastTimer = setTimeout(() => ($('toast').textContent = ''), 3400);
  }
  function render(reset = false) {
    const m = G.metrics(s),
      focus = document.activeElement;
    const key = focus?.dataset?.change || focus?.dataset?.act;
    const before = focus?.getBoundingClientRect().top;
    const pages = {
      Briefing: done() ? verdict : brief,
      Policy: policy,
      Council: council,
      Investments: investments,
      Sectors: sectorsPage,
      Record: record,
    };
    $('app').innerHTML =
      masthead() +
      '<main class="wrap" id="content" tabindex="-1">' +
      pages[tab](m) +
      '</main>' +
      `<footer class="wrap between"><span>Strategy simulation · 2027–2040 · ${autosaved ? 'Autosaved' : 'Local play'} · Seed ${s.seed}</span>${act('sources', 'Evidence & assumptions', 'link')}</footer>`;
    if (reset) window.scrollTo(0, 0);
    else if (key) {
      const el = document.querySelector(
        '#app [data-' + (focus.dataset.change ? 'change' : 'act') + '="' + key + '"]',
      );
      if (el && !el.disabled) {
        el.focus({ preventScroll: true });
        if (before > 0 && before < innerHeight)
          window.scrollBy(0, el.getBoundingClientRect().top - before);
      }
    }
  }
  function sync(reset = false) {
    if (!savedError) {
      try {
        localStorage.setItem(storage, G.save(s));
        autosaved = true;
      } catch {
        autosaved = false;
        notice('Browser storage unavailable. Use Export save in the menu.');
      }
    }
    render(reset);
  }
  function go(area) {
    if (dialog.open) dialog.close();
    tab = area;
    if (tab === 'Council') only = 'all';
    if (tab === 'Investments') {
      page = 0;
      view = done() ? 'funded' : 'available';
      filter = -1;
    }
    render(true);
  }
  function begin(state) {
    s = state;
    tab = 'Briefing';
    party = 'cn';
    mode = 1;
    filter = -1;
    view = 'available';
    only = 'all';
    savedError = false;
    if (dialog.open) dialog.close();
    sync(true);
  }
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const [key, v, m] = el.dataset.act.split(':'),
      n = Number(v);
    switch (key) {
      case 'close':
        dialog.close();
        break;
      case 'tab':
        go(v);
        break;
      case 'guide':
        guide();
        break;
      case 'menu':
        menu();
        break;
      case 'sources':
        modal(
          'Evidence & assumptions',
          `<p class="promo">All future cases, votes, national preferences, prices, effects and risk scores are fictional. This educational model uses historical reference points and simplified institutions. It does not predict GDP or determine legal obligations.</p><p>External references require internet access. The game itself runs offline.</p>${references.map(([title, url, note]) => '<div class="tableline"><a href="' + url + '" target="_blank" rel="noopener noreferrer">' + title + ' ↗</a><div class="muted small">' + note + '</div></div>').join('')}`,
          '',
          true,
        );
        break;
      case 'score':
        modal(
          'Scoring your mandate',
          scoreGuide(G.metrics(s)),
          act('stress', 'Run stress tests', 'btn primary'),
        );
        break;
      case 'stress':
        modal(
          'Stress tests',
          stressPanel(G.metrics(s)),
          act('tab:Sectors', 'Inspect sectors', 'btn primary'),
          true,
        );
        break;
      case 'pick':
        s.plan.pick = n;
        sync();
        if (!G.vote(s).passes) notice('Support missing. Open Council to negotiate.');
        else if (G.budget(s).remaining < 0) notice('This response puts the plan over budget.');
        else notice('Response selected. Review your plan with End turn.');
        break;
      case 'review':
        review();
        break;
      case 'confirm':
        if (G.check(s)) return;
        dialog.close();
        s = G.resolve(s);
        tab = 'Briefing';
        sync(true);
        report(s.t - 1);
        break;
      case 'report':
        report(n);
        break;
      case 'only':
        only = v;
        render();
        break;
      case 'call': {
        const a = s.plan.calls;
        if (a.includes(n)) a.splice(a.indexOf(n), 1);
        else if (a.length < 2) a.push(n);
        sync();
        if (G.option(s))
          notice(voteText(G.vote(s)) + ' · ' + (G.vote(s).passes ? 'Ready' : 'Support missing'));
        break;
      }
      case 'party':
        party = v;
        render();
        break;
      case 'baseline':
        s.plan.policy[party] = G.defaultPolicy()[party];
        sync();
        notice('Starting policy restored for ' + name(party) + '.');
        break;
      case 'plan':
        $('plan').scrollIntoView({ block: 'center' });
        break;
      case 'page':
        page = n;
        render();
        document.querySelector('.catalogue').scrollIntoView();
        break;
      case 'view':
        view = v;
        page = 0;
        render();
        break;
      case 'mode':
        mode = n;
        render();
        break;
      case 'sector':
        sectorDialog(n);
        break;
      case 'invest':
        go('Investments');
        filter = n;
        render(true);
        break;
      case 'project':
        projectDialog(v);
        break;
      case 'order': {
        if (dialog.open) dialog.close();
        const a = s.plan.orders;
        if (a.includes(v)) {
          a.splice(a.indexOf(v), 1);
          delete s.plan.modes[v];
        } else {
          if (G.barrier(s, v, +m)) return notice(G.barrier(s, v, +m));
          a.push(v);
          s.plan.modes[v] = +m;
        }
        sync();
        notice(a.length + ' of 3 starts · ' + euro(G.budget(s).remaining) + ' available');
        break;
      }
      case 'new':
        newGame();
        break;
      case 'restart':
        if ($('seed').reportValidity()) begin(G.start($('seed').valueAsNumber));
        break;
      case 'save':
        download(G.save(s), 'application/json', 'Strategic-Autonomy-' + s.seed + '-' + s.t + '.json');
        break;
      case 'csv':
        csv();
        break;
      case 'load':
        $('restore').click();
        break;
    }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el.dataset.change) return;
    const [k, idx, j] = el.dataset.change.split(':'),
      value = Number(el.value);
    if (k === 'rate' && s.t % 2 === 0 && G.rates.includes(value)) {
      if (idx === 'all') s.plan.rates.fill(value);
      else s.plan.rates[+idx] = value;
      notice('Annual pool ' + euro(G.budget(s).pool));
    }
    if (k === 'rule')
      s.plan.policy[party][idx][+j] = el.type === 'checkbox' ? Number(el.checked) : value;
    if (k === 'filter') {
      filter = value;
      page = 0;
    }
    if (k === 'filter') {
      render();
      document.querySelector('.catalogue').scrollIntoView();
      return;
    }
    sync();
  });
  $('restore').addEventListener('change', async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    ev.target.value = '';
    try {
      if (f.size > 100000) throw Error('File too large');
      const candidate = G.restore(await f.text());
      modal(
        'Load campaign?',
        `<p>Replace your current campaign with seed ${candidate.seed}, ${G.period(candidate.t)}? ${act('save', 'Export your current save first', 'link')} to keep a copy.</p>`,
        act('close', 'Cancel') + act('acceptLoad', 'Load campaign', 'btn primary'),
      );
      dialog.querySelector('[data-act=acceptLoad]').onclick = () => begin(candidate);
    } catch {
      modal(
        'Unable to load',
        '<p>Please choose a valid Strategic Autonomy JSON save. Your current campaign is unchanged.</p>',
      );
    }
  });
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  });
  render();
  if (savedError)
    modal(
      'Local save unavailable',
      '<p>The browser could not restore the previous save. A new session has opened without overwriting it. You can export a save from the game menu or start a new campaign to reset local storage.</p>',
    );
})();
