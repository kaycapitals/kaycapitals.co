# kaycapitals-geoblock preview

This folder is a review copy only. It is not deployed.

`kaycapitals-geoblock.js` keeps the currently deployed Worker checks, including the
Australia, UAE, VPN/hosting, bot-view, bypass, and timezone layers, plus the existing
`/DayTradingMachine` origin rewrite.

This preview adds two undeployed behaviors for the `/ndgp` PDF:

- A top-level browser navigation to `/ndgp/trading-plan.pdf` is redirected to `/ndgp`,
  so the page timezone check still runs before any download.
- Other allowed requests for that PDF are streamed through with
  `Content-Disposition: attachment; filename="Trading Plan.pdf"`.

Country, empty-country, Tor, and VPN/hosting blocks still run first and still return
HTTP 451. Direct PDF requests from those blocked visitors never reach the file.

Do not deploy this file until Somesh explicitly approves.
