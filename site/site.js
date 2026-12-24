{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const buttons = (id, labels, on, pick) => {
  $(id).innerHTML = labels.map((l, i) => `<button type="button" class="vh-button" data-i="${i}" aria-pressed="${on === i}">${l}</button>`).join('');
  $(id).onclick = e => {const b = e.target.closest('button'); if (b) {const i = +b.dataset.i; pick(i); $(id).querySelector(`[data-i="${i}"]`)?.focus()}};
};

const ICON = {current: 'M10 16.5l4.5 4.5L22.5 12', replaced: 'M16 9v7.5l5 3', mismatch: 'M11 11l10 10M21 11L11 21', unknown: 'M11 16h10'};
const RESULT = (kind, title, body) => `<div class="vh-result vh-result-${kind}"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="13"${kind === 'unknown' ? ' stroke-dasharray="5.2 5"' : ''}/><path d="${ICON[kind]}"/></svg><h3 class="heading-3">${title}</h3><p>${body}</p></div>`;
const MARK = '<svg viewBox="0 0 72 100" aria-hidden="true"><g transform="translate(10 5.5)"><path fill="#112f49" d="M0 9Q0 0 9 0H44Q52 0 52 9V89L26 71L0 89Z"/><path fill="#009779" d="M0 47L52 20V46L0 74Z"/><path fill="#a7e439" d="M0 47L52 20V31L0 59Z"/></g></svg>';

/* ---------- Sam's story ---------- */
let who = 0, when = 0;
$('sheet').dataset.earlier = 0;
$('sheet').innerHTML = `<div class="vh-sheet">${MARK}<p class="from">Example guide, based on City of Vancouver public pages</p><h3 class="heading-2">Create or legalize a suite in your home</h3>
  <p><b>You bring</b><br>Proof that you own the home<br>Floor and site plans, drawn to scale</p><p><b>You get</b><br>A building permit, then a legal suite once it passes the final inspection</p>
  <p><b>The rules your plans must meet</b><br>Building By-law 12511, from 2019</p><p class="small">Version 1</p></div>`;
$('sheetSays').innerHTML = RESULT('current', 'Genuine and current', 'On July 8, 2025, this is the newest version in the record.');
const drawWhen = () => {
  buttons('when', ["Sam's, July 2025", "The neighbour's, October 2025"], when, i => {when = i; drawWhen()});
  $('versions').innerHTML = [['Version 1', 'Building By-law 12511', 'Until September 14, 2025'], ['Version 2', 'Building By-law 14343', 'From September 15, 2025']]
    .map(([v, law, d], i) => `<li${i === when ? ' aria-current="true"' : ''}><h3 class="heading-3">${v}: ${law}</h3><p class="small">${d}${i === when ? '. In effect on the day' : ''}</p></li>`).join('');
  $('whenSays').innerHTML = when ? RESULT('current', 'Version 2 applies', "The neighbour applied on October 20, and their helper found the new version. Same City, same guide, a different right answer.")
    : RESULT('current', 'Version 1 applies', "Sam's complete application was in before the change. Sam's helper shows the version from that day, and the City sees the same history.");
};
drawWhen();
const drawSam = () => {
  buttons('pubs', ['Once the City signs', 'Today', 'Lookalike page'], who, i => {who = i; drawSam()});
  const box = (t, d) => `<div class="node"><b>${t}</b><span>${d}</span></div>`, tie = (t, no) => `<p class="tie${no ? ' cut' : ''}">${t}</p>`;
  const prov = box('Province of British Columbia', who === 1 ? 'Publishes a PDF of its municipalities, by name' : 'Publishes a list of its municipalities and their identities'), city = box('City of Vancouver', who === 1 ? 'A name on that list, with no identity software can check' : 'One lasting identity, on the Province\'s list'), name = 'Create or legalize a suite';
  $('chain').innerHTML = `<div class="chain">` + [
    prov + tie('lists the City, and the City carries its signed statement') + city + tie('lists the guide, and the guide names the City') + box(name, 'The guide Sam is using') + '</div>',
    prov + tie('names the City, on paper') + city + tie("hasn't signed a guide like this yet", 1) + box(name, "Our example, written from the City's public pages") + '</div>' + RESULT('unknown', 'Not from the City yet', 'The helper can say where the example came from, and sends Sam to the City to confirm. A signature from the City and an identity beside its name on that list would close the gap.'),
    prov + tie('lists the City') + city + tie("doesn't list this guide", 1) + box(name, 'Says it comes from the City, and asks for a $450 express fee') + '</div>' + RESULT('mismatch', "The City doesn't list it", 'The name on the page is only a claim. The helper sets it aside before Sam pays anyone.')][who];
};
drawSam();

/* ---------- each guide is one step in a longer journey ---------- */
const JOURNEY = [
 {name: 'Sam', now: 'Get the suite approved', need: ['Proof Sam owns the home', 'Floor and site plans'], get: 'Building permit', q: 'Who will live there?',
  say: "Sam is sure of this step. What follows depends on Sam's plans, and each document Sam is given along the way opens the next door.",
  ways: [['A long-term tenant', [['Inspections', 'Building permit', 'Final inspection passed'], ['Business licence', 'Final inspection passed', 'Licence to rent long term']], 'Sam welcomes a tenant.'],
   ['Family', [['Inspections', 'Building permit', 'Final inspection passed']], 'No licence needed. A cousin moves in.'],
   ['Short stays', [['Inspections', 'Building permit', 'Final inspection passed']], "Short stays are only for the home you live in yourself. Sam finds that out now, before spending anything."]],
  real: `Simplified from the <a href="https://vancouver.ca/">City of Vancouver</a>'s page on <a href="https://vancouver.ca/home-property-development/creating-a-secondary-suite.aspx">secondary suites</a>.`},
 {name: 'Maya', now: 'Apply for the licence', need: ['A registered business', 'A floor plan stamped with how many people it holds'], get: 'Approval in principle', q: 'What kind of evening?',
  say: 'Another café, another path. The guide lets Maya look down both before choosing.',
  ways: [['Dinner and a glass of wine', [['Final inspection', 'Approval in principle', 'Food Primary licence']], 'Maya pours the first glass.'],
   ['Dancing or an open mic night', [['Sign-off from the City of Vancouver', '', 'City sign-off'], ['Final inspection', 'Approval in principle', 'Licence that lets guests take part']], 'More steps, known from the start.']],
  real: `A Vancouver restaurant with this same licence <a href="https://globalnews.ca/news/10329719/bc-liquor-laws-dancing-fine/amp">faced a $10,000 fine or a week's suspension</a> after inspectors found people dancing. Simplified from BC's pages on <a href="https://www2.gov.bc.ca/gov/content/employment-business/business/liquor-regulation-licensing/liquor-licence-permits/liquor-resources-information/patron-participation-entertainment">dancing and open mic nights</a> and the <a href="https://www2.gov.bc.ca/gov/content/employment-business/business/liquor-regulation-licensing/liquor-licence-permits/apply-for-liquor-licence-permit/apply-for-a-food-primary-licence">Food Primary licence</a>. BC already offers some business owners a <a href="https://digital.gov.bc.ca/?p=19549">digital business card</a> they can use as proof.`},
 {name: 'Dana', now: 'Ask for an assessment', need: ["Dad's agreement that Dana can arrange home care for him"], get: 'Assessment of what he needs', q: 'What matters most right now?',
  say: "No two families take the same path, and this one will change as Dad's needs do.",
  ways: [['Dad needs help each day', [['Care plan', 'Assessment', 'Agreed care plan'], ['Home support', 'Agreed care plan', 'Help with meals and bathing']], 'Dad stays home.'],
   ['Dana needs a rest', [['Care plan', 'Assessment', 'Agreed care plan'], ['A break for caregivers', 'Agreed care plan', 'Someone to step in']], 'Dana gets a weekend off, and Dad stays home.']],
  real: `Exact wording matters. A bank once turned down one Vancouver daughter's papers because they <a href="https://amp.cbc.ca/lite/story/1.1210222">"weren't explicit enough"</a>. Simplified from <a href="https://vch.ca/en/service/home-health">Vancouver Coastal Health's Home Health</a> page and BC's guide to <a href="https://www2.gov.bc.ca/gov/content/health/accessing-health-care/home-community-care/how-to-arrange-for-care">arranging care</a>. A <a href="https://www.peopleslawschool.ca/standard-representation-agreement/">representation agreement</a> lets someone help with care decisions.`}];
const way = [0, 0, 0];
const drawJourney = i => {
  const j = JOURNEY[i], [, steps, end] = j.ways[way[i]];
  $('path' + i).innerHTML = steps.map(([t, uses, gives]) => `<li><b>${t}</b><p>${uses ? `Uses <i>${uses}</i> and gives` : 'Goes in with the application and gives'} <i>${gives}</i></p></li>`).join('') + `<li class="goal"><b>${end}</b></li>`;
  buttons('ways' + i, j.ways.map(w => w[0]), way[i], k => {way[i] = k; drawJourney(i)});
};
JOURNEY.forEach((j, i) => {
  $('j' + i).innerHTML = `<h3>One guide, one step on the way</h3><p>${j.say}</p><div class="fork"><div class="here"><span>${j.name} is here</span><b>${j.now}</b><span>Brings</span><p>${j.need.join('<br>')}</p><span>Gets</span><p><i>${j.get}</i></p></div><div><p class="q">${j.q}</p><div class="vh-row" id="ways${i}"></div><ol id="path${i}" aria-live="polite"></ol></div></div><p class="small">${j.real}</p>`;
  drawJourney(i);
});

/* ---------- the same four steps, faster ---------- */
const STEPS = ['Says what the goal is', 'Finds the guide and checks it', 'Looks at who stands behind it', 'Sends back one proof'];
const quick = (id, texts, shown = 4) => $(id).innerHTML = texts.map((t, i) => i < shown ? `<li><h3>${STEPS[i]}</h3><p>${t}</p></li>` : '<li class="empty"><h3>?</h3></li>').join('');
quick('q1', ['"I want to serve wine with dinner at my café."', "BC's guide to a Food Primary licence, for places where food comes first. Genuine and current.", 'The Liquor and Cannabis Regulation Branch publishes it, and the Province vouches for the branch.', "Maya's café is a registered business. Her sales and bank records stay with her."]);

let placed = 1;
const ORDER = [3, 1, 2], drawDana = () => {
  quick('q2', ['"I want to help Dad stay at home. What can we get, and how?"', "The guide to Home Health, which includes home support. Genuine and current.", 'Vancouver Coastal Health runs it, and the Province names that health authority in its regulations.', "Dad has agreed that Dana can arrange home care for him, and the proof says just that. His medical history isn't part of it."], placed);
  $('j2').hidden = placed < 4;
  if (placed > 3) {$('guess').innerHTML = ''; return}
  buttons('guess', ORDER.map(i => STEPS[i]), -1, i => {
    const right = ORDER[i] === placed;
    if (right) placed++;
    $('hint').textContent = placed > 3 ? "That's the pattern. You knew it before we told you." : right ? 'Yes. And then?' : ORDER[i] < placed ? 'That one is done. What comes after it?' : placed === 1 ? 'Soon. First the helper needs something it can rely on.' : 'Nearly. Would you send anything before knowing who is asking?';
    drawDana();
  });
  [...$('guess').children].forEach((b, i) => {b.removeAttribute('aria-pressed'); b.disabled = ORDER[i] < placed});
};
drawDana();

/* ---------- where else? ---------- */
const ASK = ['What do you want to do?', 'Who should the guide come from?', 'Who would vouch for them?', 'What one thing would you prove?', 'What might the next step be?'];
const WHERE = [
 ['Hiring a contractor', 'Get my kitchen rewired', 'The electrical contractor, with its own page on how a job works', 'Technical Safety BC, which licenses electrical contractors', 'That I own the home', 'An electrical permit, then an inspection'],
 ['Buying a used car', 'Buy a car from someone I found online', 'The seller, with the history that goes with the car', 'ICBC, which registers vehicles in BC', 'That I can pay', 'Insurance and a transfer of ownership'],
 ['Checking a rental listing', 'Rent a place without being scammed', 'The landlord, with a listing that points to a licence', 'The City of Vancouver, which licenses long-term rentals', 'That I am who I say I am', 'A viewing, then a lease'],
 ['Something of your own']];
let place = 0, seen = 1, mine = ASK.map(() => '');
const drawWhere = () => {
  const own = place === 3, w = WHERE[place];
  buttons('where', WHERE.map(x => x[0]), place, i => {place = i; seen = 1; drawWhere()});
  $('blank').innerHTML = ASK.map((q, i) => `<div>${own ? `<label for="m${i}">${q}</label><input id="m${i}" data-m="${i}" maxlength="120" autocomplete="off" value="${esc(mine[i])}">` : `<b>${q}</b>${i < seen ? `<p>${w[i + 1]}</p>` : i === seen ? '<button type="button" class="vh-button">Show an answer</button>' : '<p class="wait">…</p>'}`}</div>`).join('') + (own ? '<p class="small">This stays on your screen. Nothing is sent or saved.</p>' : '');
};
$('blank').onclick = e => {if (e.target.closest('button')) {seen++; drawWhere(); $('blank').querySelector('button')?.focus()}};
$('blank').oninput = e => {mine[e.target.dataset.m] = e.target.value};
drawWhere();

/* ---------- the five rules ---------- */
$('rules').innerHTML = [
 ['Exist', 'Everything starts with a name of its own, worked out from its very first record.', 'Two guides with the same title are never mixed up.'],
 ['Evolve', 'Every change is signed and tied to the one before, so nothing can be quietly rewritten.', "Sam's rules in July and the neighbour's in October are both on record."],
 ['Identify', 'An organization keeps one lasting identity, however much it publishes or changes.', "The City on the Province's list is the same City that lists the guide."],
 ['Relate', 'Others can list you or vouch for you, and anyone can see who does.', 'The Province lists the City, and the City lists its guides.'],
 ['Publish', 'What you publish carries its history, so any copy can be checked.', 'A guide your AI found is as checkable as one at City Hall.']
].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd><dd>${r[2]}</dd></div>`).join('');

/* ---------- the web grows one link at a time ---------- */
// name: [x, y, label, radius, colour, the stage it appears in]
const N = {prov: [260, 50, 'Province of BC', 28, 1, 0], city: [120, 140, 'City of Vancouver', 24, 1, 0], suite: [100, 250, 'Suite guide', 18, 0, 0], sam: [60, 350, 'Sam', 22, 2, 0],
  branch: [260, 170, 'Liquor branch', 24, 1, 1], wine: [250, 280, 'Wine guide', 18, 0, 1], maya: [215, 375, 'Maya', 22, 2, 1],
  ha: [405, 140, 'Vancouver Coastal Health', 24, 1, 1], care: [390, 250, 'Home Health guide', 18, 0, 1], dana: [360, 350, 'Dana', 22, 2, 1],
  insp: [48, 178, 'Inspections', 13, 0, 2], rent: [58, 70, 'Business licence', 13, 0, 2], final: [300, 435, 'Final inspection', 13, 0, 2], plan: [475, 300, 'Care plan', 13, 0, 2],
  elec: [140, 435, 'Contractor', 13, 1, 3], list: [48, 445, 'Rental listing', 13, 0, 3], car: [440, 440, 'Used car', 13, 0, 3], you: [485, 45, 'Yours', 16, 2, 3]};
const E = [['prov','city'],['city','suite'],['suite','sam'],['prov','branch'],['branch','wine'],['wine','maya'],['prov','ha'],['ha','care'],['care','dana'],
  ['suite','insp'],['insp','rent'],['wine','final'],['care','plan'],['sam','elec'],['sam','list'],['dana','car'],['prov','you']];
const COL = ['#137263', '#112f49', '#b86e00'], SAY = ['A person, a guide, its publisher and who vouches for them. Three links.', 'Two more goals. The Province was already there, so it only takes a few more links.', 'Each guide points to the steps that may follow. Which ones depends on the person.', 'Now the ones you thought of. Where would yours connect?'];
let stage = 0;
const drawNet = () => {
  buttons('layers', ["Sam's links", 'All three', 'Next steps', 'And beyond'], stage, i => {stage = i; drawNet()});
  $('netSays').textContent = SAY[stage];
  const on = k => N[k][5] <= stage;
  $('net').innerHTML = E.map(([a, b]) => `<line class="${on(a) && on(b) ? '' : 'off'}"${N[b][5] > 1 ? ' stroke-dasharray="5 5"' : ''} stroke="${COL[N[b][4]]}" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}"/>`).join('')
    + Object.entries(N).map(([k, [x, y, t, r, c]]) => `<g class="${on(k) ? '' : 'off'}"><circle cx="${x}" cy="${y}" r="${r}" fill="${COL[c]}" stroke="#e6f4df" stroke-width="5"/><text x="${x}" y="${y + r + 15}" stroke="#e6f4df" stroke-width="5" paint-order="stroke">${t}</text></g>`).join('');
};
drawNet();

