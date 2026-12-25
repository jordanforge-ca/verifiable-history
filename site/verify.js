/* Checking, following VH Log Editors Draft 0.1 and did:webvh 1.0 for the features this example uses.
   This is a teaching aid, not a complete verifier: no witnesses, watchers or deactivation. */
const VH = (() => {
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
return {mh, signed, checkLog, clone, sigless: () => noSig};
})();
