# Yandex website ads investigation — November 28, 2026

Repository: `ProdigyTasfin/ProdigyTasfin.github.io`, baseline main
`264adf8763823dfb611ca09a7ccb13972aeba5b8`.
Fix branch: `fix/yandex-website-20261128`. Static GitHub Pages; no build step.
Android and the API Worker are outside this website-only change.

## Reproduced baseline

- Live GitHub/main and public HTML include the official shared Yandex loader.
- Auto ads for publisher page `20521435` are installed only on `/`.
- Nine product/article pages have only manual Floor Ad `R-A-20521435-3`,
  configured for desktop. The homepage also calls desktop Fullscreen `-2` and
  desktop Floor Ad `-3` alongside auto ads.
- Fresh mobile Edge on `/hushflow/`: Yandex reports platform `touch`, while the
  only render call is `floorAd` with platform `desktop`. The auto-ads loader is
  absent. There is no eligible mobile placement in that page's integration.
- Fresh desktop Edge on `/`: loader and auto-ads requests return 200; the
  auto-ads service returns actual desktop and mobile unit configuration. No
  JavaScript exception or blocked Yandex resource was observed. These responses
  prove configuration/request execution, not an auction win or visible ad.
- Existing `ads.txt` already includes `yandex.com, 336136683, DIRECT`; preserve it.

## Bounded fix plan

Reuse the already configured official auto-ads tag on the same ten pages that
already load Yandex. Keep one shared loader and one auto tag per page. Remove
manual desktop render calls from those pages to let Yandex choose its configured
mobile/desktop formats without manual/auto conflicts or invented mobile IDs.
Keep all content, navigation, app links, policy routes, analytics consent hooks
and ad-free support/deletion/legal pages intact. Add an accurate Yandex website
advertising disclosure to the existing privacy policy.

Checks: inspect the scoped diff; syntax/markup and per-page tag placement; use
fresh mobile/desktop browser contexts without clicking ads. No repeated forced
refresh, fake success display, auction bypass or ad-blocker evasion. Publish only
through the existing reviewed GitHub Pages workflow; branch changes alone are not
live. Account-side fill, floors, exclusions and region/device settings cannot be
established from the dashboard's status label alone.

## Official documentation

- [Auto ads, manual-unit interactions and activation](https://yandex.com/support/partner/en/web/auto-placement)
- [Separate mobile and desktop Floor Ad units](https://yandex.com/support/partner/en/web/units/types/floor-ad)
- [Documented error and render callbacks](https://yandex.com/support/partner/en/web/units/tag-features)

## Implemented change and verification

- All ten existing ad-enabled pages now include exactly one `context.js` loader
  and one `ap-loader.js` tag for page `20521435`.
- Removed eleven manual desktop-only calls, including both homepage overlays.
  Yandex's auto-ads configuration now owns format/platform selection. No unit ID
  was invented, reassigned or created, and no extra retry or refresh timer was added.
- Updated only the advertising paragraph in the existing privacy policy.
  Existing local-only acquisition hooks and their consent controls are unchanged.
- Documented repository validator: **35 HTML documents passed**, including
  structural nesting, attributes, IDs, permitted content and character references.
- Fresh candidate browser previews: **2 passed**, mobile HushFlow and desktop
  homepage. Both execute one auto-ads bootstrap for `20521435`, make no manual
  desktop call, have no JavaScript exception and have no horizontal overflow.
  Yandex scripts were stubbed only on localhost: these checks do not prove ad fill.
- Live baseline checks: desktop homepage, mobile homepage and mobile HushFlow.
  Actual homepage auto ads select mobile fullscreen `-10` and Floor Ad `-12` on
  `touch`, versus desktop fullscreen `-9` and Floor Ad `-11` on desktop. The old
  HushFlow page has only the ineligible desktop call on mobile.
- Yandex loader/configuration requests succeeded in the live checks. No rendered
  advertising creative or impression callback was observed during those bounded
  checks. Do not interpret HTTP 200, active dashboard status or an API call as a
  confirmed visible advertisement or revenue event.
- Scope is ten ad pages, one privacy paragraph and this report. Android, API
  Worker, `ads.txt`, support/deletion/legal advertising placement, site navigation,
  app links, prices and content remain unchanged.

## Publication and remaining checks

The tested change is prepared on the fix branch for a pull request. It is not yet
merged or published. GitHub Pages publishes main; the owner's review/merge is
the publication gate. No Yandex dashboard settings or credentials were changed.

After publication, confirm the deployed page has both loader tags, clear the
browser cache and allow the documented auto-ads activation period (about twenty
minutes). Test mobile and desktop in an ordinary browser without an ad-blocking
extension or filtering DNS when diagnosing delivery; do not bypass a visitor's
privacy tools. Inspect Yandex's documented `onError` codes/request responses when
using manual units. If configured requests succeed but nothing displays, check
the site's enabled auto units, exclusions, domain/mirrors, frequency restrictions,
CPMV floors and region/device demand in the publisher account. No code change
can guarantee an auction win. Where required, a website consent mechanism needs
its own reviewed configuration; the new disclosure is not a claim of legal or
regional-consent certification.

## Release note

Yandex website ads now use the existing auto-ads setup on the homepage and the
nine previously monetized product/guide pages, supporting Yandex's configured
mobile and desktop formats. Removed competing manual desktop overlays and added
a clear website advertising disclosure. No new advertising unit, dependency or
app/backend change.
