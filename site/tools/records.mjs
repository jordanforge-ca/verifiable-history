// Shared by the two generators: keys, proofs, VH Log histories, did:webvh identities and credentials.
// Keys only ever live in memory. Nothing here writes one out.
import {createHash, webcrypto as wc} from 'node:crypto';
import {createDID, updateDID, deriveNextKeyHash, prepareDataForSigning, defaultVerifier as verifier} from 'didwebvh-ts';

const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58 = b => {let n = BigInt('0x' + Buffer.from(b).toString('hex')), s = ''; while (n) {s = A[Number(n % 58n)] + s; n /= 58n} return '1'.repeat([...b].findIndex(x => x)) + s};
const sha = b => createHash('sha256').update(b).digest();
export const mh = s => b58(Buffer.concat([Buffer.from([18, 32]), sha(s)]));
const jcs = v => Array.isArray(v) ? '[' + v.map(jcs) + ']' : v && typeof v == 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + jcs(v[k])) + '}' : JSON.stringify(v);
const newKey = async () => {const k = await wc.subtle.generateKey('Ed25519', true, ['sign', 'verify']); return {k, m: 'z' + b58(Buffer.concat([Buffer.from([0xed, 1]), Buffer.from(await wc.subtle.exportKey('raw', k.publicKey))]))}};
const raw = async (key, bytes) => 'z' + b58(Buffer.from(await wc.subtle.sign('Ed25519', key.k.privateKey, bytes)));

// Data Integrity proof, eddsa-jcs-2022. A document with an @context carries it into the proof.
export const sign = async (doc, key, method, created, proofPurpose) => {
  const proof = {type: 'DataIntegrityProof', cryptosuite: 'eddsa-jcs-2022', verificationMethod: method, created, proofPurpose};
  if (doc['@context']) proof['@context'] = doc['@context'];
  return {...proof, proofValue: await raw(key, Buffer.concat([sha(jcs(proof)), sha(jcs(doc))]))};
};
const signer = key => ({getVerificationMethodId: () => `did:key:${key.m}#${key.m}`,
  sign: async ({document, proof}) => ({proofValue: await raw(key, await prepareDataForSigning(document, proof))})});

// A VH Log. entries: [{time, state(scid)}]
export const vhLog = async entries => {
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

export const org = async (address, created, paths) => {
  const update = [await newKey(), await newKey(), await newKey()], own = await newKey();
  const didDocument = {'@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/security/multikey/v1'], id: '{DID}',
    verificationMethod: [{id: '{DID}#key-1', type: 'Multikey', controller: '{DID}', publicKeyMultibase: own.m}],
    authentication: ['{DID}#key-1'], assertionMethod: ['{DID}#key-1']};
  const r = await createDID({address, paths, signer: signer(update[0]), updateKeys: [update[0].m], nextKeyHashes: [await deriveNextKeyHash(update[1].m)], didDocument, created, verifier});
  return {...r, update, own};
};


const VC = 'https://www.w3.org/ns/credentials/v2';
// about: the identity it describes, or null for a person, who needs none here.
// terms: what the made-up words in the credential mean, added to its @context
export const credential = async (by, about, type, claim, T, terms, more = {}) => {
  const c = {'@context': [VC, terms], type: ['VerifiableCredential', type], issuer: by.did, validFrom: T, ...more, credentialSubject: {...(about && {id: about.did}), ...claim}};
  return {...c, proof: await sign(c, by.own, `${by.did}#key-1`, T, 'assertionMethod')};
};
// A whois-vh log and the DID updated to point to it. presentations: [{time, credentials}]
export const introduce = async (who, src, presentations, updated) => {
  const states = await Promise.all(presentations.map(async ({time, credentials}) => {
    const vp = {'@context': [VC], type: ['VerifiablePresentation'], holder: who.did, verifiableCredential: credentials};
    vp.proof = await sign(vp, who.own, `${who.did}#key-1`, time, 'authentication');
    return {time, state: () => vp};
  }));
  const whois = await vhLog(states);
  const didDocument = {...who.doc, service: [{id: `${who.did}#whois-vh`, type: 'WhoisVH', serviceEndpoint: {log: `whois-vh:${whois.scid}`, src}}]};
  const {log} = await updateDID({log: who.log, signer: signer(who.update[1]), updateKeys: [who.update[1].m], nextKeyHashes: [await deriveNextKeyHash(who.update[2].m)], didDocument, verifier, updated});
  return {did: who.did, log, whois: whois.log};
};
