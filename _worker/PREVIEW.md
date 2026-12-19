# kaycapitals-geoblock preview

This folder is a review copy only. It is not deployed.

`kaycapitals-geoblock.js` is the currently deployed Worker, plus one origin rewrite:
any capitalization of `/DayTradingMachine`, with or without a trailing slash, is fetched
from `/DayTradingMachine` or `/DayTradingMachine/` after the existing Australia, UAE,
VPN/hosting, bot-view, and timezone checks.

Do not deploy this file until Somesh explicitly approves.
