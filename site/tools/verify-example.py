"""Independent check of example.json. Shares no code with the page or the generator.
Run: python3 verify-example.py   (needs the 'cryptography' package)"""
import json, hashlib, copy, pathlib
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
d = json.loads((pathlib.Path(__file__).parent.parent / 'example.json').read_text())
keys = {}
for k in ('demo', 'city', 'province', 'town', 'fakeCity'):
    s = log(d[k]['log'], True); doc = d[k]['log'][-1]['state']; assert s in doc['id'] and doc['id'] == d[k]['did']
    keys[doc['verificationMethod'][0]['id']] = doc['verificationMethod'][0]['publicKeyMultibase']
hashed = lambda e: e['state']['files'][0]['hash']
def check_guide(g, publisher):
    s = log(g['guide']); published = g['guide'][1:]
    assert all(e['state']['publisher'] == publisher for e in g['guide']) and len(published) == len(g['texts'])
    for text, e in zip(g['texts'], published): assert mh(text.encode()) == hashed(e), 'text'
    return 'doc-vh:' + s
def check_publisher(p):
    vp = p['whois'][-1]['state']; assert vp['holder'] == p['did'] and vp['proof']['proofPurpose'] == 'authentication'
    assert p['log'][-1]['state']['service'][0]['serviceEndpoint']['log'] == 'whois-vh:' + log(p['whois'])
    assert sig(bare(vp), vp['proof'], keys[vp['proof']['verificationMethod']])
    for c in vp['verifiableCredential']:
        assert c['credentialSubject']['id'] == p['did'] and c['proof']['verificationMethod'].startswith(c['issuer'] + '#')
        assert sig(bare(c), c['proof'], keys[c['proof']['verificationMethod']])
    own, *vouched = vp['verifiableCredential']; assert own['issuer'] == p['did']
    return [x['log'] for x in own['credentialSubject']['publishes']], [c['issuer'] for c in vouched]
listed, vouched = check_publisher(d['demo']); assert listed == [check_guide(d['demo'], d['demo']['did'])] and vouched == []
listed, vouched = check_publisher(d['city']); assert vouched == [d['province']['did']]
assert listed == [check_guide(g, d['city']['did']) for g in (d['city'], *d['others'])]
assert check_guide(d['fake'], d['city']['did']) not in listed
r = d['province']['registry']; assert r['publisher'] == d['province']['did'] and r['proof']['verificationMethod'].startswith(r['publisher'] + '#')
assert sig(bare(r), r['proof'], keys[r['proof']['verificationMethod']]), 'registry signature'
registered = [m['did'] for m in r['municipalities']]; assert registered == [d['city']['did'], d['town']['did']]
listed, vouched = check_publisher(d['fakeCity']); assert listed == [check_guide(d['fakeCity'], d['fakeCity']['did'])] and vouched == [d['fakeCity']['did']]
assert d['fakeCity']['did'] not in registered and d['demo']['did'] not in registered
in_effect = lambda day: [e for e in d['city']['guide'] if e['state']['status'] == 'published' and e['versionTime'] <= day][-1]['state']['version']
assert in_effect('2025-07-09') == '1' and in_effect('2025-10-21') == '2'
bad = copy.deepcopy(d['city']['guide']); bad[1]['state']['notes'] = 'x'
try: log(bad)
except AssertionError: pass
else: raise SystemExit('tampering was missed')
print("All checks passed: 5 identities, 3 whois records, 6 guides, the two-way links and the registry's signature. The stand-in city is on that registry. Nobody vouches for the demo publisher. "
      "The lookalike is valid by itself but isn't on the stand-in city's list, and the lookalike city isn't on the registry.")
