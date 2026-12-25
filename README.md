# Portfolio demos — Elan Keene

Six independent interactive demonstrations hosted together on GitHub Pages.

**Live:** [Explore all six demos](https://ekeenegit.github.io/portfolio-demos/). GitHub Pages publishes the `main` branch root. All demo pages and runtime assets are checked after deployment.

| Demo | Live site |
| --- | --- |
| Development Investment Advisor | [Open](https://ekeenegit.github.io/portfolio-demos/dia/) |
| Marketing Budget Planner | [Open](https://ekeenegit.github.io/portfolio-demos/marketing-budget-planner/) |
| Opinion OS | [Open](https://ekeenegit.github.io/portfolio-demos/opinion-os/) |
| Wine CellarIQ | [Open](https://ekeenegit.github.io/portfolio-demos/wine-cellariq/) |
| Keene Lineage Lab | [Open](https://ekeenegit.github.io/portfolio-demos/keene-lineage-lab/) |
| Jarvis Mission Control | [Open](https://ekeenegit.github.io/portfolio-demos/jarvis/) |

The site also hosts WorldWeaver: Dreambound, a game prototype: [trailer and playable test version](https://ekeenegit.github.io/portfolio-demos/worldweaver/). `worldweaver/play/` holds the built game only, not its source. Unlike the demos, it saves: worlds stay in the browser they were made in. Copyright Elan Keene, all rights reserved.

[Demo homepage](https://ekeenegit.github.io/portfolio-demos/) · [Portfolio and case studies](https://github.com/EKeeneGIT)

## Boundaries

All application records are fictional. These are reduced portfolio demonstrations, not the original private apps. No original private databases, screenshots, source histories, personal files, credentials or integrations are included. Changes live in browser page memory and reset on reload. Live AI, voice recording, uploads and external service workflows are simulated or disabled and labeled in each demo.

The original private repositories remain separate. Public demo code is visible by design. Publication does not automatically grant an open-source license to every demo: DIA retains its Apache 2.0 license, NOTICE and third-party notices in `dia/`; other demo implementations and the mascot artwork are copyright Elan Keene, all rights reserved unless separately stated. No license from DIA is applied to the rest of this repository.

## Hosting and local use

GitHub Pages publishes the root of the `main` branch. `.nojekyll` preserves the static files. Each demo uses relative paths, so it works below `/portfolio-demos/`.

Serve this directory with any static HTTP server. No installation, build, account or environment variables are required. Open the HTTP address, not the HTML file directly, because the demos use JavaScript modules.

`publication-manifest.json` lists the approved static files with SHA-256 hashes. Only the listed demo runtime assets and repository documentation were assembled for this release.

## Validation

Subfolder asset paths, local module references, fictional-data boundaries and runtime files were checked before publication. Earlier domain/route checks are documented in the linked case studies. Full browser visual/accessibility verification remains limited for the newer demos, as described there.
