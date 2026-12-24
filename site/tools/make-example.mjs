// Makes the signed example behind the website: did:webvh, whois-vh and doc-vh logs.
// The keys are created here, used once and thrown away.
import {createHash, webcrypto as wc} from 'node:crypto';
import fs from 'node:fs';
import {createDID, updateDID, resolveDIDFromLog, deriveNextKeyHash, prepareDataForSigning, defaultVerifier as verifier} from 'didwebvh-ts';

const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58 = b => {let n = BigInt('0x' + Buffer.from(b).toString('hex')), s = ''; while (n) {s = A[Number(n % 58n)] + s; n /= 58n} return '1'.repeat([...b].findIndex(x => x)) + s};
const sha = b => createHash('sha256').update(b).digest();
const mh = s => b58(Buffer.concat([Buffer.from([18, 32]), sha(s)]));
const jcs = v => Array.isArray(v) ? '[' + v.map(jcs) + ']' : v && typeof v == 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcs(v[k])) + '}' : JSON.stringify(v);
const newKey = async () => {const k = await wc.subtle.generateKey('Ed25519', true, ['sign', 'verify']); return {k, m: 'z' + b58(Buffer.concat([Buffer.from([0xed, 1]), Buffer.from(await wc.subtle.exportKey('raw', k.publicKey))]))}};
const raw = async (key, bytes) => 'z' + b58(Buffer.from(await wc.subtle.sign('Ed25519', key.k.privateKey, bytes)));

// Data Integrity proof, eddsa-jcs-2022. A document with an @context carries it into the proof.
const sign = async (doc, key, method, created, proofPurpose) => {
  const proof = {type: 'DataIntegrityProof', cryptosuite: 'eddsa-jcs-2022', verificationMethod: method, created, proofPurpose};
  if (doc['@context']) proof['@context'] = doc['@context'];
  return {...proof, proofValue: await raw(key, Buffer.concat([sha(jcs(proof)), sha(jcs(doc))]))};
};
const signer = key => ({getVerificationMethodId: () => `did:key:${key.m}#${key.m}`,
  sign: async ({document, proof}) => ({proofValue: await raw(key, await prepareDataForSigning(document, proof))})});

// A VH Log. entries: [{time, state(scid)}]
const vhLog = async entries => {
  const keys = await Promise.all([...entries, 0].map(newKey)), log = []; let scid;
  for (const [i, {time, state}] of entries.entries()) {
    const nextKeyHashes = [mh(keys[i + 1].m)];
    let e = {versionId: i ? log[i - 1].versionId : keys[0].m, versionTime: time,
      parameters: i ? {nextKeyHashes} : {specVersion: 'vh-log:1.0', scid: '{SCID}', nextKeyHashes}, state: state(scid)};
    if (!i) {scid = mh(jcs(e)); e = JSON.parse(JSON.stringify(e).replaceAll('{SCID}', scid)); e.versionId = scid}
    e.versionId = `${i + 1}-${mh(jcs(e))}`;
    e.proof = [await sign(e, keys[i], `did:key:${keys[i].m}#${keys[i].m}`, time, 'assertionMethod')];
    log.push(e);
  }
  return {scid, log};
};

const org = async (address, created) => {
  const update = [await newKey(), await newKey(), await newKey()], own = await newKey();
  const didDocument = {'@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/security/multikey/v1'], id: '{DID}',
    verificationMethod: [{id: '{DID}#key-1', type: 'Multikey', controller: '{DID}', publicKeyMultibase: own.m}],
    authentication: ['{DID}#key-1'], assertionMethod: ['{DID}#key-1']};
  const r = await createDID({address, signer: signer(update[0]), updateKeys: [update[0].m], nextKeyHashes: [await deriveNextKeyHash(update[1].m)], didDocument, created, verifier});
  return {...r, update, own};
};

