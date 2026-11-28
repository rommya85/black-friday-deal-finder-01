# Black Friday Radar — black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/rommya85/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/rommya85/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder built for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01): a static site that runs offline in a desktop browser and on a phone from its own files.

Every deal on the site was found and checked by our agent on 28 November 2026 — read at its store or in a deals source that names the store — with its sale price, usual price, discount, store link, check time, and an honest signal of whether it is really a deal (NEW LOW / STRONG DEAL / ROUTINE, with the evidence on the card).

Features: search, category chips, store and discount filters, sorting by biggest discount, biggest saving, lowest price or name, a top-picks section (biggest discount, biggest saving, best value), and a page for every deal.

Run it locally: serve this directory with any static HTTP server and open `app/index.html`. The entry point is `main.ts` (Node 22, standard library only): it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
