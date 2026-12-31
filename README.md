# Michael Chen's personal site

The static site at [michaelluochen.com](https://michaelluochen.com/), served by GitHub Pages from `main`.
Every page is plain HTML that works without JavaScript and shares one stylesheet and one script.

## Pages

- [index.html](index.html): home. An illustrated city at golden hour, a short introduction, four routes into the rest of the site (work, ML, projects, about), recent writing and contact (`#contact`).
- [work/](work/index.html), [ml/](ml/index.html), [projects/](projects/index.html), [writing/](writing/index.html), [about/](about/index.html): the sections. Each project has its own page under `projects/`; Kestrel and PHiLIP sit under ML & Research by breadcrumb.
- [lm.txt](lm.txt) lists the main pages. [llms.txt](llms.txt) adds answers, projects and the writing archive.
- [404.html](404.html): served for missing addresses.

Old anchors (`#upstream`, `#measured`, `#books`, `#friends`, `#tools`, `#moved`) still resolve.

## Shared files

- [portfolio.css](portfolio.css): all styles. Colours are tokens on `:root`; `.night` on `<html>` swaps them for the dark theme. Each page's `<main>` class (`home`, `page-work`, `page-case`, …) picks its section banner; project and article pages without a story pick theirs from the breadcrumb.
- [portfolio.js](portfolio.js): day and night (the header switch, remembered across pages; otherwise the device's dark mode, then the clock; `?time=day|night` forces either), the home scene's clock, parallax and Blueprint view, the writing topic filter, readable dates, essay drop caps and read-on links, the activity chart, and holding the footer's picture back until the first view has painted.
- [fonts/](fonts/): Cormorant for headings, Newsreader for reading text. The fonts hold only the characters the site uses; `cormorant-extra` files supply other accented letters on demand. Newsreader has no arrows or Greek letters, so those always come from a device font. Most pages load only the 400-weight Newsreader; a page with bold or medium reading text loads the variable face through the `NewsreaderVar` style at the end of its head. Until Newsreader arrives, `portfolio.css` shows Georgia scaled to the same widths, so lines keep their breaks when the face changes; measure the scale again if either font is replaced. [images/](images/) holds photos and app captures.

## Writing

The publishing helper owns two marked blocks: `<!-- pwe:archive -->` in `writing/index.html` and
`<!-- pwe:recent-writing -->` in `index.html`. Keep the markers and their markup as it writes them.
Topics: Books & Web Fiction, Tech & Building, Fantasy Sports, Miscellaneous. The bold label in an
archive entry is the primary topic; extra topics go in the `writing-topics` JSON under the archive.

To add a post by hand, write one draft anywhere outside the site's folder:

```markdown
---
title: A title of 65 characters or fewer
topic: Tech & Building
description: One plain sentence for search results, share cards, the feed and the lists.
---
The first paragraph. Links look [like this](/projects/hark/).

## A heading

## Sources

- [Where it came from](https://example.com/)
```

1. Run `python3 tools/site/posts.py new draft.md`. It writes the page and its share picture, then adds the post to the archive, recent writing, `feed.xml`, `llms.txt` and `sitemap.xml`.
2. Read the page in a browser, then commit everything it wrote.

`date` (YYYY-MM-DD), `slug`, `also` (extra topics), `teaser` and `keywords` are optional lines in the draft's heading.
If the title would reuse a project or section's share picture, set a different `slug`, such as `hark-on-my-phone`.

To change a post, edit its page: the `<title>`, the description, or anything in the article. Then run
`python3 tools/site/posts.py sync`, which copies the change everywhere it is repeated and sets the
modified date. A teaser or `llms.txt` line that was written by hand stays as it is, and `sync` says so.
Run `sync` after the publishing helper too; it fills in what the helper leaves out, such as the
sitemap's `lastmod`. `python3 tools/site/posts.py check` changes nothing and fails if a list is out of step.

## The illustrated world

The illustration generator lives in [tools/world/](tools/world/). Run `node tools/world/build.mjs` after
changing the shared SVG illustrations. To rebuild one pair of posters, use `node tools/world/build.mjs --story writing`
with the browser from Checks installed. Substitute `home`, `work`, `ml`, `projects`, `about` or `lost` for the other entrances. The generator opens and closes its own blank session. Use the same browser version
when comparing the seeded WebP output. Run `node tools/world/personal.mjs` for the individual Projects & Fun
stories, or pass one or more slugs, for example `node tools/world/personal.mjs ollo pancake`.

- `posters.mjs`: renders the live scene at its opening and still poses. A story that imports drawing helpers re-exports those functions for the poster browser.
- `kit.mjs`: palettes and building blocks (buildings, skylines, clouds, the clock tower, ornaments).
- `hero.mjs`: the home scene, written into the `<!-- world:hero -->` block of `index.html`.
- `plates.mjs`: the shared district illustrations, written to [world/](world/).
- `cupola.mjs`, `observatory.mjs`: the hilltop observatory and its night, drawn apart because both are intricate.
- `motion.mjs`: how things move. `turn`, `show` and `move` take a list of `[second, pose]` on one clock.
- `night.mjs`: the night palette. The build writes night banners and the hero's night colours.

The build also writes a `-still.svg` copy of every SVG banner and swaps them in under reduced motion
(`/* world:still */`), because browsers do not pass that setting into background images. Motion follows
one wind (left to right) and one light source per scene. Hero animations pause off screen.

The six city entrances use [the same player](world/player.js) as Writing. Each loads only its own pair
and [the shared drawing tools](world/stories/atlas.js). A mapmaker draws the crossing on Home, two
paint crews leave room for a gangway on Work, and a folded chart hides a star on ML. A one-seat boat
becomes a lunch outing on Projects, a student makes room in a full lecture hall on About, and a stray
brings the sign painter a way home on the missing page. The foreground on Home is transparent over the
existing clockwork, and steps out of the way in Blueprint.

Motion tells a short story, a different one in each place:

- One clock per place. Every gesture in a chain is timed on it, so a cause always comes just before its answer.
- Home: the bells strike, rings cross the water, boats rock and birds lift, a lamp flashes back, the
  telescope catches it and passes a spark along. In Blueprint a drafting line sweeps once and the gear train shows.
- The shared district plates remain available for detail pages and share art. Works: the passing train drives the signal and the smithy. Observatory: the telescope follows a comet.
  Market: one gust crosses the stalls in order. Library: a page drifts from the shelf down to a boat.
  About: bells, water rings and a lamp answered from a boat. 404: a crane tries the clock in its socket.
  Dusk, at the foot of pages without their own ending: a traveller trims the terrace lamps, the last one rings the tower bell, and
  the telescope finds the evening star.
- The Writing index selects [the ink whale](world/stories/writing.js) for [the player](world/player.js).
  A writer helps the calf take flight; it calls across the harbor and finds its parent. Each illustration has
  its own 12-second visible clock, pause and replay. The static city and foreground frame a smaller moving
  canvas. Keep the action inside its bounds and the central 700 units of the 420-unit stage. The header
  opens on a painted frame; reduced motion and script-free visits use the flight and reunion posters.
- The eight Work cases and eight ML & Research cases each load their own pair by project slug. They share the
  [city and drawing tools](world/stories/atelier.js), not the action. Rebuild each affected pair with
  `node tools/world/build.mjs --story <slug>`. The case banner is 170px tall on phones. Leave room for the
  controls at bottom right. The opening frame gives the page’s existing reading font a head start where the
  page hasn't already preloaded it, so rewrapping text doesn't move the footer as the picture appears.
- The 27 [individual Projects & Fun stories](world/stories/personal/) use the same player. The [market arcade](world/stories/market.js)
  provides drawing tools, scenery and planted steps. Each page loads its own pair, not the rest of the collection.
  The opening and two stills in each theme use the same drawing functions as playback. Keep the walking plane
  at y = 337 and motion between the piers, clear of the control at the lower right.
- The [essay illustrations](world/stories/essays/) use the same player. Each page loads just its own pair and
  the [shared harbor and cast](world/stories/margins.js). The canonical address selects the story, so cloning
  a page for a new post keeps the library and dusk scenes until the new post gets its own illustrations.
  Rebuild an essay’s opening and stills with `node tools/world/build.mjs --story essays/nfl-week-7-2026`,
  substituting the essay slug. Rebuild all pairs after changing the shared cast. The quay ends at y = 344;
  moving figures leave through the columns at the sides of the central 700 units.
- Put the main gesture where a 390px screen looks, not at the far edges, and keep headings and text still.
- The undrawn state is the picture: a part that exists only while moving starts at `opacity="0"`, and
  everything else rests in a pose that looks finished, since the still copy drops the timing.
- The controls belong to the same city: the header mark carries a planet at the reader's hour, the day and night
  dial turns the coming sky into place, and a change of light spreads from it. Words never move, and a response
  only draws a line, turns a star or passes an arrow through its window.
- Hero timing and night colours are written to the `<!-- world:style -->` block of `index.html`, since only home
  draws them. Its keyframe names must not repeat any in `portfolio.css`. Banner names stay inside their own file.

## Helpers

- `python3 tools/site/new_case.py <spec.json>` writes short project pages from `{slug, title, description, body_html, action?}` and their share picture; add each to `projects/index.html` and `sitemap.xml` with a `lastmod`.
- `python3 tools/site/social.py` redraws the home share picture from its introduction and every other page’s picture from its banner and title. Run `python3 tools/site/posts.py sync` afterward to refresh article image addresses in structured data. Drawing needs Pillow and Chrome's headless shell (set `CHROME` to choose the file).
- `python3 tools/site/icons.py` redraws `favicon.ico` and `apple-touch-icon.png` from `favicon.svg`, leaving out its `fine` engraving below 40px. It needs `rsvg-convert`.
- `python3 tools/site/refresh_activity.py` refreshes the Projects activity chart from public GitHub events (needs `gh`).
- `uv run tools/site/fonts.py` cuts both Newsreader files again from the pinned original; add a new character to its `CHARACTERS` first. `--check` fails if any page uses a character those files lack.
- `python3 tools/site/prune_css.py` removes styles no page uses; `--check` fails if any remain.
- `python3 tools/site/ping_indexnow.py` submits updated `sitemap.xml` URLs to IndexNow (`--dry-run`, `--since YYYY-MM-DD`, `--check`).

## Checks

Browser checks need [agent-browser](https://github.com/vercel-labs/agent-browser) on `PATH`, with its Chrome: `npm install -g agent-browser`, then `agent-browser install`. `theme.mjs` does not find that Chrome by itself: set `CHROME` to the browser binary under `~/.agent-browser/browsers/`.

Only drawing new share pictures needs Pillow (`python3 -m pip install --user Pillow`).

Serve with `python3 tools/check/serve.py 4173` (caching off). Export `AGENT_BROWSER_SESSION=portfolio-verify` before the first check so this run has its own browser session; the scripts inherit it. Close only that session with `agent-browser close`, never `agent-browser close --all`. Then:

- `node tools/check/pages.mjs`: every page at desktop and phone width, metadata, links, old bookmarks, writing lists and sitemap.
- `node tools/check/a11y.mjs`: axe-core (WCAG 2.1 AA) on the main pages, day and night, at both widths.
- `node tools/check/theme.mjs [--root <dir>]`: theme and browser color through first paint, changes, reload and Back.
- `node tools/check/frames.mjs <out-dir> [base] [--theme day|night] [--reduced] [--width 1440] [--paths /a,/b]`: screenshots of every page's top and bottom, waiting for fonts and finite animations to settle.
- `node tools/check/motion.mjs <out-dir> [base] [--paths …] [--width 1440] [--theme day|night] [--frames 8] [--gap 400]`: numbered banner and footer frames per page.
- `node tools/check/entrances.mjs`: verify the six pairs of stills, action crops, stair contacts and the painter’s crossing behind the post.
- `node tools/check/writing.mjs`: check the writer's six planted steps and the column and bridge masks at both widths by day and night.
- `node tools/check/cases.mjs`: check the 16 Work and ML case routes, parents, names, reduced-motion posters and distinct actor silhouettes.
- `node tools/check/personal.mjs [base]`: check the 27 project pairs, stills, movement bounds, front masks, credits, captures and return links.
- `node tools/check/project-replay.mjs [base]`: let both scenes finish, replay the header, then check that the footer still starts from the beginning.
- `node tools/check/essays.mjs`: compare the action in all 36 essay illustrations, the runner’s planted steps behind the column and the backwards step after the handoff.
- `node tools/check/worlddiff.mjs <baseline-rev>`: fails when a still plate loses or changes a shape except the reviewed allowances in the script.

See the [verification guide](.claude/skills/verify-portfolio/SKILL.md) for individual checks and browser steps.