// Everything is signed by made-up identities. The guide's rules come from public City of Vancouver pages, in our own
// words, and nothing here is issued by the City or the Province. "city" and "province" are stand-ins that show what
// changes when a real publisher signs its own guide. Their dates follow the story, which turns on a real change of rules:
// Building By-law 14343 took effect on September 15, 2025, and permits applied for before then stay under By-law 12511.
const demo = await org('demo.example', '2026-12-24T16:00:00Z');
const province = await org('province.example', '2025-02-10T17:00:00Z');
const city = await org('city.example', '2025-02-10T17:05:00Z');
const town = await org('town.example', '2025-02-10T17:06:00Z');
const fakeCity = await org('city-services.example', '2025-10-01T03:00:00Z');

const suite = (head, rules) => (scid, site) => `${head}

Create or legalize a suite in your home
For Vancouver homeowners adding a suite, or making an existing one legal.

You bring
- Proof that you own the home
- Floor and site plans, drawn to scale

You get
- A building permit for the suite
- A legal suite, once it passes the final inspection

Where this leads
- Renting it out long term: you need a business licence
- Family moving in: no licence needed
- Short stays: only if the suite itself is where you live

The rules your plans must meet
${rules}

Verifiable history: doc-vh:${scid}
${site}
`;
const OURS = 'Example guide, based on public City of Vancouver information\nNot published by the City';
const STAND_IN = 'Example guide, signed by a stand-in for a city\nFor demonstration only';
const LOOKALIKE = 'Example of a lookalike guide\nFor demonstration only';

const BYLAW_2019 = '- Building By-law 12511, from 2019';
const BYLAW_2025 = '- Building By-law 14343, if your complete application came in on or after September 15, 2025\n- Building By-law 12511, if it came in before that';

// Entry 1 fixes the identifier, so the published text can include it from entry 2 on.
const guide = async (by, title, src, start, versions) => {
  const state = (version, status, notes, files) => ({version, status, title, publisher: by.did, ...(files && {files}), notes});
  const text = (v, scid) => v[1](scid, `${src}/doc.jsonl`);
  const {scid, log} = await vhLog([{time: start, state: () => state('1', 'draft', 'Record created')},
    ...versions.map((v, i) => ({time: v[0], state: s => state(String(i + 1), 'published', v[2],
      [{hash: mh(text(v, s)), mediaType: 'text/plain', urls: [`${src}/v${i + 1}.txt`]}])}))]);
  return {title, src, scid, log, texts: versions.map(v => text(v, scid))};
};
const TITLE = 'Create or legalize a suite in your home';
const small = (title, bring, get) => () => `${STAND_IN}\n\n${title}\n\nYou bring\n- ${bring}\n\nYou get\n- ${get}\n`;
const one = (title, slug, bring, get) => guide(city, title, `https://city.example/guides/${slug}`, '2025-03-03T17:20:00Z', [['2025-03-03T17:25:00Z', small(title, bring, get), 'First published']]);

const ours = await guide(demo, TITLE, 'https://demo.example/guides/suite', '2026-12-24T16:10:00Z', [['2026-12-24T16:15:00Z', suite(OURS, BYLAW_2025), 'First published']]);
const main = await guide(city, TITLE, 'https://city.example/guides/suite', '2025-03-03T17:10:00Z',
  [['2025-03-03T17:15:00Z', suite(STAND_IN, BYLAW_2019), 'First published'], ['2025-09-15T07:00:00Z', suite(STAND_IN, BYLAW_2025), 'Building By-law 14343 takes effect']]);
const others = [await one('Book suite inspections', 'inspections', 'Your building permit', 'A record that the suite passed its final inspection'),
  await one('Rent out a suite long term', 'long-term-rental', 'A legal suite', 'A business licence for long-term rental')];
// It names the stand-in city as its publisher and is a valid log by itself.
const fake = await guide(city, TITLE, 'https://city-suites.example/guides/suite', '2025-10-02T03:30:00Z', [['2025-10-02T03:35:00Z', suite(LOOKALIKE, BYLAW_2025), 'First published']]);
// A lookalike identity, with its own guide and its own word that it is the city. Only the province's list gives it away.
const fakeCityGuide = await guide(fakeCity, TITLE, 'https://city-services.example/guides/suite', '2025-10-01T03:05:00Z', [['2025-10-01T03:10:00Z', suite(LOOKALIKE, BYLAW_2025), 'First published']]);
// The province's list of municipalities and their DIDs. How such a registry is published is an open question, so this is
// only a JSON list with a signature, not a proposed format.
const list = {title: 'Municipalities', note: 'Signed by a stand-in for a province. For demonstration only. The format is not a proposal.', publisher: province.did, updated: '2025-02-11T18:00:00Z',
  municipalities: [{legalName: 'Stand-in city', did: city.did}, {legalName: 'Stand-in town', did: town.did}]};
