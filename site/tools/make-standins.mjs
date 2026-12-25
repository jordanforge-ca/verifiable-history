// Makes the stand-in organizations behind the globe and "How it's done", published at vh.jordanforge.ca/stand-ins, and the copies of
// documents that Sam, Maya and the others are checking. The keys are created here, used once and thrown away.
import fs from 'node:fs';
import {resolveDIDFromLog} from 'didwebvh-ts';
import {mh, sign, vhLog, org, credential, introduce} from './records.mjs';

const HOST = 'vh.jordanforge.ca', BASE = `https://${HOST}/stand-ins`, OUT = new URL('../stand-ins/', import.meta.url);
const TERM = 'https://vocab.example/';
const terms = Object.fromEntries(['PublishedDocumentsCredential', 'RecognitionCredential', 'TrainingCredential', 'legalName', 'recognizedFor', 'log', 'src', 'title', 'heldBy', 'training'].map(t => [t, TERM + t]));
terms.publishes = {'@id': TERM + 'publishes', '@container': '@set'};

/* ---------- the organizations ---------- */
// name, where it is on the globe, the part it plays, when its identity begins
const ORGS = {
  'city': ['Stand-in city', 'Vancouver', 'Licenses rentals, as the City of Vancouver does', '2025-02-10'],
  'province': ['Stand-in province', 'Victoria', 'Recognizes cities, as the Province of British Columbia does', '2025-02-03'],
  'town': ['Stand-in town', 'British Columbia', "Shares the province's list with the city", '2025-02-10'],
  // It says it is the city, and only it vouches for that
  'lookalike-city': ['Stand-in lookalike city', 'nowhere in particular', 'Pretends to be the city', '2025-10-01'],
  'testing-lab': ['Stand-in testing lab', 'near Chicago', 'Tests heat pumps and vaccine fridges', '2025-01-13'],
  'standards-council': ['Stand-in standards council', 'Ottawa', 'Accredits labs, as the Standards Council of Canada does', '2025-01-06'],
  'plant-health': ['Stand-in plant health service', 'Costa Rica', "Lists organic certifiers, as Costa Rica's plant health service does", '2025-01-20'],
  'coffee-certifier': ['Stand-in coffee certifier', 'Costa Rica', 'Certifies organic farms and co-ops', '2025-01-27'],
  'food-agency': ['Stand-in food inspection agency', 'Ottawa', 'Oversees organic food, as the Canadian Food Inspection Agency does', '2025-01-06'],
  'maple-certifier': ['Stand-in maple certifier', 'Quebec', 'Certifies organic producers', '2025-01-27'],
  'agriculture-ministry': ['Stand-in agriculture ministry', 'Tokyo', "Decides whose organic rules Japan accepts, as Japan's agriculture ministry does", '2025-01-06'],
  'skills-authority': ['Stand-in skills authority', 'Manila', "Certifies training, as the Philippines' skills authority does", '2021-03-01'],
  'health-organization': ['Stand-in health organization', 'Geneva', 'Accredits labs that test vaccine fridges, as the World Health Organization does', '2025-01-06']};
// who recognizes whom, and for what
const RECOGNIZES = [['province', 'city', 'Permits and licences in its area'], ['province', 'town', 'Permits and licences in its area'], ['lookalike-city', 'lookalike-city', 'Permits and licences in its area'], ['standards-council', 'testing-lab', 'Testing the efficiency of heat pumps'], ['health-organization', 'testing-lab', 'Testing vaccine fridges'],
  ['food-agency', 'plant-health', 'Overseeing organic certifiers in its country'], ['plant-health', 'coffee-certifier', 'Certifying organic crops'], ['food-agency', 'maple-certifier', 'Certifying organic products'], ['agriculture-ministry', 'food-agency', 'Overseeing organic certifiers in its country']];

const O = {};
for (const [slug, [, , , day]] of Object.entries(ORGS)) O[slug] = await org(HOST, `${day}T17:00:00Z`, ['stand-ins', slug]);

