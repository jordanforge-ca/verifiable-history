/* The web of trust on a globe: seven people, the documents they rely on and the real links between countries. */
{
const $ = i => document.getElementById(i);
const PLACE = {van: [-123.1, 49.3], ott: [-75.7, 45.4], que: [-71.2, 46.8], chi: [-87.8, 42.1], was: [-77, 38.9], mex: [-99.1, 19.4], cr: [-84.1, 9.9], scl: [-70.6, -33.4], bue: [-58.4, -34.6], lon: [-.1, 51.5], bru: [4.35, 50.85], zur: [8.5, 47.4], gva: [6.1, 46.2], rom: [12.5, 41.9], tun: [10.2, 36.8], jer: [35.2, 31.8], nbo: [36.8, -1.3], del: [77.2, 28.6], mnl: [121, 14.6], tai: [121.5, 25], sel: [127, 37.5], tyo: [139.7, 35.7], cbr: [149.1, -35.3], wlg: [174.8, -41.3]};
const CITY = {van: 'Vancouver', zur: 'Zürich', rom: 'Rome', nbo: 'Nairobi', tyo: 'Tokyo'};
// Pairs where at least one accepts the other's organic certification, from the four published lists linked on "How it's done"
const ACCEPTS = {was: 'ott bru tyo sel zur tai lon', ott: 'cr bru tyo mex sel zur tai lon', bru: 'scl zur lon bue cbr cr del jer tyo tun sel wlg', tyo: 'cbr lon wlg zur bue tai'};
const WEB = Object.entries(ACCEPTS).flatMap(([a, b]) => b.split(' ').map(c => [a, c]));

/* ok, bad: what the helper finds. bad starts with the kind of result.
   lens: how many degrees of the globe to show around the middle, 90 for half of it.
   go: [from, to, document on the line, label above it]. The first is the document in question.
   at: [place, lines of its label, side]. hop: people who share a source. */
const PEOPLE = [
 {who: 'Sam', home: 'van', lens: 36, ask: "I'm buying a heat pump for the suite. Is this efficiency certificate real?",
  ok: "Yes. The lab near Chicago has it on record, and the Standards Council of Canada accredits that lab. The City's suite guide is the current version too.",
  bad: ['mismatch', "I wouldn't buy this one yet. It names a real lab, but that lab has no record of it."],
  go: [['van', 'chi', 'Certificate', 1], ['chi', 'ott']], at: [['chi', ['Testing lab', 'near Chicago'], 'b'], ['ott', ['Standards', 'Council', 'Ottawa'], 'r']],
  hop: [['Amina', 'Amina relies on the same lab'], ['Lena', "Lena relies on Sam's rental licence"]]},
 {who: 'Maya', home: 'van', lens: 50, ask: "I'd like to sell this coffee as organic. Can I rely on the certificate?",
  ok: "Yes. Costa Rica's plant health service lists the certifier, and Canada accepts Costa Rica's organic rules. Canada's import guide is the current version too.",
  bad: ['replaced', 'Not for this harvest. It was genuine in March, and the certifier withdrew it in October. Ask the co-op what changed.'],
  go: [['van', 'cr', 'Organic certificate'], ['cr', 'ott'], ['van', 'ott', 'Import guide']], at: [['cr', ['Plant health service', 'Costa Rica'], 'b'], ['ott', ['Food Inspection', 'Agency', 'Ottawa'], 'r']],
  hop: [['Yuki', 'Yuki relies on the same Canadian agency']]},
 {who: 'Dana', home: 'van', ask: 'I found a caregiver for Dad who trained in Manila. Is the certificate genuine?',
  ok: "Yes. The Philippines' skills authority issued it, and it's still valid. The health authority's home care guide is current too. Whether this is the right person for your dad is up to you.",
  bad: ['replaced', "It's genuine, but it ran out in June. Ask whether it has been renewed."],
  go: [['van', 'mnl', 'Caregiver certificate']], at: [['mnl', ['Skills authority', 'Manila'], 'b']], hop: [['Giulia', 'Giulia relies on the same authority']]},
 {who: 'Lena', home: 'zur', ask: "I'm moving to Vancouver and can't visit first. Is this suite really licensed?",
  ok: "Yes. The City of Vancouver lists this licence, and the Province lists the City. Switzerland's checklist for moving abroad is current too.",
  bad: ['mismatch', "Hold off on the deposit. This copy was changed. The City's record for the same licence shows a different address."],
  go: [['zur', 'van', 'Rental licence']], at: [['van', ['City of Vancouver'], 'b']], hop: [['Sam', 'Sam earned that licence']]},
 {who: 'Giulia', home: 'rom', ask: "I'm hiring someone to look after Nonna. Did this caregiver really train in Manila?",
  ok: "Yes. The Philippines' skills authority issued this certificate, and it's still valid.",
  bad: ['mismatch', "I can't confirm it. The skills authority has no record of this certificate. Ask to see the original."],
  go: [['rom', 'mnl', 'Caregiver certificate']], at: [['mnl', ['Skills authority', 'Manila'], 'b']], hop: [['Dana', 'Dana relies on the same authority']]},
 {who: 'Amina', home: 'nbo', ask: 'Our clinic is buying a vaccine fridge. Was this model really tested?',
  ok: 'Yes. The lab near Chicago has the test on record, and the World Health Organization accredits that lab. Its vaccine storage guide is the current version too.',
  bad: ['mismatch', "Not this model. The lab's record is for a smaller fridge, and someone changed the number on this copy."],
  go: [['nbo', 'chi', 'Test certificate'], ['chi', 'gva'], ['nbo', 'gva', 'Storage guide', 1]], at: [['chi', ['Testing lab', 'near Chicago'], 'b'], ['gva', ['World Health', 'Organization', 'Geneva'], 't']], hop: [['Sam', 'Sam relies on the same lab']]},
 {who: 'Yuki', home: 'tyo', ask: 'Our shop wants to sell this maple syrup as organic. Will that hold up in Japan?',
  ok: "Yes. Canada's food agency recognizes the certifier in Quebec, and Japan accepts Canada's organic rules.",
  bad: ['replaced', 'Not with this copy. A newer version of the certificate no longer lists the syrup.'],
  go: [['tyo', 'que', 'Organic certificate'], ['que', 'ott'], ['ott', 'tyo']], at: [['que', ['Certifier', 'Quebec'], 'r'], ['ott', ['Food Inspection', 'Agency', 'Ottawa'], 'b']], hop: [['Maya', 'Maya relies on the same Canadian agency']]}];
const EVERYONE = PEOPLE.length, WHOLE = [30, -38], HALF = 90;
const NAVY = '#112f49', AMBER = '#b86e00', DOC = '#137263', TINT = '#e6f4df', OFF = {mismatch: '#b3261e', replaced: '#854900'};
const SIGN = {ok: 'M-4 .5L-1.2 3.4L4.4 -3', mismatch: 'M-3.3 -3.3L3.3 3.3M3.3 -3.3L-3.3 3.3', replaced: 'M0 -4.6V.5L3.2 2.8'};

// flat: true or false once chosen. Until then, only "Everyone" is on the flat map.
let who = 0, wrong = 0, flat = null, land, turn, lens, size = 0, frame = 0;
const isFlat = () => flat ?? who === EVERYONE;
// The turn that puts the middle of a person's places in front
const middle = p => {
  const rad = Math.PI / 180, v = [0, 0, 0];
  for (const k of [p.home, ...p.at.map(a => a[0])]) {const [x, y] = PLACE[k].map(d => d * rad); v[0] += Math.cos(y) * Math.cos(x); v[1] += Math.cos(y) * Math.sin(x); v[2] += Math.sin(y)}
  return [-Math.atan2(v[1], v[0]) / rad, -Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad];
};
const view = () => PEOPLE[who] ? [middle(PEOPLE[who]), PEOPLE[who].lens || HALF] : [WHOLE, HALF];

const halo = (c, w = 5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const pill = (x, y, t) => {const w = t.length * 9.4 + 24; return `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15" fill="${AMBER}" stroke="#a7e439" stroke-width="3"/><text class="pill" text-anchor="middle" x="${x}" y="${y + 5.5}">${t}</text>`};

const draw = () => {
  if (!land || !size) return;
  const F = isFlat(), P = PEOPLE[who], small = size < 600, top = F ? (P ? 64 : small ? 26 : 34) : 0;
  const width = size, height = F ? size * .44 + top : Math.min(size, 620), R = Math.min(width, height) / 2 - 6;
  const p = F ? d3.geoEqualEarth().rotate([-10, 0]).fitWidth(width, {type: 'Sphere'})
    : d3.geoOrthographic().rotate(turn).translate([width / 2, height / 2]).scale(R / Math.sin(lens * Math.PI / 180)).clipAngle(Math.min(lens, 89.9));
  if (F) {const y = p([10, 80])[1], t = p.translate(); p.translate([t[0], t[1] - y + top])}
  const path = d3.geoPath(p), at = k => p(PLACE[k]), seen = k => F || d3.geoDistance(PLACE[k], [-turn[0], -turn[1]]) < lens * Math.PI / 180 - .03;
  // On the flat map a line is a curve lifted to the north, and on the globe it is the shortest way
  const lift = (a, b) => {const A = at(a), B = at(b); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - Math.hypot(A[0] - B[0], A[1] - B[1]) * .26]};
  const line = (a, b) => F ? `M${at(a)}Q${lift(a, b)} ${at(b)}` : path({type: 'LineString', coordinates: [PLACE[a], PLACE[b]]}) || '';
  const half = (a, b) => {if (!F) return p(d3.geoInterpolate(PLACE[a], PLACE[b])(.5)); const A = at(a), B = at(b), L = lift(a, b); return [0, 1].map(i => (A[i] + 2 * L[i] + B[i]) / 4)};

  let h = `<defs><marker id="arr" viewBox="0 0 10 10" refX="12" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${DOC}"/></marker></defs>`;
  if (!F) h += dot(width / 2, height / 2, R, '#fff') + `<path d="${path(d3.geoGraticule10())}" fill="none" stroke="#dfe9ec"/>`;
  h += `<path d="${path(land)}" fill="${F ? '#fff' : '#c9e2c4'}"/>`;
  h += `<g fill="none" stroke="${NAVY}" stroke-width="${small ? .9 : 1.3}" opacity="${P ? .3 : .42}">${WEB.map(e => `<path d="${line(...e)}"/>`).join('')}</g>`;
  h += [...new Set(WEB.flat())].filter(seen).map(k => dot(...at(k), small ? 2.6 : 4, NAVY, `opacity="${P ? .45 : .8}"`)).join('');

  const bad = P && wrong ? P.bad[0] : null;
  for (const q of P ? [P] : PEOPLE) q.go.forEach(([a, b], i) => {
    const cut = bad === 'mismatch' && !i;
    h += `<path fill="none" stroke="${cut ? OFF.mismatch : DOC}" stroke-width="${P ? 4 : small ? 1.8 : 3}"${cut ? ' stroke-dasharray="8 8"' : P ? ' marker-end="url(#arr)"' : ''} d="${line(a, b)}"/>`;
  });
  if (P) {
    // Each document travels on its line, as a bookmark
    P.go.forEach(([a, b, doc, above], i) => {
      if (!doc) return;
      const [x, y] = half(a, b), result = bad && !i ? bad : 'ok';
      h += `<path d="M${x - 11} ${y - 15}h22v31l-11 -8l-11 8Z" fill="${OFF[result] || DOC}" stroke="#fff" stroke-width="2.5"/><path transform="translate(${x} ${y - 3})" d="${SIGN[result]}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (!F || !small) h += `<text text-anchor="middle" x="${x}" y="${above ? y - 23 : y + 32}" ${halo('#fff')}>${doc}</text>`;
    });
    for (const [k, words, side] of P.at) {
      if (!seen(k)) continue;
      const [x, y] = at(k), step = 18, last = words.length - 1, top = side === 'b' ? y + 26 : side === 't' ? y - 16 - step * last : y + 5 - step * last / 2;
      h += dot(x, y, 9, NAVY, 'stroke="#fff" stroke-width="2.5"') + words.map((t, i) => `<text class="${i && i === last ? 'sub' : ''}" text-anchor="${side === 'r' ? 'start' : 'middle'}" x="${side === 'r' ? x + 15 : x}" y="${top + step * i}" ${halo('#fff')}>${t}</text>`).join('');
    }
    if (seen(P.home)) {const [x, y] = at(P.home); h += dot(x, y, 8, AMBER, 'stroke="#fff" stroke-width="2.5"') + pill(x, y - 28, P.who)}
  } else {
    for (const [k, t, side] of [['chi', 'Testing lab', 'b'], ['mnl', 'Skills authority', 'b'], ['ott', 'Food Inspection Agency', 't'], ['gva'], ['que'], ['cr']]) {
      if (!seen(k)) continue;
      const [x, y] = at(k); h += dot(x, y, small ? 3 : 6, NAVY);
      if (t && !small) h += `<text text-anchor="middle" x="${x}" y="${side === 'b' ? y + 24 : y - 14}" ${halo(F ? TINT : '#fff')}>${t}</text>`;
    }
    const count = {}; // Sam, Maya and Dana share one dot, so their names stack beside it
    for (const {who: name, home} of PEOPLE) {
      if (!seen(home)) continue;
      const i = count[home] = (count[home] ?? -1) + 1, [x, y] = at(home), van = home === 'van', north = home === 'zur';
      if (!i) h += dot(x, y, small ? 4 : 7, AMBER, 'stroke="#fff" stroke-width="2"');
      h += small ? `<text style="font-size:12.5px" ${halo(TINT, 3)} text-anchor="${van ? 'end' : 'middle'}" x="${van ? x - 7 : x}" y="${van ? y - 4 + i * 13 : north ? y - 9 : y + 17}">${name}</text>`
        : van ? pill(x - 50, y - 34 + i * 34, name) : pill(x, north ? y - 28 : y + 28, name);
    }
  }
  $('map').setAttribute('viewBox', `0 0 ${width} ${height}`); $('map').innerHTML = $('mapname').outerHTML + h;
};

const press = (id, on, n = Infinity) => [...$(id).children].slice(0, n).forEach((b, i) => b.setAttribute('aria-pressed', i === on));
const write = () => {
  const P = PEOPLE[who];
  $('chat').innerHTML = P ? `<p class="me"><b>${P.who}, in ${CITY[P.home]}</b>${P.ask}</p><p class="it"><b>${P.who}'s helper</b>${wrong ? P.bad[1] : P.ok}</p>`
    : '<p class="all">Some of them rely on the same sources without knowing it. Each helper only follows a link or two, and together those links make a web that nobody designed and nobody runs. Where would yours connect?</p>';
  $('outcome').hidden = !P;
  $('hop').innerHTML = P ? `<p>Follow the web</p>${P.hop.map(([n, t]) => `<button type="button" class="vh-button" data-to="${n}">${t}</button>`).join('')}` : '';
  press('people', who); press('outcome', wrong); press('turn', isFlat() ? 1 : 0, 2);
  [...$('turn').children].slice(2).forEach(b => {b.hidden = isFlat()});
  $('stage').classList.toggle('flat', isFlat());
};

const calm = matchMedia('(prefers-reduced-motion:reduce)');
const spin = (to, z) => {
  cancelAnimationFrame(frame);
  const from = turn, z0 = lens, across = ((to[0] - from[0]) % 360 + 540) % 360 - 180, t0 = performance.now();
  const step = t => {
    const k = calm.matches ? 1 : Math.max(0, Math.min(1, (t - t0) / 900)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    turn = [from[0] + across * e, from[1] + (to[1] - from[1]) * e]; lens = z0 + (z - z0) * e; draw();
    if (k < 1) frame = requestAnimationFrame(step);
  };
  step(t0);
};
const show = () => {write(); if (isFlat()) {cancelAnimationFrame(frame); draw()} else spin(...view())};
const choose = i => {who = i; wrong = 0; show()};
const named = n => PEOPLE.findIndex(p => p.who === n);

const row = (id, labels, pick) => {
  $(id).innerHTML = labels.map(t => `<button type="button" class="vh-button">${t}</button>`).join('');
  $(id).onclick = e => {const b = e.target.closest('button'); if (b) pick([...$(id).children].indexOf(b))};
};
row('people', [...PEOPLE.map(p => p.who), 'Everyone'], choose);
row('outcome', ['All in order', "Something's wrong"], i => {wrong = i; write(); draw()});
row('turn', ['Globe', 'Flat map', 'Turn left', 'Turn right'], i => {if (i < 2) {flat = !!i; show()} else spin([turn[0] + (i === 2 ? 50 : -50), turn[1]], HALF)});
$('hop').onclick = e => {const b = e.target.closest('button'); if (b) {choose(named(b.dataset.to)); $('people').children[who].focus({preventScroll: true})}};
document.querySelectorAll('a[data-who]').forEach(a => a.addEventListener('click', () => choose(named(a.dataset.who))));

// A mouse can drag the globe too. The buttons do the same.
let drag = null; const map = $('map');
map.onpointerdown = e => {if (!isFlat() && e.pointerType === 'mouse') {drag = [e.clientX, e.clientY, ...turn]; cancelAnimationFrame(frame); map.setPointerCapture(e.pointerId)}};
map.onpointermove = e => {if (drag) {turn = [drag[2] + (e.clientX - drag[0]) * .3, Math.max(-70, Math.min(70, drag[3] - (e.clientY - drag[1]) * .3))]; draw()}};
map.onpointerup = map.onpointercancel = () => {drag = null};

[turn, lens] = view(); write();
new ResizeObserver(() => {const s = $('frame').clientWidth; if (s !== size) {size = s; draw()}}).observe($('frame'));
fetch('assets/lib/land-110m.json').then(r => r.json()).then(j => {
  land = topojson.feature(j, j.objects.land);
  // Without Antarctica, the inhabited world fills the flat map
  const north = g => g.type === 'MultiPolygon' ? {...g, coordinates: g.coordinates.filter(c => Math.max(...c[0].map(q => q[1])) > -60)} : g;
  land.features = land.features.map(f => ({...f, geometry: north(f.geometry)}));
  draw();
}).catch(() => {$('chat').insertAdjacentHTML('beforeend', "<p class=\"all\">The map didn't load. Try reloading the page.</p>")});
}
