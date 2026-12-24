# Verifiable History

A website and design system that explain Verifiable History: a small family of specifications that let anyone check where a digital thing came from and how it has changed since.

The site is for people who work with policy, services and trust online, and who don't need to be developers. It is a vision and education project. The specifications themselves are developed at the [Decentralized Identity Foundation](https://identity.foundation/) and some are still drafts:

- [VH Log](https://github.com/decentralized-identity/vhlog), the shared history format, with did:vh, whois-vh and doc-vh as example extensions
- [did:webvh](https://identity.foundation/didwebvh/), identifiers with a verifiable history, published on the web

## What is here

| Folder | Contents |
|---|---|
| `site/` | The website. Only this folder is published. |
| [`design/system/`](design/system/README.md) | The design system: logo, wordmark, colour and type. |
| [`design/studies/`](design/studies/README.md) | The logo studies that led to it, from the first exploration to round 4. |

This is a working repository, shared early, so expect it to change. Logo C2 is the current beta candidate for the visual identity, and `design/system/` is the single source for look and feel.

## Working on the site

Everything a page loads must be inside `site/`, and links between pages should be relative so the site also works in previews. To preview it:

```sh
python3 -m http.server --directory site
```

Cloudflare Pages publishes `site/` from `main` to [vh.jordanforge.ca](https://vh.jordanforge.ca). The production branch is `main`, there is no build command, and the build output directory is `site`.

## Working with AI agents

[AGENTS.md](AGENTS.md) holds the guidance for coding agents. Most agent tools read it on their own.

## Licences

- **Code** is under the [Apache License 2.0](LICENSE). That covers scripts, stylesheets, page markup, configuration and example data.
- **The logo, design and writing** are under [Creative Commons Attribution 4.0](LICENSE-CC-BY-4.0). That covers the logos and drawings, everything else in `design/` that isn't code, and the text of the website and documents. Please credit "Verifiable History, John Jordan".
- **Fonts and map libraries** keep their own licences, which sit beside the files. The map data is from [Natural Earth](https://www.naturalearthdata.com/), in the public domain.

The specifications have their own terms at the Decentralized Identity Foundation.