/* ---------- the documents ---------- */
const files = {}, put = (path, text) => {files[path] = text}, lines = log => log.map(e => JSON.stringify(e) + '\n').join('');
// The text names its own history, so whoever has a copy can start from there
const page = (kind, by, title, body) => (scid, src) => `Example ${kind}, signed by a ${ORGS[by][0].toLowerCase()}\nFor demonstration only\n\n${title}\n\n${body}\n\nVerifiable history: doc-vh:${scid}\n${src}/doc.jsonl\n`;
// versions: [{at, body, status, notes}]. A version with no body repeats the one before with a new status.
const publish = async (by, slug, kind, title, versions, folder = by) => {
  const src = `${BASE}/${folder}/${slug}`, start = new Date(Date.parse(versions[0].at) - 3e5).toISOString().replace('.000', '');
  let n = 0; const numbered = versions.map(v => ({...v, n: v.body ? ++n : n})), bodyOf = v => numbered.find(w => w.n === v.n).body;
  const text = (v, scid) => page(kind, by, title, bodyOf(v))(scid, src);
  const {scid, log} = await vhLog([{time: start, state: () => ({version: '1', status: 'draft', title, publisher: O[by].did, notes: 'Record created'})},
    ...numbered.map(v => ({time: v.at, state: s => ({version: String(v.n), status: v.status || 'published', title, publisher: O[by].did,
      files: [{hash: mh(text(v, s)), mediaType: 'text/plain', urls: [`${src}/v${v.n}.txt`]}], notes: v.notes})}))]);
  const texts = numbered.filter(v => v.body).map(v => text(v, scid));
  put(`${folder}/${slug}/doc.jsonl`, lines(log)); texts.forEach((t, i) => put(`${folder}/${slug}/v${i + 1}.txt`, t));
  return {by, title, src, scid, texts, first: versions[0].at};
};
const once = (at, body) => [{at, body, notes: 'First published'}];

const heatPump = await publish('testing-lab', 'heat-pump', 'certificate', 'Efficiency certificate: heat pump, model HP-12',
  once('2025-03-04T18:00:00Z', 'Tested: one wall-mounted heat pump, model HP-12\nResult: meets the efficiency standard for homes'));
const fridge = await publish('testing-lab', 'vaccine-fridge', 'certificate', 'Test certificate: vaccine fridge, model VF-60',
  once('2025-06-10T18:00:00Z', 'Tested: one vaccine fridge, model VF-60, 60 litres\nResult: keeps vaccines between 2 and 8 degrees'));
const licence = await publish('city', 'rental-licence', 'licence', 'Business licence: long-term rental',
  once('2026-02-10T18:00:00Z', 'Address: basement suite, 100 Example Street\nLicensed for: renting out long term'));
const coffee = await publish('coffee-certifier', 'coffee-spring', 'certificate', 'Organic certificate: green coffee, spring harvest',
  once('2026-03-12T16:00:00Z', 'Holder: an example coffee co-op\nCovers: green coffee, spring harvest 2026'));
const withdrawn = await publish('coffee-certifier', 'coffee-hillside', 'certificate', 'Organic certificate: green coffee, hillside farms',
  [...once('2026-03-12T16:30:00Z', 'Holder: an example coffee co-op\nCovers: green coffee, hillside farms, 2026'), {at: '2026-10-08T16:00:00Z', status: 'withdrawn', notes: 'Withdrawn by the certifier'}]);
const syrup = await publish('maple-certifier', 'maple-syrup', 'certificate', 'Organic certificate: maple products',
  once('2026-04-20T15:00:00Z', 'Holder: an example sugar bush\nCovers: maple syrup, maple sugar'));
const dropped = await publish('maple-certifier', 'maple-valley', 'certificate', 'Organic certificate: maple products, valley farm',
  [...once('2026-04-20T15:30:00Z', 'Holder: an example valley farm\nCovers: maple syrup, maple sugar'), {at: '2026-09-15T15:00:00Z', body: 'Holder: an example valley farm\nCovers: maple sugar', notes: 'Maple syrup is no longer covered'}]);
