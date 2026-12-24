# Example data

One set of signed records serves the whole site: the globe, Sam's story and the checker on "How it's done".

`../stand-ins/` holds thirteen stand-in organizations at real addresses under `vh.jordanforge.ca/stand-ins`, so looking up one of their DIDs is a genuine web lookup. None of them is, or speaks for, a real organization, and each one says so by name.

| Path | Contents |
|---|---|
| `index.json` | The organizations: name, place, part and DID |
| `<organization>/did.jsonl` | Its did:webvh identity |
| `<organization>/whois.jsonl` | Its whois-vh record: who recognizes it, and what it publishes |
| `<organization>/<document>/` | A doc-vh history, `doc.jsonl`, and the text of each version |
| `province/municipalities.json` | The province's signed list of the cities it governs |
| `lookalike/` | Sound histories that name a publisher which never listed them |
| `lookalike-city/` | An identity that says it's the city, and vouches for itself |
| `copies/` | What each person has in hand. `-wrong` is the copy for "Something's wrong" on the globe. The four `suite` files are the guide in Sam's story and its lookalikes |

```sh
npm ci
node make-standins.mjs        # replaces every stand-in with a new one
python3 verify-standins.py    # independent check, needs the "cryptography" package
```

The records follow did:webvh 1.0 and the VH Log editors draft 0.1 with its whois-vh and doc-vh examples. The signing keys are never written down, so the records can't be extended. Making them again gives every organization a new DID, so do it only when the stories change. The dates follow the stories. The guide's rules are simplified, in our own words, from public City of Vancouver pages, and nothing here is issued by the City or the Province.

Caregivers' certificates are signed credentials that the caregiver carries, not public histories, because a history on the web is permanent. The credential types, the `publisher` property and the list of published documents are proposals, not part of any specification. The province's list is plain JSON with a signature. Its format is a placeholder, because how registries are published and queried is an open question.

On a preview or a local server, the page reads its own copy of each file at the same path.
