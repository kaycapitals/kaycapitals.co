// kaycapitals.co geoblock Worker
// Layers: bypass cookie -> country block -> VPN/hosting ASN block (crawler-aware) -> device timezone check.
// Secret binding: BYPASS_TOKEN (set via Cloudflare, never stored in this file).
// Preview only: this file is not deployed. After the existing blocks, any capitalization of
// /DayTradingMachine is rewritten to the GitHub Pages path so the HTML redirect can run.
// Also preview-only: /ndgp pages and /ndgp/trading-plan.pdf skip the Cloudflare edge cache
// and are returned with Cache-Control: no-store. A top-level PDF navigation redirects to
// /ndgp (also no-store) so that URL cannot skip the timezone check. Allowed PDF fetches
// keep the download header.

const BLOCKED_COUNTRIES = new Set(['AU', 'AE', 'T1']); // T1 = Tor exit nodes

// Blocked means a listed country, or an empty, missing or unknown (XX) country. Fail closed.
function isBlockedCountry(country) {
  return !country || country === 'XX' || BLOCKED_COUNTRIES.has(country);
}

function countryOf(request) {
  try {
    return String((request.cf && request.cf.country) || '').toUpperCase();
  } catch (e) {
    return '';
  }
}

const YOUTUBE_URL = 'https://www.youtube.com/@kaycapitals';
const BYPASS_PARAM = 'kc_access';
const BYPASS_COOKIE = 'kc_access';
const BLOCK_PATH = '/region-unavailable';

// Narrow exception so the bot can view the live site: a request header carrying the secret BOT_VIEW_KEY.
// No cookie is ever set, so it cannot stick to a browser. The header is stripped before the origin fetch.
const BOT_VIEW_HEADER = 'x-kc-bot-view';

// Commercial VPN, proxy and datacenter hosting ASNs (verified against RIPE holder names).
const VPN_HOSTING_ASNS = new Set([
  9009,                                   // M247
  60068, 212238,                          // Datacamp / CDN77
  136787,                                 // PacketHub (NordVPN infra)
  60781, 28753, 30633, 59253, 133752, 395954, // Leaseweb (NL, DE, US, SG, HK, LAX)
  16276,                                  // OVH
  24940, 213230,                          // Hetzner
  14061,                                  // DigitalOcean
  63949,                                  // Linode / Akamai Connected Cloud
  20473,                                  // Vultr / Choopa / Constant
  16509, 14618,                           // AWS
  396982,                                 // Google Cloud
  8075,                                   // Microsoft / Azure
  31898,                                  // Oracle Cloud
  62240,                                  // Clouvider
  11878,                                  // tzulo
  3214,                                   // xTom
  203020, 207990,                         // HostRoyale
  21859,                                  // Zenlayer
  53667,                                  // FranTech / BuyVM
  46844,                                  // Sharktech
  40676,                                  // Psychz
  51167,                                  // Contabo
  12876,                                  // Scaleway
  45102,                                  // Alibaba Cloud
  132203,                                 // Tencent Cloud
  47583,                                  // Hostinger
  39351,                                  // Mullvad (31173 Services)
  209103, 62371,                          // Proton
  209854,                                 // Cyberzone (VPN infra)
  46562,                                  // Performive
  49981,                                  // WorldStream
  202425,                                 // IP Volume
  29802, 61317,                           // Hivelocity
  36351,                                  // IBM Cloud / SoftLayer
  19318,                                  // Interserver
  55286,                                  // Server Mania
  20454,                                  // Secured Servers
  18978,                                  // Enzu
  44901,                                  // Belcloud
  62282,                                  // Rackray / Delska
  200651,                                 // FlokiNET
  396356,                                 // Latitude.sh
  60404,                                  // Liteserver
  205016,                                 // HERN Labs
  31400,                                  // firstcolo
]);

// Link preview and search crawlers. They are allowed past the VPN/hosting layer only
// when the request also comes from an ASN that bot legitimately uses.
const CRAWLERS = [
  { re: /googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|apis-google/i, asns: [15169, 396982] },
  { re: /bingbot|bingpreview|msnbot|adidxbot/i, asns: [8075] },
  { re: /facebookexternalhit|facebot|meta-externalagent|whatsapp/i, asns: [32934] },
  { re: /twitterbot/i, asns: [13414] },
  { re: /linkedinbot/i, asns: [14413, 40793, 8075] },
  { re: /slackbot|slack-imgproxy/i, asns: [16509, 14618, 15169, 396982] },
  { re: /discordbot/i, asns: [15169, 396982, 13335, 16509] },
  { re: /telegrambot/i, asns: [62041, 59930, 62014, 211157, 44907] },
  { re: /applebot/i, asns: [714, 6185] },
];

// Timezone check is obfuscated so the page source does not spell out the regions.
const CLOCK_SCRIPT = `(function(){try{var z=(Intl.DateTimeFormat().resolvedOptions().timeZone||'');var a=atob('QXVzdHJhbGlhLw=='),d=atob('QXNpYS9EdWJhaQ=='),m=atob('QW50YXJjdGljYS9NYWNxdWFyaWU=');if(z.indexOf(a)===0||z===d||z===m){document.documentElement.style.display='none';location.replace('${BLOCK_PATH}');}}catch(e){}})();`;

