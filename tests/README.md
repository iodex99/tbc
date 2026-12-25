# Browser tests

The static checks (`npm run check`) need nothing but Node. These two scripts drive a real browser and are run by hand
before a release.

## Set-up (once)

They use `playwright-core` and a Chromium build, kept outside the project so the site itself stays dependency-free.

```
mkdir ../tbc-tools && cd ../tbc-tools
npm init -y && npm install playwright-core
npx playwright-core install chromium
```

Then point two environment variables at them:

```
export PLAYWRIGHT_CORE="<path>/tbc-tools/node_modules/playwright-core"
export CHROME_PATH="<path to chrome or chrome.exe>"
```

## Run

```
npm run build
node build/serve.mjs &                 # http://localhost:4173
node tests/sweep.mjs                   # every page, desktop + mobile
# or both sizes at once, about twice as fast:
node tests/sweep.mjs http://localhost:4173 test-results none desktop & node tests/sweep.mjs http://localhost:4173 test-results none mobile & wait
node tests/interact.mjs                # 56 interaction checks
node tests/overlap.mjs                 # text printed over other text, 14 window widths

node build/serve.mjs 4174 tbc &        # the same site under /tbc/
node tests/sweep.mjs http://localhost:4174/tbc
node tests/interact.mjs http://localhost:4174/tbc
```

- `sweep.mjs [baseUrl] [screenshotDir] [names|all|none] [desktop|mobile]` checks four pages at a time (`SWEEP_WORKERS`
  changes that) and reports console errors, failed requests, horizontal overflow,
  reveal elements that never become visible and pictures whose wipe reveal never ran. Pass page names (for example `home,contact`) or `all` as the third
  argument to save screenshots. The 404 page links to the base path of `siteUrl` (now `/`), so test at a root-level
  server; under a sub-path only the 404 page reports missing assets.
- `overlap.mjs [baseUrl] [widths]` measures every line of text and reports pairs that touch. Browser zoom changes the
  layout width (a 1885 px window at 125% is laid out at 1508 px), so test the zoomed width too. For speed, run two
  halves of the widths side by side: `340,390,600,768,980,981,1100` and `1280,1440,1508,1536,1680,1885,2560`.
- The scripts also run against the live site: `node tests/sweep.mjs https://tbc-henna.vercel.app`.
- Run `interact.mjs` by itself, not beside the sweep: several of its checks are timed and fail on a busy machine.
- `interact.mjs [baseUrl] [screenshotDir]` covers the header menus, search palette, GST and advance-tax calculators,
  calendar and article filters, table of contents, glossary, FAQ, contact form validation, mobile menu, reduced
  motion and a no-JavaScript pass. Some checks depend on today's date (the current month is highlighted).

Screenshots go to `test-results/`, which is ignored by git.

On Windows, Git Bash rewrites arguments that start with `/` into Windows paths. Set `MSYS_NO_PATHCONV=1` before
passing page paths, and give `PLAYWRIGHT_CORE` and `CHROME_PATH` as `C:/...` paths.
