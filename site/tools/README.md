# Example data

Two sets of signed records live on the site: the example on "How it's done", and the stand-in organizations behind the globe.

## The example guide

`../example.json` holds the signed records shown on "How it's done". The guide's rules are simplified, in our own words, from public City of Vancouver pages. No record is issued by the City or the Province: `demo` is this website's own demonstration publisher, and `city` and `province` are stand-ins that show what changes when a real publisher signs. The stand-ins' dates follow Sam's story in 2025; the demo publisher's are when it was made. The signing keys are discarded as soon as the file is made.

```sh
npm ci
node make-example.mjs        # makes new records and resolves the DIDs with didwebvh-ts
python3 verify-example.py    # independent check, needs the "cryptography" package
```

The records follow did:webvh 1.0 and the VH Log editors draft 0.1 with its whois-vh and doc-vh examples. Two things are proposals, not part of any specification: the `publisher` property in the guide records, and the `PublishedDocumentsCredential` in the whois record. The stand-in province's registry of municipalities is a plain JSON list with a signature. It shows the idea that an authority publishes a list of what it governs. Its format is a placeholder, because how registries are published and queried is an open question.

## The stand-ins behind the globe

`../stand-ins/` holds eleven stand-in organizations at real addresses under `vh.jordanforge.ca/stand-ins`, so looking up one of their DIDs is a genuine web lookup. None of them is, or speaks for, a real organization, and each one says so by name.

| Path | Contents |
|---|---|
| `index.json` | The organizations: name, place, part and DID |
| `<organization>/did.jsonl` | Its did:webvh identity |
| `<organization>/whois.jsonl` | Its whois-vh record: who recognizes it, and what it publishes |
| `<organization>/<document>/` | A doc-vh history, `doc.jsonl`, and the text of each version |
| `lookalike/` | A sound history that names a lab which never published it |
| `copies/` | What each person on the globe has in hand. `-wrong` is the copy for "Something's wrong" |

```sh
npm ci
node make-standins.mjs        # replaces every stand-in with a new one
python3 verify-standins.py    # independent check, needs the "cryptography" package
```

The signing keys are never written down, so the records can't be extended. Making them again gives every organization a new DID, so do it only when the stories change. The dates follow the stories.

Caregivers' certificates are signed credentials that the caregiver carries, not public histories, because a history on the web is permanent. The credential types and the list of published documents are proposals, not part of any specification.

On a preview or a local server, the page reads its own copy of each file at the same path.
