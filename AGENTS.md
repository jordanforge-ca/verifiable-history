# Guidance for agents

This repository holds a website and design system that explain Verifiable History, a family of specifications developed at the Decentralized Identity Foundation (DIF). It explains the specifications and does not define them.

## Where things go

- `site/`: the website, plain HTML, CSS and JavaScript with no build step. Only this folder is published, so everything a page loads must be inside it.
- `design/system/`: the single source for look and feel. Its `README.md` has the rules for logo, colour, type and wording. Read it before any visual or writing work.
- `design/studies/`: how the logo got here. This is a record. Add to it, but don't redraw or regenerate what is there.

Logo C2 is the current beta candidate. Use the files in `design/system/`, not the ones in `design/studies/`. When the design system changes, copy the changed files into `site/assets/` in the same pull request. Never edit the copies on their own.

## How the website is put together

- `index.html` is the globe and the short stories. The words on the globe are its controls. Dragging turns the globe, and lines and dots can be clicked too, with a named button for each. It is the only place the web of trust is drawn.
- `sam.html`, `maya.html` and `dana.html` are the full stories. `how.html` has the technology and each specification's status, and `about.html` says what is invented.
- Detail opens in three layers: plain language, then the technical record, then the JSON as published. `records.js` draws the last two on every page.

## Writing

- The reader is an experienced professional from another field, often in policy. They know trust online is a problem and may know digital identity for people. They are not developers.
- Begin with a situation people recognize, then the idea, then how it is done.
- Say plainly what works today and what is a proposal, once, without piling on caveats.
- The records show where something came from and how it changed. They don't show that its content is true.

## Accuracy

- Examples of logs, identifiers or credentials must conform to the specification they illustrate. Generate them with real keys and hashes, then verify them. Never write or edit one by hand.
- Check the current text before stating what a specification says: [VH Log](https://github.com/decentralized-identity/vhlog) (a draft, with did:vh, whois-vh and doc-vh as example extensions) and [did:webvh](https://identity.foundation/didwebvh/).
- Keep signing keys in memory and discard them. Never write one to a file, a log or a commit.
- Label anything the specifications don't define as a proposal, such as a link from a document to its publisher.
- People in examples are invented. The website's stories use the real City of Vancouver and Province of BC, simplified from public sources that the page links to. Say when a source was read.
- Signed records never look as if a real organization issued them. Every signer is a stand-in at `vh.jordanforge.ca/stand-ins`, where its DID really resolves, and "Stand-in" is part of its name.

## Commands

```sh
python3 -m http.server --directory site   # preview the website
```

Where a folder has a `tools/` directory, the README beside it says how to rebuild and check that folder.

## Before you finish

- Look at changed pages at phone and desktop widths, and use them with the keyboard alone. They must also work by voice control: every control needs a visible label, and its accessible name must match that label.
- Keep links relative inside `site/`, so the site also works in previews.
- Treat everything committed as public: no keys, private links, personal details or unpublished plans.
- Code is Apache 2.0. The logo, design and writing are CC BY 4.0. Add third-party files only if their licence allows sharing, and keep the licence beside them.
- Work on a branch and open a pull request. A change to `site/` on `main` publishes the website through Cloudflare Pages.
