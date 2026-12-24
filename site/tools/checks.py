"""Checks for the signed records, shared by the two verify scripts. Shares no code with the site or the generators."""
import json, hashlib
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
def enc(b):
    n, s = int.from_bytes(b, 'big'), ''
    while n: n, r = divmod(n, 58); s = A[r] + s
    return '1' * (len(b) - len(b.lstrip(b'\0'))) + s
def dec(s):
    n = 0
    for c in s: n = n * 58 + A.index(c)
    return b'\0' * (len(s) - len(s.lstrip('1'))) + n.to_bytes((n.bit_length() + 7) // 8, 'big')
jcs = lambda o: json.dumps(o, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()
sha = lambda b: hashlib.sha256(b).digest()
mh = lambda b: enc(b'\x12\x20' + sha(b))
def sig(doc, proof, key):
    cfg = {k: v for k, v in proof.items() if k != 'proofValue'}
    try: Ed25519PublicKey.from_public_bytes(dec(key[1:])[2:]).verify(dec(proof['proofValue'][1:]), sha(jcs(cfg)) + sha(jcs(doc))); return True
    except Exception: return False
bare = lambda d: {k: v for k, v in d.items() if k != 'proof'}
def log(es, did=False):
    prev = auth = None; now = ''
    for i, e in enumerate(es):
        b = bare(e); keys = [p['verificationMethod'].split('#')[1] for p in e['proof']]; P = e['parameters']
        if i == 0:
            prev = P['scid']; x = json.loads(json.dumps(b).replace(prev, '{SCID}')); x['versionId'] = '{SCID}' if did else keys[0]
            assert mh(jcs(x)) == prev, 'SCID'
        else: assert did or 'scid' not in P
        n, h = e['versionId'].split('-'); assert int(n) == i + 1 and mh(jcs({**b, 'versionId': prev})) == h, 'hash'
        assert e['versionTime'] > now, 'time'
        if did: assert set(keys) <= set(P['updateKeys']), 'update key'
        if auth: assert all(mh(k.encode()) in auth for k in (P['updateKeys'] if did else keys)), 'committed key'
        assert all(sig(b, p, k) for p, k in zip(e['proof'], keys)), 'signature'
        prev, now, auth = e['versionId'], e['versionTime'], P['nextKeyHashes']
    return es[0]['parameters']['scid']
