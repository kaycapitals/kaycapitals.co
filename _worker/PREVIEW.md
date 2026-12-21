# kaycapitals-geoblock preview

This folder is a review copy only. It is not deployed.

`kaycapitals-geoblock.js` keeps the currently deployed Worker checks, including the
Australia, UAE, VPN/hosting, bot-view, bypass, and timezone layers, plus the existing
`/DayTradingMachine` origin rewrite.

This preview keeps the undeployed `/ndgp` PDF behavior and turns caching off for that
page and its PDF:

- `/ndgp`, `/ndgp/`, `/ndgp.html`, and `/ndgp/index.html` are fetched with the
  Cloudflare edge cache bypassed (`cache: "no-store"`, `cf.cacheTtl: 0`,
  `cacheEverything: false`, and a negative `cacheTtlByStatus` for every status) and
  returned with `Cache-Control: no-store`, so neither Cloudflare nor the browser
  stores the page.
- A top-level browser navigation to `/ndgp/trading-plan.pdf` redirects to `/ndgp`
  with `Cache-Control: no-store`, so the page timezone check still runs before any
  download.
- Other allowed requests for that PDF use the same edge-cache bypass and are streamed
  through with `Cache-Control: no-store` and
  `Content-Disposition: attachment; filename="Trading Plan.pdf"`.

Country, empty-country, Tor, and VPN/hosting blocks still run first and still return
HTTP 451. Direct PDF requests from those blocked visitors never reach the file.

Do not deploy this file until Somesh explicitly approves.
