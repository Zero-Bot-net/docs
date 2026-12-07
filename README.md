# ZeroBot docs — published site

This repository holds the **built** ZeroBot documentation site that serves
https://docs.zero-bot.net. GitHub Pages deploys every push to `main` here.

Do not edit the HTML by hand: it is generated. The source (Markdown pages,
`nav.yml`, the generator, the OpenAPI document) lives in the ZeroBot repository
under `docs/`; `docs/publish.sh` there builds the site and pushes it here.

- Site: https://docs.zero-bot.net/v1/
- Machine index: https://docs.zero-bot.net/v1/llms.txt
- Freshness manifest: https://docs.zero-bot.net/docs-meta.json
- OpenAPI: https://docs.zero-bot.net/v1/api/openapi.json
