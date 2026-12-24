/* Checks on the stand-in organizations behind the globe and the stories. Each one starts from what a person has in hand, or from an
   identity, and follows the addresses it finds there. Every record is fetched and verified when it's asked for. */
const STANDINS = (() => {
const HOME = 'https://vh.jordanforge.ca/', last = a => a[a.length - 1];
// Every record lives on this website. A preview of the site reads its own copy of the file at the same path.
const file = url => {if (!url.startsWith(HOME + 'stand-ins/')) throw new Error('Not an address on this website'); return url.slice(HOME.length)};
const get = async url => {const r = await fetch(file(url)); if (!r.ok) throw new Error(`Nothing at ${url}`); return r.text()};
const getLog = async url => (await get(url)).trim().split('\n').map(l => JSON.parse(l));
const day = t => new Date(t).toLocaleDateString('en-CA', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Vancouver'});

let index;
const orgs = () => index ??= get(HOME + 'stand-ins/index.json').then(t => JSON.parse(t).organizations).catch(e => {index = null; throw e});
const known = async did => Object.entries(await orgs()).find(([, o]) => o.did === did);
// "the testing lab", from "Stand-in testing lab"
const the = o => o ? o.name.replace('Stand-in ', 'the ') : 'an unknown organization', cap = s => s[0].toUpperCase() + s.slice(1);

// did:webvh: the DID says where its history is, and the history has to lead back to the DID
const resolve = async did => {
  const [, method, scid, host, ...path] = did.split(':'), url = `https://${host}/${path.join('/')}/did.jsonl`;
  const log = await getLog(url), doc = last(log).state;
  const ok = method === 'webvh' && log[0].parameters.scid === scid && log.every(e => e.state.id === did) && await VH.checkLog(log, true);
  return {did, url, log, doc, ok};
};
const keyOf = (id, method, use) => id.doc[use].includes(method) ? id.doc.verificationMethod.find(m => m.id === method)?.publicKeyMultibase : null;
const signedBy = async (id, doc, use) => {const key = keyOf(id, doc.proof.verificationMethod, use); return !!key && doc.proof.proofPurpose === use && VH.signed(doc, doc.proof, key)};
// whois-vh: what an organization shows about itself
const whois = async id => {
  const {log: name, src} = id.doc.service.find(s => s.type === 'WhoisVH').serviceEndpoint, url = `${src}/whois.jsonl`, log = await getLog(url), vp = last(log).state;
  const ok = name === 'whois-vh:' + log[0].parameters.scid && log.every(e => e.state.holder === id.did && e.state.verifiableCredential.every(c => c.credentialSubject.id === id.did))
    && await VH.checkLog(log) && await signedBy(id, vp, 'authentication');
  return {url, log, ok, credentials: vp.verifiableCredential};
};
const inDate = c => Date.parse(c.validFrom) <= Date.now() && !(Date.parse(c.validUntil) <= Date.now());
// Does the organization carry a statement signed by this other one?
const vouched = async (id, who, by) => {
  const c = who.credentials.find(c => c.issuer === by && c.type.includes('RecognitionCredential')); if (!c) return null;
  const issuer = await resolve(by); return {issuer, credential: c, ok: who.ok && issuer.ok && inDate(c) && await signedBy(issuer, c, 'assertionMethod')};
};

// The province's own list of what it governs. It's a plain signed list, so it only counts if the province it names signed it.
const onList = async (did, by) => {
  const url = `${HOME}stand-ins/province/municipalities.json`, list = JSON.parse(await get(url)), id = await resolve(by);
  return {url, ok: list.publisher === by && id.ok && await signedBy(id, list, 'assertionMethod') && list.municipalities.some(m => m.did === did)};
};

/* Each check calls row(ok, title, detail, more) as it finishes. more: {url} for the record it read, {idea: true} for a proposal,
   {plain: true} when the title already says what went wrong.
   It ends with {kind, title, body, copy}. */
const FINE = 'Everything checks out';
const checkText = async (copy, {what, via, edit = l => l}, row) => {
  const found = copy.match(/doc-vh:(\S+)\s+(https:\S+)/), log = edit(await getLog(found[2])), end = last(log), id = 'doc-vh:' + found[1];
  const intact = log[0].parameters.scid === found[1] && await VH.checkLog(log);
  row(intact, intact ? `The ${what} has a history, and it's intact` : `The ${what}'s history was altered`, intact ? `${log.length} entries, each signed and tied to the one before` : 'An entry no longer matches its fingerprint or its signature', {url: found[2], plain: !intact});
  const did = log[0].state.publisher, [, org] = await known(did) || [], name = the(org), pub = await resolve(did);
  const same = log.every(e => e.state.publisher === did);
  row(pub.ok && same, `It names ${name} as its publisher`, "We looked up the publisher's identity, and its own history is intact", {url: pub.url});
  const who = await whois(pub), list = who.credentials.find(c => c.type.includes('PublishedDocumentsCredential'));
  const listed = who.ok && !!list && list.issuer === did && await signedBy(pub, list, 'assertionMethod') && list.credentialSubject.publishes.some(p => p.log === id);
  row(listed, `${cap(name)} lists the ${what}`, listed ? 'Its identifier is on the signed list' : "Its identifier isn't on the signed list", {url: who.url, idea: true});
  let backed = true, onIt = true;
  if (via) {
    const by = (await orgs())[via], v = await vouched(pub, who, by.did); backed = !!v?.ok;
    if (via === 'province') {
      const reg = await onList(did, by.did); onIt = reg.ok;
      row(onIt, `${cap(the(by))} lists ${name}`, onIt ? 'Its identity is on the signed list of municipalities' : "Its identity isn't on the signed list of municipalities", {url: reg.url, idea: true});
    }
    row(backed, `${cap(the(by))} recognizes ${name}`, backed ? `For this: ${v.credential.credentialSubject.recognizedFor.toLowerCase()}` : 'No signed statement was found', {url: v?.issuer.url});
  }
  const hash = await VH.mh(copy), at = log.filter(e => e.state.files?.some(f => f.hash === hash)), match = at.length > 0;
  row(match, 'This copy matches the record', match ? 'The fingerprint of the text is in the history' : "The fingerprint of the text isn't anywhere in the history");
  const newest = match && end.state.files.some(f => f.hash === hash), gone = end.state.status === 'withdrawn', live = newest && !gone;
  if (match) row(live, live ? 'Nothing newer is in its record' : gone ? 'It has been withdrawn' : 'A newer version has replaced it', live ? `The newest version there is from ${day(at[0].versionTime)}` : gone ? `On ${day(end.versionTime)}` : `On ${day(end.versionTime)}: ${end.state.notes.toLowerCase()}`, {plain: !live});
  const sound = intact && pub.ok && same && backed && onIt;
  if (sound && listed && live) return {kind: 'current', title: FINE, body: `This copy is what ${name} published, and nothing newer is in the record.`};
  if (sound && listed && match) return {kind: 'replaced', title: gone ? 'Genuine, and since withdrawn' : 'Genuine, and since replaced', body: 'The copy itself looks perfect. Only its history shows what happened afterwards.'};
  if (sound && listed) return {kind: 'mismatch', title: 'This copy was changed', body: `The history belongs to a real record from ${name}, but the words on this copy aren't the ones it recorded.`};
  if (sound) return {kind: 'mismatch', title: `${cap(name)} doesn't list it`, body: 'It has a flawless history of its own and names the right publisher. The missing link back gives it away.'};
  if (!intact) return {kind: 'mismatch', title: 'Someone rewrote the past', body: 'One line in the history was changed after it was signed. The entry no longer matches its own fingerprint.'};
  if (pub.ok && same && listed) return {kind: 'mismatch', title: `Nobody else vouches for ${name}`, body: 'Everything it says about itself agrees, because it wrote all of it. The list it should be on says otherwise.'};
  return {kind: 'mismatch', title: "The records don't agree", body: 'At least one of the checks failed.'};
};
const checkCredential = async (c, {what}, row) => {
  const [, org] = await known(c.issuer) || [], name = the(org), issuer = await resolve(c.issuer);
  row(issuer.ok, `It names ${name} as its issuer`, "We looked up the issuer's identity, and its own history is intact", {url: issuer.url});
  const real = issuer.ok && await signedBy(issuer, c, 'assertionMethod');
  row(real, `${cap(name)} signed the ${what}`, real ? "The signature matches the authority's key" : "The signature doesn't match the authority's key");
  const live = inDate(c); if (real) row(live, live ? "It's still valid" : 'It has run out', `${live ? 'Until' : 'On'} ${day(c.validUntil)}`, {plain: !live});
  if (real && live) return {kind: 'current', title: FINE, body: 'The caregiver carries this certificate and chooses who sees it, so it is signed but not published.'};
  return real ? {kind: 'replaced', title: 'Genuine, but out of date', body: 'The authority did sign it. The dates it signed show that it needs renewing.'}
    : {kind: 'mismatch', title: `${cap(name)} didn't sign it`, body: "Anyone can type an authority's name on a certificate. Signing as the authority takes its key."};
};
const checkCopy = async (step, row) => {
  const json = step.what === 'caregiver certificate', text = await get(`${HOME}stand-ins/copies/${step.copy}.${json ? 'json' : 'txt'}`);
  if (!json) return {...await checkText(text, step, row), copy: text.trim()};
  const c = JSON.parse(text), s = c.credentialSubject;
  return {...await checkCredential(c, step, row), copy: `Example certificate, for demonstration only\n\nTraining: ${s.training}\nHeld by: ${s.heldBy}\nFrom: ${day(c.validFrom)}\nUntil: ${day(c.validUntil)}\n\nIssued by: ${c.issuer}`};
};
const checkVouch = async ({org, by, helper}, row) => {
  const all = await orgs(), me = the(all[org]), them = the(all[by]), id = await resolve(all[org].did);
  row(id.ok, `${cap(me)} is who it says it is`, 'We looked up its identity, and the history is intact', {url: id.url});
  const who = await whois(id); row(who.ok, `${cap(me)} shows who recognizes it`, 'It keeps those statements in a signed record of its own', {url: who.url});
  const v = await vouched(id, who, all[by].did), ok = id.ok && !!v?.ok;
  row(!!v?.ok, `${cap(them)} signed one of them`, v ? `For this: ${v.credential.credentialSubject.recognizedFor.toLowerCase()}` : 'No statement from it was found', {url: v?.issuer.url, idea: true});
  return ok ? {kind: 'current', title: `${cap(them)} recognizes ${me}`, body: `${helper}'s helper can stop here, because it has chosen to rely on ${them}. Someone else could choose a different place to start.`}
    : {kind: 'mismatch', title: "The records don't agree", body: 'At least one of the checks failed.'};
};
const profile = async slug => {
  const org = (await orgs())[slug], id = await resolve(org.did), who = await whois(id), said = who.credentials.filter(c => c.type.includes('RecognitionCredential'));
  const by = await Promise.all(said.map(async c => {const [s, o] = await known(c.issuer) || [], v = await vouched(id, who, c.issuer); return {slug: s, name: o?.name, what: c.credentialSubject.recognizedFor, ok: v.ok}}));
  const list = who.credentials.find(c => c.type.includes('PublishedDocumentsCredential'));
  return {...org, slug, url: id.url, whois: who.url, ok: id.ok && who.ok, entries: id.log.length, since: day(id.log[0].versionTime), by, list: list?.credentialSubject.publishes || []};
};
return {checkCopy, checkVouch, profile, orgs, file, raw: get, log: getLog, day};
})();