const importGuide = await publish('food-agency', 'import-organic', 'guide', 'Import organic food',
  once('2025-04-01T15:00:00Z', 'You bring\n- An organic certificate from a certifier that is recognized where the food was made\n\nYou get\n- Food you can sell as organic'));
const storageGuide = await publish('health-organization', 'vaccine-storage', 'guide', 'Store vaccines safely',
  once('2025-04-01T09:00:00Z', 'You need\n- A fridge that a recognized lab has tested\n- A record of its temperature, twice a day'));
// A history that is sound by itself and names the lab, which knows nothing about it
const lookalike = await publish('testing-lab', 'heat-pump', 'certificate', 'Efficiency certificate: heat pump, model HP-99',
  once('2026-05-02T18:00:00Z', 'Tested: one wall-mounted heat pump, model HP-99\nResult: meets the efficiency standard for homes'), 'lookalike');

/* The city's guide, for "How it's done". Its rules are simplified, in our own words, from public City of Vancouver pages, and its dates
   follow a real change: Building By-law 14343 took effect on September 15, 2025. */
const suite = (rules, cost = '') => `You bring
- Proof that you own the home
- Floor and site plans, drawn to scale

You get
- A building permit for the suite
- A legal suite, once it passes the final inspection
${cost}
Where this leads
- Renting it out long term: you need a business licence
- Family moving in: no licence needed
- Short stays: only if the suite itself is where you live

The rules your plans must meet
${rules}`;
const TITLE = 'Create or legalize a suite in your home', RULES = '- Building By-law 14343, if your complete application came in on or after September 15, 2025\n- Building By-law 12511, if it came in before that';
const FEE = '\nYou pay\n- A $450 express fee, before you apply\n';
const suiteGuide = await publish('city', 'suite', 'guide', TITLE,
  [...once('2025-03-03T17:15:00Z', suite('- Building By-law 12511, from 2019')), {at: '2025-09-15T07:00:00Z', body: suite(RULES), notes: 'Building By-law 14343 takes effect'}]);
const fakeGuide = await publish('city', 'suite', 'guide', TITLE, once('2025-10-02T03:35:00Z', suite(RULES, FEE)), 'lookalike');
const fakeCityGuide = await publish('lookalike-city', 'suite', 'guide', TITLE, once('2025-10-02T04:10:00Z', suite(RULES, FEE)));
const DOCS = [suiteGuide, fakeCityGuide, heatPump, fridge, licence, coffee, withdrawn, syrup, dropped, importGuide, storageGuide];

/* ---------- certificates people carry ----------
   A public history would put someone's training on the web for good. The authority signs a credential instead, and
   the caregiver decides who sees it. */
const training = (from, until) => credential(O['skills-authority'], null, 'TrainingCredential', {heldBy: 'An example caregiver', training: 'Caregiving'}, `${from}T02:00:00Z`, terms, {validUntil: `${until}T02:00:00Z`});
const trained = await training('2024-05-20', '2029-05-20'), expired = await training('2021-06-14', '2026-06-14');
// Names the authority as its issuer, but someone else's key signed it
const {proof, ...claims} = trained;
const forged = {...claims, proof: await sign(claims, (await org(HOST, '2026-01-05T17:00:00Z', ['stand-ins', 'nobody'])).own, proof.verificationMethod, proof.created, 'assertionMethod')};

