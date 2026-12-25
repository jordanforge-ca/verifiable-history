{
/* The home page: the globe, and the seven short stories that open from it. */
const PLACE = {van: [-123.1, 49.3], ott: [-75.7, 45.4], que: [-71.2, 46.8], chi: [-87.8, 42.1], was: [-77, 38.9], mex: [-99.1, 19.4], cr: [-84.1, 9.9], scl: [-70.6, -33.4], bue: [-58.4, -34.6], lon: [-.1, 51.5], bru: [4.35, 50.85], zur: [8.5, 47.4], gva: [6.1, 46.2], rom: [12.5, 41.9], tun: [10.2, 36.8], jer: [35.2, 31.8], nbo: [36.8, -1.3], del: [77.2, 28.6], mnl: [121, 14.6], tai: [121.5, 25], sel: [127, 37.5], tyo: [139.7, 35.7], cbr: [149.1, -35.3], wlg: [174.8, -41.3]};
const ACCEPTS = {was: 'ott bru tyo sel zur tai lon', ott: 'cr bru tyo mex sel zur tai lon', bru: 'scl zur lon bue cbr cr del jer tyo tun sel wlg', tyo: 'cbr lon wlg zur bue tai'};
const WEB = Object.entries(ACCEPTS).flatMap(([a, b]) => b.split(' ').map(c => [a, c]));

// Each line: label, from, to, the check, then in plain words: what was checked, what it found, what was wrong, why it matters
const PEOPLE = {
 Sam: {home: 'van', city: 'Vancouver', lens: 34, goal: 'Sam wants to rent out the basement suite', page: 'sam',
  ask: "I'm buying a heat pump for the suite. Is this efficiency certificate real?",
  ok: "Yes. The lab near Chicago issued it, and Canada's standards council accredits that lab.",
  bad: "I wouldn't buy this one yet. It names a real lab, but that lab has never heard of it.",
  lines: [['Efficiency certificate', 'van', 'chi', {copy: 'sam', what: 'certificate'}, "Sam's copy, against the lab's own record.", "The words match, and the lab hasn't replaced it.", "The lab doesn't list this certificate. Someone borrowed its name.", "Sam is about to spend thousands on the strength of a PDF that anyone could have typed."],
   ['Accreditation', 'chi', 'ott', {org: 'testing-lab', by: 'standards-council'}, 'Whether anyone Sam already trusts stands behind the lab.', "Canada's standards council says this lab is qualified to test heat pumps.", '', "Sam has never heard of the lab. The council is a name Sam's helper already relies on."]],
  dots: {chi: ['Testing lab', 'testing-lab'], ott: ['Standards council', 'standards-council']}, next: [['Amina', 'Amina relies on the same lab'], ['Lena', "Lena relies on Sam's rental licence"]]},
 Maya: {home: 'van', city: 'Vancouver', lens: 48, goal: 'Maya wants to serve better coffee at the café', page: 'maya',
  ask: "I'd like to sell this coffee as organic. Can I rely on the certificate?",
  ok: "Yes. Costa Rica recognizes the certifier, and Canada accepts Costa Rica's organic rules.",
  bad: 'Not for this harvest. It was genuine in March, and the certifier withdrew it in October. Ask the co-op what changed.',
  lines: [['Organic certificate', 'van', 'cr', {copy: 'maya', what: 'certificate', via: 'plant-health'}, "Maya's copy, against the certifier's own record.", 'The certificate is genuine and still in force.', 'It was genuine in March and withdrawn in October. The paper itself looks perfect.', "Maya's customers pay more for organic, and Maya's name is on the menu."],
   ['Recognition', 'cr', 'ott', {org: 'plant-health', by: 'food-agency'}, "Whether Canada accepts the other country's word.", "Canada's food agency accepts Costa Rica's organic oversight.", '', 'Neither government is above the other. They agreed to rely on each other.'],
   ['Import guide', 'van', 'ott', {copy: 'maya-guide', what: 'guide'}, 'That the instructions are the current ones.', "This is the food agency's newest version.", '', 'A helper working from last year\'s rules sounds just as sure of itself.']],
  dots: {cr: ['Plant health service', 'plant-health'], ott: ['Food agency', 'food-agency']}, next: [['Yuki', 'Yuki relies on the same Canadian agency']]},
 Dana: {home: 'van', city: 'Vancouver', goal: 'Dana wants to help Dad stay at home', page: 'dana',
  ask: 'I found a caregiver for Dad who trained in Manila. Is the certificate genuine?',
  ok: "Yes. The Philippines' skills authority signed it, and it's still valid. Whether this is the right person for Dad is up to the two of you.",
  bad: "It's genuine, but it ran out in June. Ask whether it has been renewed.",
  lines: [['Caregiver certificate', 'van', 'mnl', {copy: 'dana', what: 'caregiver certificate'}, "The authority's signature, and the dates.", "The skills authority signed it, and it's valid today.", 'The authority did sign it, but it ran out in June.', 'Fake training certificates are sold online. Dana is letting someone into Dad\'s home.']],
  dots: {mnl: ['Skills authority', 'skills-authority']}, next: [['Giulia', 'Giulia relies on the same authority']]},
 Lena: {home: 'zur', city: 'Zürich', goal: 'Lena is moving to Vancouver',
  ask: "I can't visit before I move. Is this suite really licensed?",
  ok: "Yes. It's Sam's suite. The City lists the licence, and the Province recognizes the City.",
  bad: "Hold off on the deposit. The address on this copy was changed. The City's record shows a different one.",
  lines: [['Rental licence', 'zur', 'van', {copy: 'lena', what: 'licence', via: 'province'}, "Lena's copy, against the City's own record.", 'The licence is genuine and covers this address.', "The City has this licence on record, but for another address.", 'Lena would be sending a deposit to a stranger in another country.']],
  dots: {van: ['City', 'city']}, next: [['Sam', 'Sam earned that licence']]},
 Giulia: {home: 'rom', city: 'Rome', goal: 'Giulia is finding care for Nonna',
  ask: 'Did this caregiver really train in Manila?', ok: "Yes. The Philippines' skills authority signed this certificate, and it's still valid.",
  bad: "I can't confirm it. It names the skills authority, but the authority didn't sign it. Ask to see the original.",
  lines: [['Caregiver certificate', 'rom', 'mnl', {copy: 'giulia', what: 'caregiver certificate'}, "The authority's signature, and the dates.", "The skills authority signed it, and it's valid today.", "Someone else signed it and used the authority's name.", 'Giulia and Dana will never meet. Both can rely on the same authority.']],
  dots: {mnl: ['Skills authority', 'skills-authority']}, next: [['Dana', 'Dana relies on the same authority']]},
 Amina: {home: 'nbo', city: 'Nairobi', goal: 'Amina is buying a vaccine fridge for a clinic',
  ask: 'Was this model really tested?', ok: 'Yes. The lab near Chicago tested it, and the world health body accredits that lab.',
  bad: "Not this model. The lab tested a smaller fridge, and someone changed the number on this copy.",
  lines: [['Test certificate', 'nbo', 'chi', {copy: 'amina', what: 'certificate'}, "Amina's copy, against the lab's own record.", 'The lab tested this exact model.', 'The words were changed after the lab signed it.', 'If the fridge fails, a village loses its vaccines.'],
   ['Accreditation', 'chi', 'gva', {org: 'testing-lab', by: 'health-organization'}, 'Whether anyone Amina already trusts stands behind the lab.', 'The health organization says this lab is qualified to test vaccine fridges.', '', "It's the lab Sam relies on, reached from a different starting point."],
   ['Storage guide', 'nbo', 'gva', {copy: 'amina-guide', what: 'guide'}, 'That the instructions are the current ones.', "This is the health organization's newest version.", '', 'The clinic follows it every day.']],
  dots: {chi: ['Testing lab', 'testing-lab'], gva: ['Health organization', 'health-organization']}, next: [['Sam', 'Sam relies on the same lab']]},
 Yuki: {home: 'tyo', city: 'Tokyo', goal: 'Yuki wants to stock maple syrup',
  ask: 'Can our shop sell this as organic in Japan?', ok: "Yes. Canada's food agency recognizes the certifier, and Japan accepts Canada's organic rules.",
  bad: "Not with this copy. A newer version of the certificate no longer covers the syrup.",
  lines: [['Organic certificate', 'tyo', 'que', {copy: 'yuki', what: 'certificate', via: 'food-agency'}, "Yuki's copy, against the certifier's own record.", 'The certificate is genuine and covers the syrup.', 'A newer version has replaced it, and the syrup is no longer on it.', 'The seller may not know, or may not have said.'],
   ['Recognition', 'que', 'ott', {org: 'maple-certifier', by: 'food-agency'}, 'Whether anyone stands behind the certifier.', "Canada's food agency recognizes this certifier.", '', 'Yuki has never heard of the certifier, and doesn\'t need to have.'],
   ['Organic agreement', 'ott', 'tyo', {org: 'food-agency', by: 'agriculture-ministry'}, "Whether Japan accepts Canada's word.", "Japan's agriculture ministry accepts Canada's organic oversight.", '', "The chain ends at home, with an authority Yuki already knows."]],
  dots: {que: ['Maple certifier', 'maple-certifier'], ott: ['Food agency', 'food-agency']}, next: [['Maya', 'Maya relies on the same Canadian agency']]}};
// who this is, and why someone would rely on it
const ORG = {
 'testing-lab': ['A lab near Chicago that tests products and certifies the results.', "Two bodies vouch for it: Canada's standards council for heat pumps, and the world health body for vaccine fridges."],
 'standards-council': ['The body in Ottawa that decides which labs are qualified.', 'It is a starting point. Nobody has to vouch for it, because the helper has chosen to rely on it.'],
 'plant-health': ["Costa Rica's service for the safety of plants and crops.", "Canada's food agency accepts its oversight of organic certifiers."],
 'food-agency': ["Canada's agency for food safety and labelling.", "It sets Canada's organic rules at home. Abroad, Japan's agriculture ministry accepts its word."],
 'skills-authority': ['The authority in the Philippines that tests and certifies trades and caregivers.', 'It is a starting point, set up by the law of its own country.'],
 'health-organization': ['The world health body in Geneva.', 'It is a starting point for clinics everywhere.'],
 'maple-certifier': ['A business in Quebec that inspects organic producers.', "Canada's food agency recognizes it."],
 city: ['The city that licenses the suite.', 'The Province recognizes it as one of its municipalities.']};
const START = [[-33, -63], 72];
const NAVY = '#112f49', AMBER = '#b86e00', GREEN = '#137263', RED = '#b3261e', LIME = '#a7e439';

let who = null, wrong = false, open = null, tech = false, agreements = false, land, turn = START[0], lens = START[1], turned = false, size = [0, 0], frame = 0;
const middle = p => {
  const rad = Math.PI / 180, v = [0, 0, 0];
  for (const k of [p.home, ...Object.keys(p.dots)]) {const [x, y] = PLACE[k].map(d => d * rad); v[0] += Math.cos(y) * Math.cos(x); v[1] += Math.cos(y) * Math.sin(x); v[2] += Math.sin(y)}
  return [-Math.atan2(v[1], v[0]) / rad, -Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad];
};
const projection = () => {const [w, h] = size, R = Math.min(w, h) / 2 - 8; return d3.geoOrthographic().rotate(turn).translate([w / 2, h / 2]).scale(R / Math.sin(lens * Math.PI / 180)).clipAngle(Math.min(lens, 89.9))};
const near = at => d3.geoDistance(at, [-turn[0], -turn[1]]) < lens * Math.PI / 180 - .02, seen = k => near(PLACE[k]);
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
let ties = '';
const draw = () => {
  if (!land || !size[0]) return;
  const p = projection(), path = d3.geoPath(p), at = k => p(PLACE[k]), P = PEOPLE[who], [w, h] = size, R = Math.min(w, h) / 2 - 8;
  const line = (a, b) => path({type: 'LineString', coordinates: [PLACE[a], PLACE[b]]}) || '';
  let s = `<defs><marker id="arr" viewBox="0 0 10 10" refX="12" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${GREEN}"/></marker></defs>`
    + dot(w / 2, h / 2, R, '#fff') + `<path d="${path(d3.geoGraticule10())}" fill="none" stroke="#dfe9ec"/><path d="${path(land)}" fill="#c9e2c4"/>`
    + `<g fill="none" stroke="${NAVY}" stroke-width="1.2" opacity="${P ? .22 : agreements ? .8 : .32}">${WEB.map(e => `<path d="${line(...e)}"/>`).join('')}</g>`
    + [...new Set(WEB.flat())].filter(seen).map(k => dot(...at(k), 3.5, NAVY, 'opacity=".5"')).join('');
  for (const q of P ? [P] : Object.values(PEOPLE)) q.lines.forEach(([, a, b], i) => {
    const cut = P && wrong && !i;
    if (P && open?.line === i) s += `<path fill="none" stroke="${LIME}" stroke-width="13" stroke-linecap="round" d="${line(a, b)}"/>`;
    s += `<path fill="none" stroke="${cut ? RED : GREEN}" stroke-width="${P ? 4 : 2.4}"${cut ? ' stroke-dasharray="8 8"' : P ? ' marker-end="url(#arr)"' : ''} d="${line(a, b)}"/>`;
  });
  for (const k of P ? Object.keys(P.dots) : ['chi', 'ott', 'gva', 'que']) if (seen(k)) s += (P && open?.dot === k ? dot(...at(k), 17, LIME) : '') + dot(...at(k), P ? 9 : 5, NAVY, 'stroke="#fff" stroke-width="2.5"');
  for (const k of P ? [P.home] : ['van', 'zur', 'rom', 'nbo', 'tyo']) if (seen(k)) s += dot(...at(k), 8, AMBER, 'stroke="#fff" stroke-width="2.5"');
  s += ties;
  if (!P) s += '<g id="hits">' + WEB.map(e => `<path fill="none" stroke="transparent" stroke-width="12" data-act="agreements" d="${line(...e)}"/>`).join('')
    // where several people share a dot, the first one gets it
    + Object.entries(PEOPLE).flatMap(([n, q]) => q.lines.map(([, a, b], i) => `<path class="thick" fill="none" stroke="transparent" stroke-width="16" data-who="${n}" data-line="${i}" d="${line(a, b)}"/>`)).join('')
    + Object.entries(PEOPLE).flatMap(([n, q]) => Object.keys(q.dots).filter(seen).map(k => dot(...at(k), 14, 'transparent', `data-who="${n}" data-dot="${k}"`))).reverse().join('')
    + Object.entries(PEOPLE).filter(([, q]) => seen(q.home)).map(([n, q]) => dot(...at(q.home), 16, 'transparent', `data-who="${n}"`)).reverse().join('') + '</g>';
  if (P) s += '<g id="hits">' + P.lines.map(([, a, b], i) => `<path class="thick" fill="none" stroke="transparent" stroke-width="26" data-line="${i}" d="${line(a, b)}"/>`).join('') + Object.keys(P.dots).filter(seen).map(k => dot(...at(k), 22, 'transparent', `data-dot="${k}"`)).join('') + '</g>';
  $('map').setAttribute('viewBox', `0 0 ${w} ${h}`); $('map').innerHTML = $('mapname').outerHTML + s;
};

/* The words on the globe are the controls. Each one is pushed clear of the others and tied to its dot or line. */
const label = () => {
  ties = ''; if (!land || !size[0]) return;
  const P = PEOPLE[who], p = projection(), items = [], [w, h] = size;
  // a point on a line that is on the near side of the globe
  const spot = (a, b, along) => {const f = d3.geoInterpolate(PLACE[a], PLACE[b]), t = along.find(t => near(f(t))); return t === undefined ? null : p(f(t))};
  const add = (html, xy, dx, dy, tie = NAVY) => items.push({html, ax: xy[0], ay: xy[1], x: xy[0] + dx, y: xy[1] + dy, tie});
  if (!P) {
    const way = {Sam: [-10, -62], Maya: [-58, -8], Dana: [-30, 48], Lena: [-46, -30], Giulia: [44, 34], Amina: [10, 32], Yuki: [14, 34]};
    // once the globe has been turned, name the thin line with the most room around it
    const homes = ['van', 'zur', 'rom', 'nbo', 'tyo'].filter(seen).map(k => p(PLACE[k])), room = xy => Math.min(...homes.map(q => Math.hypot(q[0] - xy[0], q[1] - xy[1])));
    const thinAt = turned ? d3.greatest(WEB.map(e => spot(...e, [.5, .3, .7])).filter(Boolean), room) : spot('bru', 'scl', [.3]);
    if (thinAt) add(`<button type="button" data-act="agreements" aria-pressed="${agreements}">The thin lines</button>`, thinAt, ...(turned ? [0, 24] : [-70, 20]));
    for (const [n, q] of Object.entries(PEOPLE)) if (seen(q.home)) add(`<button type="button" class="who" data-who="${n}">${n}</button>`, p(PLACE[q.home]), ...way[n], AMBER);
  } else {
    P.lines.forEach(([t, a, b], i) => {const mid = spot(a, b, [.5, .4, .6, .3, .7, .2, .8]); if (mid) add(`<button type="button" class="paper" data-line="${i}" aria-pressed="${open?.line === i}">${t}</button>`, mid, 0, i === 1 ? -46 : i ? -34 : 34, GREEN)});
    for (const [k, [t]] of Object.entries(P.dots)) if (seen(k)) {const q = p(PLACE[k]), low = q[1] > h * .5 || k === 'chi'; add(`<button type="button" data-dot="${k}" aria-pressed="${open?.dot === k}">${t}</button>`, q, q[0] > w * .6 ? 40 : 0, low ? 44 : -44)}
    if (seen(P.home)) add(`<span>${who}</span>`, p(PLACE[P.home]), 0, -30, AMBER);
  }
  const box = $('tags'); box.innerHTML = items.map(i => i.html).join('');
  items.forEach((i, n) => {i.el = box.children[n]; i.w = i.el.offsetWidth + 8; i.h = i.el.offsetHeight + 8});
  const marks = P ? [P.home, ...Object.keys(P.dots)].filter(seen).map(k => p(PLACE[k])) : ['van', 'zur', 'rom', 'nbo', 'tyo'].filter(seen).map(k => p(PLACE[k]));
  for (let t = 0; t < 240; t++) {
    for (const a of items) for (const b of items) if (a !== b) {
      const ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
      if (ox > 0 && oy > 0) {if (ox < oy) {const m = ox / 4 * (a.x < b.x ? -1 : 1); a.x += m; b.x -= m} else {const m = oy / 4 * (a.y < b.y ? -1 : 1); a.y += m; b.y -= m}}
    }
    // keep off the dots, so they stay in sight
    for (const a of items) for (const [x, y] of marks) {const ox = a.w / 2 + 11 - Math.abs(a.x - x), oy = a.h / 2 + 11 - Math.abs(a.y - y); if (ox > 0 && oy > 0) {if (ox < oy) a.x += ox / 3 * (a.x < x ? -1 : 1); else a.y += oy / 3 * (a.y < y ? -1 : 1)}}
    for (const a of items) {a.x = Math.max(a.w / 2, Math.min(w - a.w / 2, a.x)); a.y = Math.max(a.h / 2, Math.min(h - a.h / 2, a.y))}
  }
  for (const i of items) {i.el.style.left = `${i.x - i.el.offsetWidth / 2}px`; i.el.style.top = `${i.y - i.el.offsetHeight / 2}px`; ties += `<path d="M${i.ax} ${i.ay}L${i.x} ${i.y}" stroke="${i.tie}" stroke-width="2"/>`}
  box.classList.remove('moving'); draw();
};
const ease = (to, z, off) => {
  cancelAnimationFrame(frame); ties = ''; $('tags').classList.add('moving'); turned = off; $('turn').lastElementChild.hidden = !off;
  const from = turn, z0 = lens, across = ((to[0] - from[0]) % 360 + 540) % 360 - 180, t0 = performance.now();
  const step = t => {
    const k = calm.matches ? 1 : Math.max(0, Math.min(1, (t - t0) / 900)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    turn = [from[0] + across * e, from[1] + (to[1] - from[1]) * e]; lens = z0 + (z - z0) * e;
    if (k < 1) {draw(); frame = requestAnimationFrame(step)} else label();
  };
  step(t0);
};
const go = () => {const P = PEOPLE[who]; ease(...(P ? [middle(P), P.lens || 82] : START), false)};

/* Drag the globe, or use the buttons under it. On a touch screen, up and down still scrolls the page. */
let dragged = false;
$('world').onpointerdown = e => {
  dragged = false; if (e.button || e.target.closest('#tags button')) return;
  const x = e.clientX, y = e.clientY, from = turn, rate = 57.3 * Math.sin(lens * Math.PI / 180) / (Math.min(...size) / 2 - 8), quit = new AbortController(), on = {signal: quit.signal};
  const stop = () => {quit.abort(); $('world').classList.remove('dragging'); if (dragged) {cancelAnimationFrame(frame); label()}};
  addEventListener('pointermove', m => {
    const dx = m.clientX - x, dy = e.pointerType === 'touch' ? 0 : m.clientY - y;
    if (!dragged) {if (Math.hypot(dx, dy) < 6) return; dragged = turned = true; $('turn').lastElementChild.hidden = false; $('tags').classList.add('moving'); $('world').classList.add('dragging'); ties = ''}
    cancelAnimationFrame(frame); turn = [from[0] + dx * rate, Math.max(-80, Math.min(80, from[1] - dy * rate))]; frame = requestAnimationFrame(draw);
  }, on);
  addEventListener('pointerup', stop, on); addEventListener('pointercancel', stop, on);
};
$('map').onmousedown = e => e.preventDefault();
$('turn').onclick = e => {
  const by = e.target.closest('button')?.dataset.turn; if (by === undefined) return;
  if (+by) ease([turn[0] - by * Math.min(50, lens), turn[1]], lens, true); else {$('turn').firstElementChild.focus(); go()}
};

/* ---------- beside the globe ---------- */
const HOOK = $('side').innerHTML;
const button = (act, t, more = '') => `<button type="button" class="vh-button" data-act="${act}" ${more}>${t}</button>`;
const story = P => `${button('home', 'Back to everyone')}
  <h2 tabindex="-1" style="margin-top:18px">${P.goal}</h2>
  <p class="ask"><b>${who}, in ${P.city}</b>${P.ask}</p><p class="tell" role="status"><b>${who}'s helper</b>${wrong ? P.bad : P.ok}</p>
  <div class="vh-row">${button('ok', 'All in order', `aria-pressed="${!wrong}"`)}${button('bad', "Something's wrong", `aria-pressed="${wrong}"`)}</div>
  <p class="prompt">Choose a label on the globe to see how the helper knows.</p>
  <div class="next"><p>${P.page ? "There's more to this story" : 'Follow the web'}</p><div class="vh-row">${P.page ? `<a class="vh-button" href="${P.page}.html">Read ${who}'s full story</a>` : ''}${P.next.map(([n, t]) => `<button type="button" class="vh-button" data-who="${n}">${t}</button>`).join('')}</div></div>`;
const closer = P => {
  const back = button('story', `Back to ${who}'s story`), more = button('tech', tech ? 'Hide the technical record' : 'Show the technical record', `aria-expanded="${tech}"`);
  if (open.dot) {
    const [name, slug] = P.dots[open.dot], [is, why] = ORG[slug];
    return `${back}<h2 tabindex="-1" style="margin-top:18px">${name}</h2><dl class="facts"><div><dt>Who this is</dt><dd>${is}</dd></div><div><dt>Why ${who}'s helper relies on it</dt><dd>${why}</dd></div><div><dt>On this website</dt><dd>A stand-in plays this part, with real records your browser can check.</dd></div></dl><div class="vh-row">${more}</div>`;
  }
  const [name, , , , checked, fine, off, why] = P.lines[open.line], bad = wrong && !open.line;
  return `${back}<h2 tabindex="-1" style="margin-top:18px">${name}</h2><div id="plain" role="status" style="margin-top:16px"></div>
    <dl class="facts"><div><dt>What was checked</dt><dd>${checked}</dd></div><div><dt>Why it matters to ${who}</dt><dd>${why}</dd></div></dl><div class="vh-row">${more}</div>`;
};
const thin = () => `${button('home', 'Back to everyone')}<h2 tabindex="-1" style="margin-top:18px">The thin lines are real</h2>
  <p style="margin-top:12px">Each one joins two places where at least one accepts the other's organic certification. There are 33 links between 17 places, made one agreement at a time, and nobody sits at the top.</p>
  <p style="margin-top:12px">These are published agreements between governments. They aren't signed records, so there is no JSON behind them yet.</p>
  <ul class="facts">${[["Canada's agreements", 'https://inspection.canada.ca/en/food-labels/organic-products/equivalence-arrangements'], ["The United States' agreements", 'https://www.ams.usda.gov/services/organic-certification/international-trade'], ["The European Union's agreements", 'https://agriculture.ec.europa.eu/farming/organic-farming/trade_en'], ["Japan's agreements", 'https://www.maff.go.jp/e/policies/standard/jas/specific/attach/pdf/Organic_equivalency-20.pdf']].map(([t, u]) => `<li><div><a href="${u}">${t}</a></div></li>`).join('')}</ul>`;

const TITLE = {current: 'This checks out', replaced: 'Genuine, but not any more', mismatch: "Don't rely on this one"};
const check = () => {
  const P = PEOPLE[who], T = $('tech'); T.hidden = !tech;
  if (open.dot) return RECORDS.profile(T, P.dots[open.dot][1]);
  const [name, , , step, , fine, off] = P.lines[open.line], bad = wrong && !open.line;
  RECORDS.check(T, name, step.org ? step : {...step, copy: step.copy + (bad ? '-wrong' : '')}, who, r => {
    $('plain').innerHTML = r ? result(r.kind, TITLE[r.kind], r.kind === 'current' ? fine : off) : result('unknown', "The check didn't finish", 'Try reloading the page.');
  });
};
const show = (focus = true) => {
  const P = PEOPLE[who]; $('hero').classList.toggle('open', !!P);
  $('side').innerHTML = !P ? (agreements ? thin() : HOOK) : open ? closer(P) : story(P);
  if (open) check(); else {RECORDS.stop($('tech')); $('tech').hidden = true}
  if (focus) {$('side').querySelector('h1, h2').focus({preventScroll: true}); const top = $('hero').getBoundingClientRect().top; if (innerWidth <= 860 || top < 0) scrollTo({top: scrollY + top - document.querySelector('.vh-header').offsetHeight, behavior: 'instant'})}
};
const person = (n, to = null) => {history.replaceState(null, '', n ? '#' + n.toLowerCase() : location.pathname + location.search); agreements = false; who = n; wrong = false; open = to; tech = false; $('tech').dataset.json = ''; show(); go()};
const look = to => {open = to; tech = false; $('tech').dataset.json = ''; show(); label()};
$('hero').onclick = e => {
  const b = e.target.closest('button, #hits *'); if (!b || dragged && b.closest('#hits') || $('tech').contains(b) || $('turn').contains(b)) return;
  const {who: n, line, dot: d, act} = b.dataset;
  if (n) person(n, line ? {line: +line} : d ? {dot: d} : null); else if (line) look({line: +line}); else if (d) look({dot: d});
  else if (act === 'home') person(null); else if (act === 'story') look(null);
  else if (act === 'agreements') {agreements = true; show(); label()}
  else if (act === 'tech') {tech = !tech; show(false); $('side').querySelector('[data-act=tech]').focus({preventScroll: true}); if (tech) $('tech').scrollIntoView({block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth'})}
  else {wrong = act === 'bad'; show(false); $('side').querySelector(`[data-act=${act}]`).focus({preventScroll: true}); label()}
};

/* ---------- below the globe ---------- */
const ASK = ['What do you want to do?', 'Who should the guide come from?', 'Who would vouch for them?', 'What one thing would you prove?', 'What might the next step be?'];
const WHERE = [
 ['Rewiring a kitchen', "Get my kitchen rewired safely", 'The safety authority, with its guide to hiring a licensed contractor', 'The Province, which set it up in law', 'That I own the home', 'A permit, then an inspection'],
 ['Studying abroad', 'Have my degree count in another country', 'The university, or the body that assesses degrees', 'The ministry that recognizes the university', 'The degree I earned', 'An application for a visa or a job'],
 ['Something of your own']];
let place = 0; const mine = ASK.map(() => '');
const where = () => {
  $('where').innerHTML = WHERE.map((x, i) => `<button type="button" class="vh-button" aria-pressed="${i === place}">${x[0]}</button>`).join('');
  $('blank').innerHTML = ASK.map((q, i) => place === 2 ? `<div><dt><label for="m${i}">${q}</label></dt><dd><input id="m${i}" maxlength="120" autocomplete="off" value="${esc(mine[i])}"></dd></div>` : `<div><dt>${q}</dt><dd>${WHERE[place][i + 1]}</dd></div>`).join('');
};
$('where').onclick = e => {const b = e.target.closest('button'); if (b) {place = [...$('where').children].indexOf(b); where(); $('where').children[place].focus()}};
$('blank').oninput = e => {mine[+e.target.id.slice(1)] = e.target.value};
where();

/* ---------- links to one person, and addresses from before the site had pages ---------- */
const MOVED = {how: 'how.html', idea: 'how.html#rules', lines: 'how.html#top'};
const route = () => {
  const h = location.hash.slice(1), n = Object.keys(PEOPLE).find(n => n.toLowerCase() === h);
  if (MOVED[h]) location.replace(MOVED[h]); else if (n && n !== who) person(n);
};
addEventListener('hashchange', route); route();

const watch = new ResizeObserver(() => {const s = [$('world').clientWidth, $('world').clientHeight]; if (s[0] && (s[0] !== size[0] || s[1] !== size[1])) {size = s; label()}}); watch.observe($('world'));
fetch('assets/lib/land-110m.json').then(r => r.json()).then(j => {land = topojson.feature(j, j.objects.land); document.fonts.ready.then(label)});
}