const registry = {...list, proof: await sign(list, province.own, `${province.did}#key-1`, list.updated, 'assertionMethod')};

const VC = 'https://www.w3.org/ns/credentials/v2';
const terms = {PublishedDocumentsCredential: 'https://vocab.example/PublishedDocumentsCredential', MunicipalityCredential: 'https://vocab.example/MunicipalityCredential',
  legalName: 'https://vocab.example/legalName', publishes: {'@id': 'https://vocab.example/publishes', '@container': '@set'}, log: 'https://vocab.example/log', src: 'https://vocab.example/src', title: 'https://vocab.example/title'};
const credential = async (by, about, type, claim, T) => {
  const c = {'@context': [VC, terms], type: ['VerifiableCredential', type], issuer: by.did, validFrom: T, credentialSubject: {id: about.did, ...claim}};
  return {...c, proof: await sign(c, by.own, `${by.did}#key-1`, T, 'assertionMethod')};
};
// A publisher's whois-vh log, holding its own list and any credentials about it, and its DID updated to point there.
const introduce = async (who, address, T, updated, guides, vouched = []) => {
  const list = await credential(who, who, 'PublishedDocumentsCredential', {publishes: guides.map(g => ({log: `doc-vh:${g.scid}`, title: g.title, src: g.src}))}, T);
  const vp = {'@context': [VC], type: ['VerifiablePresentation'], holder: who.did, verifiableCredential: [list, ...vouched]};
  vp.proof = await sign(vp, who.own, `${who.did}#key-1`, T, 'authentication');
  const whois = await vhLog([{time: T, state: () => vp}]);
  const didDocument = {...who.doc, service: [{id: `${who.did}#whois-vh`, type: 'WhoisVH', serviceEndpoint: {log: `whois-vh:${whois.scid}`, src: `https://${address}/whois`}}]};
  const {log} = await updateDID({log: who.log, signer: signer(who.update[1]), updateKeys: [who.update[1].m], nextKeyHashes: [await deriveNextKeyHash(who.update[2].m)], didDocument, verifier, updated});
  return {did: who.did, log, whois: whois.log};
};

const texts = g => g.texts;
const out = {
  demo: {...await introduce(demo, 'demo.example', '2026-12-24T17:00:00Z', '2026-12-24T17:10:00Z', [ours]), guide: ours.log, texts: texts(ours)},
  city: {...await introduce(city, 'city.example', '2025-03-03T18:00:00Z', '2025-03-03T18:10:00Z', [main, ...others], [await credential(province, city, 'MunicipalityCredential', {legalName: 'Stand-in city'}, '2025-02-11T17:00:00Z')]), guide: main.log, texts: texts(main)},
  province: {did: province.did, log: province.log, registry},
  town: {did: town.did, log: town.log},
  fakeCity: {...await introduce(fakeCity, 'city-services.example', '2025-10-01T03:20:00Z', '2025-10-01T03:30:00Z', [fakeCityGuide], [await credential(fakeCity, fakeCity, 'MunicipalityCredential', {legalName: 'Stand-in city'}, '2025-10-01T03:15:00Z')]), guide: fakeCityGuide.log, texts: texts(fakeCityGuide)},
  others: others.map(g => ({guide: g.log, texts: texts(g)})), fake: {guide: fake.log, texts: texts(fake)}};
for (const k of ['demo', 'city', 'province', 'town', 'fakeCity']) {
  const r = await resolveDIDFromLog(out[k].log);
  console.log(k, r.didDocument?.id, r.didDocument?.service?.map(s => s.type));
  if (!r.didDocument) process.exit(1);
}
fs.writeFileSync(new URL('../example.json', import.meta.url), JSON.stringify(out, null, 1));