/* ---------- identities, and what each organization says about itself ---------- */
const DAY = 864e5, after = (t, ms) => new Date(Date.parse(t) + ms).toISOString().replace('.000', '');
for (const [slug, [name, , , day]] of Object.entries(ORGS)) {
  const me = O[slug], begun = `${day}T17:00:00Z`;
  const vouched = await Promise.all(RECOGNIZES.filter(r => r[1] === slug).map(([by, , what]) => credential(O[by], me, 'RecognitionCredential', {legalName: name.replace('lookalike ', ''), recognizedFor: what}, by === 'lookalike-city' ? '2025-10-01T17:30:00Z' : '2025-02-11T17:00:00Z', terms)));
  const mine = DOCS.filter(d => d.by === slug).sort((a, b) => a.first < b.first ? -1 : 1), shown = [{time: after(begun, slug === 'lookalike-city' ? 36e5 : 14 * DAY), credentials: vouched}];
  // The day after it publishes something new, it presents the list of everything it has published so far
  for (const day of new Set(mine.map(d => d.first.slice(0, 10)))) {
    const so = mine.filter(d => d.first.slice(0, 10) <= day), T = after(so.at(-1).first, DAY);
    shown.push({time: T, credentials: [await credential(me, me, 'PublishedDocumentsCredential', {publishes: so.map(d => ({log: `doc-vh:${d.scid}`, title: d.title, src: d.src}))}, T, terms), ...vouched]});
  }
  const {log, whois} = await introduce(me, `${BASE}/${slug}`, shown, after(begun, 15 * DAY));
  const r = await resolveDIDFromLog(log); if (r.didDocument?.id !== me.did) throw new Error(`${slug} doesn't resolve`);
  put(`${slug}/did.jsonl`, lines(log)); put(`${slug}/whois.jsonl`, lines(whois));
}

// The province's list of what it governs. How a list like this is published is an open question, so this is only JSON with
// a signature, not a proposed format.
const listed = {title: 'Municipalities', note: 'For demonstration only. The format is not a proposal.', publisher: O.province.did, updated: '2025-02-11T18:00:00Z',
  municipalities: ['city', 'town'].map(s => ({legalName: ORGS[s][0], did: O[s].did}))};
put('province/municipalities.json', JSON.stringify({...listed, proof: await sign(listed, O.province.own, `${O.province.did}#key-1`, listed.updated, 'assertionMethod')}, null, 2) + '\n');

/* ---------- the copies in people's hands ---------- */
const change = (text, a, b) => {if (!text.includes(a)) throw new Error(a); return text.replace(a, b)};
const COPIES = {'suite': suiteGuide.texts[1], 'suite-july': suiteGuide.texts[0], 'suite-lookalike': fakeGuide.texts[0], 'suite-city': fakeCityGuide.texts[0], 'sam': heatPump.texts[0], 'sam-wrong': lookalike.texts[0], 'maya': coffee.texts[0], 'maya-wrong': withdrawn.texts[0], 'maya-guide': importGuide.texts[0], 'lena': licence.texts[0], 'lena-wrong': change(licence.texts[0], '100 Example', '180 Example'),
  'amina': fridge.texts[0], 'amina-wrong': change(change(fridge.texts[0], 'VF-60, 60 litres', 'VF-90, 90 litres'), 'model VF-60', 'model VF-90'), 'amina-guide': storageGuide.texts[0], 'yuki': syrup.texts[0], 'yuki-wrong': dropped.texts[0]};
for (const [k, t] of Object.entries(COPIES)) put(`copies/${k}.txt`, t);
for (const [k, c] of Object.entries({'dana': trained, 'dana-wrong': expired, 'giulia': trained, 'giulia-wrong': forged})) put(`copies/${k}.json`, JSON.stringify(c, null, 2) + '\n');
put('index.json', JSON.stringify({note: 'Stand-ins for demonstration. None of them is, or speaks for, a real organization.', organizations: Object.fromEntries(Object.entries(ORGS).map(([slug, [name, place, part]]) => [slug, {name, place, part, did: O[slug].did}]))}, null, 1) + '\n');

fs.rmSync(OUT, {recursive: true, force: true});
for (const [path, text] of Object.entries(files)) {const f = new URL(path, OUT); fs.mkdirSync(new URL('.', f), {recursive: true}); fs.writeFileSync(f, text)}
console.log(`${Object.keys(ORGS).length} organizations, ${DOCS.length} documents, ${Object.keys(files).length} files`);
