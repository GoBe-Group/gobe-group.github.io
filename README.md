# GoBe — legal & support site

The public site for the GoBe iOS app, live at **https://gobeapp.co.uk**.

Deployed to **Cloudflare Workers static assets** (project `gobe`) on every push
to `main`; see `wrangler.jsonc`. The repo name predates the domain. GitHub Pages
still serves the old `gobe-group.github.io` URL and should stay switched on —
profile links shared before the move point there.

Note Workers serves pages without the `.html` suffix: `/privacy.html` 307s to
`/privacy`. Use the clean form anywhere a URL is recorded (App Store Connect).

- `privacy.html` — Privacy Policy (App Store "Privacy Policy URL")
- `terms.html` — Terms of Service
- `support.html` — Support & contact (App Store "Support URL")
- `index.html` — landing page. Since 8 Dec 2026 it is the "Build YOUR
  internet" site, written by hand in the GoBe app repo
  (`marketing/build-your-internet-2026-12-07/site-simple`) and copied here,
  with its pictures in `assets/home/`. `build.py` no longer writes it. It was
  edited here on 24 Dec 2026 (see "How it looks"), so carry those edits over
  before copying it from the app repo again. The
  1.5 landing page it replaced was, in the 1.5 look: the page is paper, the
  iridescent foil is the fog (the screen wrapped round everyday life), torn
  wherever the page says "go outside", with a biro line round the window as the
  app draws round its pages. Martian Mono headings, Avenir body, Caveat for the
  odd handwritten line, all fonts self-hosted. Copy is in the app's own voice:
  plain, direct, second person, using its words (trace, trail, fog, sealed,
  "Press play and walk", "Leave a trace where you stood", "Go there to read it").
  All of it is generated from the `home` block in `build.py`, **not** edited
  here — see the warning below.
- `assets/raise/` — the film on `/film`, and everything for the home page about
  raising a GoBe (`home.css`, `home.js`, the pictures). That page is
  `index.html` on `site/raise-a-gobe`. The film is `hero-land.mp4` (computers)
  and `hero-port.mp4` (phones): silent, 24 seconds, drawn in the GoBe app repo
  in `marketing/launch-film-2026-12-22/concepts/make3/film-home`
  (`render-all.sh`, then `encode.sh <this repo>/assets/raise`). Safari only
  plays a film it can ask for in parts, and Workers assets always send the
  whole file, so `routing.mjs` answers those requests itself (`/assets/raise/*`
  in `run_worker_first`).