/* ---------- how it's done ---------- */
$('specs').innerHTML = [
 ['Keep a history anyone can check', 'VH Log', 'Underneath every record', 0],
 ['Be recognized for years', 'did:webvh, did:vh', "The City's identity, and the Province's", 2],
 ['Show who vouches for you', 'whois-vh', 'The Province says this is the City', 0],
 ['Publish something checkable', 'doc-vh', 'The guide and its revisions', 0],
 ['Prove something about yourself', 'Verifiable credentials', 'Sam shows the home is theirs', 1]
].map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3] === 2 ? '<span class="vh-tag vh-tag-live">did:webvh available now</span> <span class="vh-tag">did:vh in development</span>' : r[3] ? '<span class="vh-tag vh-tag-live">Available now</span>' : '<span class="vh-tag">In development</span>'}</td></tr>`).join('');
const law = (id, t) => `<a href="https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/${id}">${t}</a>`;
$('laws').innerHTML = [
 ['The Province stands behind the City', law('vanch_01', 'Vancouver Charter') + ', section 6, which names the City of Vancouver, and the Province\'s <a href="https://www2.gov.bc.ca/assets/gov/british-columbians-our-governments/local-governments/finance/local-government-statistics/local_government_legal_name_and_incorporation_dates.pdf">list of local governments\' legal names</a>'],
 ['Sam needs a business licence to rent long term', '<a href="https://bylaws.vancouver.ca/4450c.PDF">License By-law No. 4450</a>, sections 2 and 3. Its list of long-term rentals includes secondary suites'],
 ["The by-law that applies depends on when Sam applied", '<a href="https://bylaws.vancouver.ca/consolidated/14343.pdf">Building By-law No. 14343</a>, sections 2.1 and 2.2, and the City\'s <a href="https://vancouver.ca/files/cov/guide-to-2025-vbbl-updates-v1.01.pdf">guide to the 2025 changes</a>'],
 ['Sam declares ownership', '<a href="https://vancouver.ca/files/cov/schedule-e-1-owners-undertaking-letter-building-bylaw-2025.pdf">Owner\'s undertaking letter</a>, Building By-law 2025'],
 ["Maya's café has to put food first", law('241_2016', 'Liquor Control and Licensing Regulation') + ', sections 16 to 18'],
 ['The Province stands behind the health authority', law('293_2001', 'Regional Health Boards Regulation') + ', which names Vancouver Coastal Health'],
 ['Dana can arrange home care for Dad', law('96405_01', 'Representation Agreement Act') + ', section 7, which covers decisions about personal care']
].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
$('sources').innerHTML = [['City of Vancouver open data, business licences', 'https://opendata.vancouver.ca/explore/dataset/business-licences/'], ['BC Laws, for software to read', 'https://www.bclaws.gov.bc.ca/civix/template/complete/api/index.html'], ['BC caregiver respite', 'https://www2.gov.bc.ca/gov/content/health/accessing-health-care/home-community-care/care-options-and-cost/caregiver-respite-relief'], ['VH Log, editors draft', 'https://identity.foundation/vhlog/'], ['whois-vh and doc-vh, examples published with VH Log', 'https://github.com/decentralized-identity/vhlog/tree/main/examples'], ['did:webvh specification', 'https://identity.foundation/didwebvh/']]
 .map(s => `<li><a href="${s[1]}">${s[0]}</a></li>`).join('');

/* Checking, following VH Log Editors Draft 0.1 and did:webvh 1.0 for the features this example uses.
   This is a teaching aid, not a complete verifier: no witnesses, watchers or deactivation. */
const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', bytes = s => new TextEncoder().encode(s);
const sha = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
const b58 = b => {let n = 0n, s = ''; for (const x of b) n = n * 256n + BigInt(x); while (n) {s = A[Number(n % 58n)] + s; n /= 58n} return '1'.repeat([...b].findIndex(x => x)) + s};
const un58 = s => {let n = 0n; const o = []; for (const c of s) n = n * 58n + BigInt(A.indexOf(c)); while (n) {o.unshift(Number(n & 255n)); n >>= 8n} return new Uint8Array([...Array(s.search(/[^1]/)).fill(0), ...o])};
const jcs = v => Array.isArray(v) ? '[' + v.map(jcs) + ']' : v && typeof v == 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcs(v[k])) + '}' : JSON.stringify(v);
const mh = async s => b58([18, 32, ...await sha(bytes(s))]);
const clone = o => JSON.parse(JSON.stringify(o)), bare = o => {const c = clone(o); delete c.proof; return c};
let noSig = false; // set when this browser can't check Ed25519 signatures
const signed = async (doc, proof, key) => {
  const cfg = {...proof}; delete cfg.proofValue;
  let k; try {k = await crypto.subtle.importKey('raw', un58(key.slice(1)).slice(2), 'Ed25519', false, ['verify'])} catch {noSig = true; return true}
  return crypto.subtle.verify('Ed25519', k, un58(proof.proofValue.slice(1)), new Uint8Array([...await sha(bytes(jcs(cfg))), ...await sha(bytes(jcs(bare(doc))))]));
};
const checkLog = async (log, did) => {
  let prev, auth, time = '';
  for (const [i, e] of log.entries()) {
    const body = bare(e), P = e.parameters, keys = e.proof.map(p => p.verificationMethod.split('#')[1]);
    if (!i) {prev = P.scid; const x = JSON.parse(JSON.stringify(body).replaceAll(prev, '{SCID}')); x.versionId = did ? '{SCID}' : keys[0]; if (await mh(jcs(x)) !== prev) return false}
    const [n, h] = e.versionId.split('-');
    if (+n !== i + 1 || e.versionTime <= time || await mh(jcs({...body, versionId: prev})) !== h) return false;
    if (did && !keys.every(k => P.updateKeys.includes(k))) return false;
    if (auth) for (const k of did ? P.updateKeys : keys) if (!auth.includes(await mh(k))) return false;
    for (const [j, p] of e.proof.entries()) if (!await signed(e, p, keys[j])) return false;
    prev = e.versionId; time = e.versionTime; auth = P.nextKeyHashes;
  }
  return true;
};

const route = () => {
  const h = location.hash.slice(1), how = h === 'how';
  $('home').hidden = how; $('howview').hidden = !how;
  document.querySelectorAll('.vh-header [data-v]').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === (how ? 'how' : h === 'idea' ? 'idea' : 'home')));
  if (how || !h) scrollTo({top: 0, behavior: 'instant'}); else $(h)?.scrollIntoView();
};
addEventListener('hashchange', route); route();

const start = D => {
  const last = a => a[a.length - 1], state = p => last(p.log).state;
  const keyOf = id => [D.demo, D.city, D.province, D.fakeCity].flatMap(p => state(p).verificationMethod).find(m => m.id === id)?.publicKeyMultibase;
  const altered = clone(D.city.guide); altered[1].state.notes = 'Approved by the mayor';
  // button, publisher, history, the copy in hand, the expected result
  const CASES = [
   ['Our example', D.demo, D.demo.guide, D.demo.texts[0], 'unknown', 'Genuine, but only from us', "We wrote this from the City's public page and signed it ourselves. Nobody vouches for us, so a careful helper would say so and point to the City."],
   ['Signed by a city', D.city, D.city.guide, D.city.texts[1], 'current', 'Genuine, current and vouched for', 'The same guide, signed by a stand-in for a city. A stand-in for a province lists the city and vouches for it, and that closes the gap.'],
   ["Sam's copy", D.city, D.city.guide, D.city.texts[0], 'replaced', 'Genuine, and since replaced', 'This is the version Sam relied on in July 2025. It was replaced on September 15, and it is still the right one for an application made before then.'],
   ['Lookalike page', D.city, D.fake.guide, D.fake.texts[0], 'mismatch', "The city doesn't list it", 'It names the city as its publisher, and its own history is flawless. Without the link back from the city, it would have looked fine.'],
   ['Lookalike city', D.fakeCity, D.fakeCity.guide, D.fakeCity.texts[0], 'mismatch', "The province doesn't list it", "This one made a whole identity, signed its own guide and vouched for itself. Everything agrees, except that it isn't on the province's list."],
   ['Altered history', D.city, altered, D.city.texts[1], 'mismatch', 'Someone rewrote the past', 'One line in the second entry was changed. It no longer matches its fingerprint or its signature.']];
  let pick = 0, run = 0;
  const check = async () => {
    const me = ++run, [, pub, log, text, kind, title, say] = CASES[pick], id = 'doc-vh:' + log[0].parameters.scid, demo = pub === D.demo, name = demo ? 'demo publisher' : pub === D.fakeCity ? 'lookalike city' : 'city';
    const vp = last(pub.whois).state, [list, by] = vp.verifiableCredential, credOk = c => signed(c, c.proof, keyOf(c.proof.verificationMethod));
    const pubOk = await checkLog(pub.log, true) && await checkLog(pub.whois) && state(pub).service[0].serviceEndpoint.log === 'whois-vh:' + pub.whois[0].parameters.scid
      && vp.holder === pub.did && await signed(vp, vp.proof, keyOf(vp.proof.verificationMethod));
    const vouched = !!by && by.issuer === D.province.did && by.credentialSubject.id === pub.did && await checkLog(D.province.log, true) && await credOk(by);
    // The registry is a plain signed list. It only counts if the province it names signed it.
    const P = D.province, reg = P.registry, regKey = reg.proof.verificationMethod;
    const listed = await checkLog(P.log, true) && reg.publisher === P.did && regKey.startsWith(P.did + '#') && await credOk(reg) && reg.municipalities.some(m => m.did === pub.did);
    const hash = await mh(text);
    const rows = [
      [`The ${name} is who it says it is`, 'Its identity history is intact, and it signed its own record', pubOk],
      [`A province lists the ${name}`, listed ? "Its identity is on the province's signed list" : "It isn't on the list of municipalities", listed],
      [`A province vouches for the ${name}`, vouched ? 'It carries a credential the province signed' : by ? 'It signed its own credential, which proves nothing' : 'Nobody does. This is a demonstration', vouched],
      [`The guide names the ${name}`, 'The same publisher is in every entry', log.every(e => e.state.publisher === pub.did)],
      [`The ${name} lists the guide`, "The guide's identifier is on its signed list", list.issuer === pub.did && await credOk(list) && list.credentialSubject.publishes.some(p => p.log === id)],
      ["The guide's history is intact", 'Every entry is signed and tied to the one before', await checkLog(log)],
      ['This copy is the newest version', "The text's fingerprint matches the last entry", hash === last(log).state.files[0].hash]];
    if (me !== run) return;
    const ok = (...skip) => rows.every((r, i) => r[2] || skip.includes(i)), known = log.some(e => e.state.files?.[0].hash === hash);
    const found = ok() ? 'current' : !by && ok(1, 2) ? 'unknown' : ok(6) && known ? 'replaced' : 'mismatch', right = found === kind;
    const sigNote = noSig ? " This browser can't check the signatures, so only the fingerprints and links were checked." : '';
    $('verdict').innerHTML = RESULT(found, right ? title : 'Something unexpected happened', (right ? say : 'The result of the checks is shown in the list.') + sigNote);
    $('pubName').textContent = demo ? 'Demo publisher' : pub === D.fakeCity ? 'Lookalike city' : 'Stand-in city';
    $('pubSays').textContent = 'A did:webvh identity, with a whois-vh record ' + (vouched ? 'that a stand-in province vouches for' : 'that only it has signed');
    $('links').innerHTML = `<li class="${rows[4][2] ? '' : 'missing'}">${rows[4][2] ? 'lists this guide' : "doesn't list this guide"}</li><li class="${rows[3][2] ? '' : 'missing'}">names its publisher</li>`;
    $('rec').textContent = 'A doc-vh history with ' + log.length + ' entries, the last from ' + new Date(last(log).versionTime).toLocaleDateString('en-CA', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Vancouver'});
    $('copy2').innerHTML = `<div class="vh-sheet" data-theme="light">${MARK}<p class="from">The copy being checked</p><p class="text">${esc(text.trim())}</p></div>`;
    $('checks').innerHTML = rows.map((r, i) => {const c = r[2] ? '' : i < 3 && i && !by ? 'wait' : 'no'; return `<li class="${c}"><i>${{'': '✓', wait: '–', no: '✕'}[c]}</i><div><b>${r[0]}${{'': '', wait: ': not yet', no: ': no'}[c]}</b><span>${r[1]}</span></div></li>`}).join('');
  };
  const drawCases = () => {buttons('cases', CASES.map(c => c[0]), pick, i => {pick = i; drawCases()}); check()};
  drawCases();

  const longDate = t => new Date(t).toLocaleDateString('en-CA', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Vancouver'});
  const DAYS = ['2025-07-08', '2025-10-20'];
  const drawDay = day => {
    buttons('days', ['July 8, 2025', 'October 20, 2025'], DAYS.indexOf(day), i => drawDay(DAYS[i]));
    $('day').value = day;
    // Published entries dated on or before that day, by Vancouver's clock
    const local = t => new Date(t).toLocaleDateString('sv-SE', {timeZone: 'America/Vancouver'});
    const all = D.city.guide.filter(e => e.state.status === 'published'), e = last(all.filter(e => local(e.versionTime) <= day));
    const next = e && all[all.indexOf(e) + 1];
    $('daySays').innerHTML = !e ? RESULT('unknown', 'Nothing published yet', `The first version is dated ${longDate(all[0].versionTime)}.`)
      : RESULT('current', `Version ${e.state.version} was in effect`, `${esc(e.state.notes)}, ${longDate(e.versionTime)}. ${next ? `Replaced on ${longDate(next.versionTime)}.` : 'Nothing newer in the record.'} It is entry ${D.city.guide.indexOf(e) + 1} in the guide file below.`);
  };
  $('day').onchange = e => {if (e.target.value) drawDay(e.target.value)};
  drawDay(DAYS[0]);

  const FILES = [['Guide file', "doc.jsonl, the stand-in city's guide", D.city.guide, 'doc-vh:'], ['Registry file', "The stand-in province's signed list of municipalities", [D.province.registry]], ['Identity file', 'did.jsonl, the stand-in city', D.city.log, ''], ['Whois file', 'whois.jsonl, its list of guides and who vouches for it', D.city.whois, 'whois-vh:']];
  let f = 0, n = 0;
  const drawFile = () => {
    const [, about, log, pre] = FILES[f];
    buttons('files', FILES.map(x => x[0]), f, i => {f = i; n = 0; drawFile()});
    const single = pre === undefined; // the registry is one signed list, with no history
    buttons('entries', (single ? [] : log).map((_, i) => `Entry ${i + 1}`), n, i => {n = i; drawFile()});
    $('fid').innerHTML = single ? `${about}. This is a placeholder, not a proposed format.` : `${about}. Permanent identifier: <span class="vh-identifier">${esc(pre ? pre + log[0].parameters.scid : D.city.did).replace(log[0].parameters.scid, m => `<mark>${m}</mark>`)}</span>`;
    $('raw').textContent = JSON.stringify(log[n], null, 2); $('copied').textContent = '';
    $('copy').onclick = async () => {try {await navigator.clipboard.writeText(log.map(e => JSON.stringify(e) + '\n').join('')); $('copied').textContent = 'Copied'} catch {$('copied').textContent = 'Copying is blocked here'}};
  };
  drawFile();
};
fetch('example.json').then(r => r.json()).then(start).catch(() => {$('verdict').textContent = "The example file didn't load. Try reloading the page."});
}