const BLOCK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Content unavailable</title>
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%}
body{font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0a0a0a;color:#f0f0f0;line-height:1.6;-webkit-font-smoothing:antialiased;display:flex;align-items:center;justify-content:center;text-align:center;padding:1.5rem;background-image:radial-gradient(ellipse at 50% 0%,rgba(212,175,55,.10) 0%,transparent 60%)}
main{max-width:560px;width:100%}
.mark{display:inline-block;font-weight:700;letter-spacing:.5px;color:#D4AF37;font-size:1.05rem;margin-bottom:2rem}
h1{font-size:clamp(1.6rem,6vw,2.3rem);font-weight:800;line-height:1.2;margin-bottom:1rem}
p{color:#999;font-size:1.1rem;margin-bottom:2rem}
.btn{display:inline-block;background:#D4AF37;color:#0a0a0a;font-weight:700;text-decoration:none;padding:.95rem 2rem;border-radius:8px;font-size:1rem;transition:background .2s}
.btn:hover{background:#b8962e}
</style>
</head>
<body>
<main>
<div class="mark">KAY CAPITALS</div>
<h1>This content is not available in your region.</h1>
<p>Meanwhile, go check out my YouTube.</p>
<a class="btn" href="${YOUTUBE_URL}" rel="noopener">Watch on YouTube</a>
</main>
</body>
</html>`;

function blockResponse() {
  return new Response(BLOCK_HTML, {
    status: 451,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store, no-cache, must-revalidate, private',
      'x-robots-tag': 'noindex, nofollow',
      'referrer-policy': 'no-referrer',
    },
  });
}

async function sha256Hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function timingSafeEqualStr(a, b) {
  // Compare SHA-256 digests with an XOR accumulator, so timing does not reveal where strings differ.
  const ha = await sha256Hex(a);
  const hb = await sha256Hex(b);
  let diff = ha.length ^ hb.length;
  for (let i = 0; i < ha.length && i < hb.length; i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i);
  return diff === 0;
}

function getCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}


const DAY_TRADING_MACHINE_PATH = '/daytradingmachine';
const DAY_TRADING_MACHINE_CANONICAL = '/DayTradingMachine';

// GitHub Pages is case-sensitive. Rewrite any capitalization of /DayTradingMachine
// to the canonical origin path, and keep the original query string.
function canonicalDayTradingMachineUrl(url) {
  const path = url.pathname || '';
  const hasSlash = path.length > 1 && path.endsWith('/');
  const bare = hasSlash ? path.slice(0, -1) : path;
  if (bare.toLowerCase() !== DAY_TRADING_MACHINE_PATH) return null;
  const next = new URL(url.toString());
  next.pathname = hasSlash ? DAY_TRADING_MACHINE_CANONICAL + '/' : DAY_TRADING_MACHINE_CANONICAL;
  return next;
}

function fetchOrigin(request) {
  const url = new URL(request.url);
  const canonical = canonicalDayTradingMachineUrl(url);
  const target = canonical || url;
  const init = edgeCacheBypassInit(target.pathname);
  if (!canonical || canonical.pathname === url.pathname) {
    return init ? fetch(request, init) : fetch(request);
  }
  const rewritten = new Request(canonical.toString(), request);
  return init ? fetch(rewritten, init) : fetch(rewritten);
}

const NDGP_PDF_PATH = '/ndgp/trading-plan.pdf';
const NDGP_PAGE_PATH = '/ndgp';
const NDGP_PAGE_PATHS = new Set([
  '/ndgp',
  '/ndgp/',
  '/ndgp.html',
  '/ndgp/index.html',
]);

function isNdgpPdfPath(pathname) {
  return pathname === NDGP_PDF_PATH;
}

function isNdgpPagePath(pathname) {
  return NDGP_PAGE_PATHS.has(pathname);
}

// Skip the Cloudflare edge cache for /ndgp and the trading-plan PDF.
// cacheTtl 0 expires an edge entry immediately. Negative cacheTtlByStatus tells
// Cloudflare not to cache any status at all, and does not turn on Cache Everything.
// cache: 'no-store' does not read a previously cached copy and does not store the
// origin response. cacheEverything stays false.
function edgeCacheBypassInit(pathname) {
  if (!isNdgpPagePath(pathname) && !isNdgpPdfPath(pathname)) return null;
  return {
    cache: 'no-store',
    cf: {
      cacheTtl: 0,
      cacheEverything: false,
      cacheTtlByStatus: {
        '100-199': -1,
        '200-299': -1,
        '300-399': -1,
        '400-499': -1,
        '500-599': -1,
      },
    },
  };
}

function withNoStore(response) {
  const headers = new Headers(response.headers);
  headers.set('cache-control', 'no-store');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Top-level opens of the PDF file would skip the HTML timezone check. Send those
// requests to /ndgp instead. fetch() from the download page is left alone.
function isTopLevelPdfNavigation(request) {
  const dest = String(request.headers.get('sec-fetch-dest') || '').toLowerCase();
  if (dest) return dest === 'document' || dest === 'iframe' || dest === 'frame';
  const mode = String(request.headers.get('sec-fetch-mode') || '').toLowerCase();
  if (mode) return mode === 'navigate';
  const accept = String(request.headers.get('accept') || '');
  return accept.includes('text/html');
}

function ndgpPdfNavigationRedirect(url) {
  const next = new URL(url.toString());
  next.pathname = NDGP_PAGE_PATH;
  return new Response(null, {
    status: 302,
    headers: {
      location: next.toString(),
      'cache-control': 'no-store',
    },
  });
}

// Stream the PDF through. GitHub Pages cannot set Content-Disposition itself.
function withPdfDownloadHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set('content-disposition', 'attachment; filename="Trading Plan.pdf"');
  headers.set('cache-control', 'no-store');
  headers.set('x-robots-tag', 'noindex, nofollow');
  headers.set('x-content-type-options', 'nosniff');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function passThrough(request) {
  const url = new URL(request.url);
  const response = await fetchOrigin(request);
  if (isNdgpPdfPath(url.pathname)) {
    if (!response.ok) return withNoStore(response);
    return withPdfDownloadHeaders(response);
  }
  const type = response.headers.get('content-type') || '';
  const transformed = type.toLowerCase().includes('text/html')
    ? new HTMLRewriter()
        .on('head', {
          element(el) {
            el.prepend(`<script>${CLOCK_SCRIPT}</script>`, { html: true });
          },
        })
        .transform(response)
    : response;
  if (isNdgpPagePath(url.pathname)) return withNoStore(transformed);
  return transformed;
}

function isTrustedCrawler(ua, asn) {
  for (const c of CRAWLERS) {
    if (c.re.test(ua) && c.asns.includes(asn)) return true;
  }
  return false;
}

export default {
  async fetch(request, env, ctx) {
    const country = countryOf(request);
    const blockedCountry = isBlockedCountry(country);
    try {
      const url = new URL(request.url);
      const cf = request.cf || {};

      // 0. Bot view header: exact match with BOT_VIEW_KEY goes straight to the origin, before every other check.
      if (env.BOT_VIEW_KEY) {
        const suppliedKey = request.headers.get(BOT_VIEW_HEADER);
        if (suppliedKey && (await timingSafeEqualStr(suppliedKey, env.BOT_VIEW_KEY))) {
          const headers = new Headers(request.headers);
          headers.delete(BOT_VIEW_HEADER);
          return passThrough(new Request(request, { headers }));
        }
      }
      const asn = Number(cf.asn) || 0;
      const ua = request.headers.get('user-agent') || '';

      // 1. Private bypass: ?kc_access=<token> sets a cookie, then redirects to the clean URL.
      // The bypass is ignored entirely for blocked, empty or unknown countries.
      let bypass = false;
      if (!blockedCountry && env.BYPASS_TOKEN) {
        const expected = await sha256Hex(env.BYPASS_TOKEN);
        const supplied = url.searchParams.get(BYPASS_PARAM);
        if (supplied && (await sha256Hex(supplied)) === expected) {
          url.searchParams.delete(BYPASS_PARAM);
          return new Response(null, {
            status: 302,
            headers: {
              location: url.pathname + url.search,
              'set-cookie': `${BYPASS_COOKIE}=${expected}; Max-Age=31536000; Path=/; Domain=kaycapitals.co; Secure; HttpOnly; SameSite=Lax`,
              'cache-control': 'no-store',
              'x-robots-tag': 'noindex',
            },
          });
        }
        bypass = getCookie(request, BYPASS_COOKIE) === expected;
      }

      if (bypass) return passThrough(request);

      // 2. Country block (applies to everyone, crawlers and bypass holders included).
      if (blockedCountry) return blockResponse();

      // 3. VPN / proxy / datacenter ASN block, except trusted crawlers.
      if (VPN_HOSTING_ASNS.has(asn) && !isTrustedCrawler(ua, asn)) return blockResponse();

      // 4. Client-redirect target for the device timezone layer.
      if (url.pathname === BLOCK_PATH || url.pathname === BLOCK_PATH + '/') return blockResponse();

      // 5. Direct PDF navigations go through /ndgp so the timezone check still runs.
      if (isNdgpPdfPath(url.pathname) && isTopLevelPdfNavigation(request)) {
        return ndgpPdfNavigationRedirect(url);
      }

      // 6. Pass through to origin; inject the timezone check into HTML pages.
      return passThrough(request);
    } catch (err) {
      // Fail closed for blocked, empty or unknown countries. Fail open for all others,
      // so a Worker bug does not take the site down for allowed visitors.
      if (blockedCountry) return blockResponse();
      const response = await fetchOrigin(request);
      try {
        const path = new URL(request.url).pathname;
        if (isNdgpPagePath(path) || isNdgpPdfPath(path)) return withNoStore(response);
      } catch (e) {
        return response;
      }
      return response;
    }
  },
};