- `u/index.html` — where a shared profile link
  (`/u/?h=<handle>`) lands when iOS didn't hand it to the app. Shows no profile
  data by design, only a way into the app: it fires `gobe://u/?h=<handle>` to
  reach an installed GoBe, and if the page is still open ~1.4s later (nothing
  took the scheme, so the app isn't there) it goes to the App Store product
  page. `?noauto=1` turns the automatic attempt off for looking at the page.
- `i/index.html` and `i/two/index.html` — where an invite to a group chat
  (`/i/?t=<token>`) and to a chat for two (`/i/two/?t=<token>`) land when iOS
  didn't hand them to the app. They work the same; the second is there so that
  its link preview is the friend's card. The previews are the app's own invite
  cards (`InviteCard` in the app repo) laid out at 1200 by 630 with nobody's
  name on them, in `assets/invite/`: `join.jpg` for a group and `say-hi.jpg` for
  a friend. Both have the crowd and an egg, as nobody can tell from a link
  whether its GoBe has hatched. If the cards change in the app, remake these
  under new names (chat apps keep a picture by its address), and keep them under
  300 KB or WhatsApp may leave the picture out.
  Each is a secret, so the page says nothing about it. It tries the app like
  `/u/`, and offers GoBe in the browser (`app.gobeapp.co.uk/i/?t=…`) for a
  chat's own invite (`c_…`). On the app host the same path is the web app's
  join page (`routing.mjs`).
- `g/index.html` — a group from before GoBe 2.0, whose chat is still in the app.
- `gift/`, `f/` and `t/` — links GoBe 1.x handed out. The app has nowhere to
  open them now, so they aren't in the association file, and each page says
  what happened.
- `apps.html` with `assets/index-*`, `worker-*` and `foil-*` — GoBe in a
  browser, built from `webapp/` in the app repo (`npm run build`). Copy
  `dist/index.html` here as `apps.html` with the files it names, without the
  source maps.
- `404.html` — ordinary "not found", except for the old pretty profile links
  (`/u/ada`), which have no file behind them and are redirected to `/u/?h=ada`.
  `wrangler.jsonc` sets `not_found_handling: "404-page"` so Workers serves it.
- `.well-known/apple-app-site-association` — claims `/u/` for the GoBe app so
  iOS opens profile links in-app. Generated; edit `APP_ID` in `build.py` if the
  Team ID or bundle id ever changes.
- `_headers` — serves that file as `application/json`, which Apple requires and
  GitHub Pages could not do. This is why the site moved hosts.
- `.assetsignore` — keeps `build.py` and the source markdown out of the upload;
  `wrangler.jsonc` points the asset directory at the repo root.

Scripted pages pin their inline code with CSP hashes computed by `build.py`.
Only `/plus/` may call Supabase. The legal pages load nothing from outside.

**Universal links need Apple's CDN, not just this site.** iOS reads the
association from `app-site-association.cdn-apple.com/a/v1/gobeapp.co.uk`, not
from the origin, and that copy appears only once Apple has crawled the domain.
Until it does, universal links silently do nothing however correct the file is —
which is what the `gobe://` fallback above is for. Check it with:

```
curl -sI https://app-site-association.cdn-apple.com/a/v1/gobeapp.co.uk
```

The `/u/` link deliberately carries the handle as a query (`?h=`) rather than a
path (`/u/ada`), a constraint inherited from GitHub Pages, which could only
serve real files — a path form would have 404'd, losing both the 200 status and
the link preview. The app still parses the path form, for links shared before
this changed.


## How it looks

Since 24 Dec 2026 the site wears the look of the launch trailer (the app repo's
`marketing/launch-film-2026-12-22`, cut 9) and of the app's invite cards:

- One sheet of pale iridescent foil behind everything, still while the page moves.
  Dark foil, the crowd and the torn packet close the home page, as on an invite card.
- Lowercase Arial pressed to 80% wide, one swipe of lime felt tip (`<mark>`) on the
  words that matter. On the home page headings type themselves as they come up; with
  reduced motion or no script they're simply there.
- Black and white cut-out people with a white scissor edge, big, over the phones and
  cards. White or lime bubbles outlined in biro; a blue one for asking `@GoBe`.
- The pictures are in `assets/look/`. The people are the trailer's, and aren't real.
- `index`, `support`, `privacy`, `terms` and `404` share `assets/site-<hash>.css` and
  `.js`: a change gets a new name, and older names stay for pages people have cached.
  The rest get their style from `build.py`, and `/plus/` and `/t/` from `templates/`.

The home page only shows what the app on the App Store does. The one about raising a
GoBe, with its film and prices, waits on `site/raise-a-gobe` until that app is out.

On 24 Dec 2026 the owner asked for the logo wherever a page mentions GoBe, and for
no "claudisms" (claudisms.ai). In practice that has meant:

- Where a page says GoBe, it shows the logo: `<span class="gobe">GoBe</span>`.
  The word stays inside it for search, copying and screen readers. `build.py`
  does this for the pages it writes (`with_logo`); do it by hand in the others.
  Titles, `@GoBe`, the legal text and the company line keep the word. The logo's
  green is lost on lime, so a lime button says "the app".
- No drawn gradients, coloured glows, sparkles, hard offset shadows, outlined
  windows, spaced capitals, cream paper, or arrows on links and buttons. Foil and
  paper are photographs of foil and paper.
- Plain words: no em dashes, emojis or paired slogans.

## What is generated: edit `build.py`, never the output

**`build.py` writes the pages in folders (`/i/`, `/plus/` and so on) and
`assets/style.css`.** `index`, `support` and `404`, and everything round the legal text
in `privacy` and `terms`, are edited by hand. Editing a written page directly appears to work and is then silently thrown away by the next
`python3 build.py`, which is a genuinely easy hour to lose. The stylesheet lives in the
`CSS` constant at the top of it. The Plus page's source is
`templates/plus.html`. The legal markdown and images under `assets/` are also
hand-maintained sources.

`privacy.html` and `terms.html` are generated from `gobe-privacy-policy.md` and
`gobe-terms-of-service.md`, which are kept word-for-word in sync with the in-app
Swift docs (`scripts/export_legal_markdown.py` in the app repo writes both). After editing a `.md` file, or anything in `build.py`, regenerate
with:

```
python3 build.py
```

then commit and push.

## Screenshots

`assets/screens/*.jpg` are exported at 720 px wide from full-resolution
simulator captures, and the capture is a rig rather than a photo session:
`GoBeUITests/AppStoreScreenshots.swift` in the app repo drives the App Store
scenes, and `GoBeUITests/WebsiteScreenshots.swift` drives the two this site
needs that the store listing never wanted (the areas standings, and the map of
what is around you). Both run only when their env flag is set:

```
TEST_RUNNER_CAPTURE_WEBSITE_SCREENSHOTS=1 xcodebuild test -project GoBe.xcodeproj -scheme GoBe -destination 'platform=iOS Simulator,name=iPhone 17 Pro' -parallel-testing-enabled NO -only-testing:GoBeUITests/WebsiteScreenshotCapture
```

Pass `-parallel-testing-enabled NO`: the clones a parallel run makes fight over
the simulator and turn a readable failure into a wedged one. The attachments
come out of the `.xcresult` bundle.
