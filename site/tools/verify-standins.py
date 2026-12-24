"""Independent check of the stand-ins behind the globe and the stories. Shares no code with the site or the generators.
Run: python3 verify-standins.py   (needs the 'cryptography' package)"""
import json, pathlib, re
from checks import mh, sig, bare, log
ROOT, BASE = pathlib.Path(__file__).resolve().parent.parent / 'stand-ins', 'https://vh.jordanforge.ca/stand-ins/'
lines = lambda p: [json.loads(l) for l in (ROOT / p).read_text().splitlines()]
path = lambda url: url.removeprefix(BASE)
index = json.loads((ROOT / 'index.json').read_text())['organizations']
keys, who, published, recognized = {}, {}, {}, {}
for slug, o in index.items():
    assert o['name'].startswith('Stand-in'), 'a name that could be mistaken for a real one'
    _, method, scid, host, *rest = o['did'].split(':'); assert method == 'webvh' and rest == ['stand-ins', slug] and host == 'vh.jordanforge.ca'
    es = lines(f'{slug}/did.jsonl'); assert log(es, True) == scid and all(e['state']['id'] == o['did'] for e in es)
    keys[f"{o['did']}#key-1"] = es[-1]['state']['verificationMethod'][0]['publicKeyMultibase']; who[o['did']] = slug
ok = lambda d, use: d['proof']['proofPurpose'] == use and sig(bare(d), d['proof'], keys[d['proof']['verificationMethod']])
for did, slug in who.items():
    service = lines(f'{slug}/did.jsonl')[-1]['state']['service'][0]['serviceEndpoint']; assert service['src'] == BASE + slug
    es = lines(f'{slug}/whois.jsonl'); assert service['log'] == 'whois-vh:' + log(es)
    for e in es:
        vp = e['state']; assert vp['holder'] == did and vp['proof']['verificationMethod'].startswith(did + '#') and ok(vp, 'authentication')
        for c in vp['verifiableCredential']:
            assert c['credentialSubject']['id'] == did and c['proof']['verificationMethod'].startswith(c['issuer'] + '#') and ok(c, 'assertionMethod')
    for c in vp['verifiableCredential']:
        if 'RecognitionCredential' in c['type']: recognized.setdefault(slug, set()).add(who[c['issuer']])
        else: assert c['issuer'] == did; published[slug] = {x['log']: x['src'] for x in c['credentialSubject']['publishes']}
def history(p):
    es = lines(p); ident = 'doc-vh:' + log(es); by = {e['state']['publisher'] for e in es}; assert len(by) == 1
    for e in es[1:]:
        for f in e['state']['files']: assert mh((ROOT / path(f['urls'][0])).read_bytes()) == f['hash'], 'text'
    return ident, who[by.pop()], es
for slug, docs in published.items():
    for ident, src in docs.items(): assert history(path(src) + '/doc.jsonl')[:2] == (ident, slug)
def judge(name):
    """What a careful helper should find, starting from nothing but the copy."""
    f = ROOT / 'copies' / f'{name}.json'
    if f.exists():
        c = json.loads(f.read_text()); assert c['proof']['verificationMethod'].startswith(c['issuer'] + '#')
        return 'forged' if not ok(c, 'assertionMethod') else 'expired' if c['validUntil'] < '2026-12-24' else 'good'
    raw = (ROOT / 'copies' / f'{name}.txt').read_bytes(); said, url = re.search(r'(doc-vh:\S+)\s+(\S+)', raw.decode()).groups()
    ident, slug, es = history(path(url)); assert ident == said
    if ident not in published[slug]: return 'unlisted'
    has = [mh(raw) in [f['hash'] for f in e['state'].get('files', [])] for e in es]
    return 'altered' if not any(has) else 'replaced' if not has[-1] else es[-1]['state']['status'].replace('published', 'good')
registry = json.loads((ROOT / 'province/municipalities.json').read_text())
assert registry['proof']['verificationMethod'].startswith(registry['publisher'] + '#') and who[registry['publisher']] == 'province' and ok(registry, 'assertionMethod')
assert [who[m['did']] for m in registry['municipalities']] == ['city', 'town'], 'registry'
guide = history('city/suite/doc.jsonl')[2]
in_effect = lambda day: [e for e in guide if e['state']['status'] == 'published' and e['versionTime'] <= day][-1]['state']['version']
assert in_effect('2025-07-09') == '1' and in_effect('2025-10-21') == '2'
guide[1]['state']['notes'] = 'x'
try: log(guide)
except AssertionError: pass
else: raise SystemExit('tampering was missed')
EXPECTED = {'suite': 'good', 'suite-july': 'replaced', 'suite-lookalike': 'unlisted', 'suite-city': 'good', 'sam': 'good', 'sam-wrong': 'unlisted', 'maya': 'good', 'maya-wrong': 'withdrawn', 'maya-guide': 'good', 'dana': 'good', 'dana-wrong': 'expired', 'lena': 'good', 'lena-wrong': 'altered',
  'giulia': 'good', 'giulia-wrong': 'forged', 'amina': 'good', 'amina-wrong': 'altered', 'amina-guide': 'good', 'yuki': 'good', 'yuki-wrong': 'replaced'}
found = {f.stem: judge(f.stem) for f in (ROOT / 'copies').iterdir()}; assert found == EXPECTED, found
assert recognized == {'city': {'province'}, 'town': {'province'}, 'lookalike-city': {'lookalike-city'}, 'testing-lab': {'standards-council', 'health-organization'}, 'plant-health': {'food-agency'}, 'coffee-certifier': {'plant-health'}, 'maple-certifier': {'food-agency'}, 'food-agency': {'agriculture-ministry'}}, recognized
print(f"All checks passed: {len(index)} identities, {sum(map(len, published.values()))} published documents and {len(found)} copies, each with the result the site should show. The lookalike city is sound by itself, and isn't on the province's list.")
