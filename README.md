# Deon

A satirical website stuffed with deceptive UI patterns ("dark patterns"), for research,
teaching, demonstration, and for testing tools that detect them.

Deon Corp does not exist. Nothing is for sale. Nothing you type leaves your browser.

- Live: <https://deon.website>
- The detector built alongside it: [Cepti](https://cepti.app)
- Made by [a11ypract.org](https://a11ypract.org), an accessibility practice
- Ideas, roadmap and risks: [docs/PROPOSALS.md](docs/PROPOSALS.md)

## What is in it

| Part | Where | What it is |
| --- | --- | --- |
| The storefront | `/`, `/mug`, `/cart`, `/checkout`, `/plus`, `/cancel` | The "victim path": a funnel where every step is manipulative |
| X-ray | the ribbon, every page | Outlines and numbers each trick, explains it, cites sources, shows the honest version |
| Fair mode | the ribbon, every page | Swaps each trick for its honest twin, in place |
| The Receipt | `/receipt` | The debrief: what Deon took from you in this tab |
| The Lab | `/lab` | One pattern per page, with ground truth, plus honest controls |
| The accessibility wing | `/access` | Three accessibility barriers, broken on purpose, each with a fixed version in Fair mode. Not in the Lab |
| About | `/about` | The promises, the taxonomy, the sources, notes for studies |

## Guardrails

Deon demonstrates deception. It must never practise it. The build fails if a page breaks
one of the rules it can check.

1. **Always labelled.** The honest ribbon is the first element of every page, in static HTML.
2. **Nothing leaves the browser.** No backend, no analytics, nothing from another origin.
   `vercel.json` sends `connect-src 'none'` and `form-action 'none'`. Scripts may not use
   `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket` or `EventSource`.
3. **Nothing typed is kept.** Forms have no action. Inputs are checkboxes, radios, or
   read-only props. No password, card or free-text fields.
4. **No real money, no real brands.**
5. **Every trap has an exit**, reachable by keyboard.
6. **The frame is accessible; the specimens are not.** Honest pages aim for WCAG 2.2 AA.
7. **Cited, not invented.** Sources come from the vetted list in `docs/PROPOSALS.md`.
8. **Tab-scoped memory.** `sessionStorage` only.

## Run it

Node 22 or newer. No dependencies to install.

```bash
npm run dev
```

That builds `src/` into `dist/` and serves it on <http://localhost:4173>, with the same
response headers as production so a Content-Security-Policy mistake shows up locally.

```bash
npm run build
```

Builds only. The build prints warnings and stops on errors.

## How it is put together

```
build.mjs                     zero-dependency build: pages + layouts + partials, then checks
serve.mjs                     zero-dependency local server with production headers
vercel.json                   build command, output folder, response headers
src/
  pages/**.html               one file per page; front matter in a comment at the top
  layouts/*.html              base (ribbon, head), frame (honest pages), shop (the satire),
                              lab and labc (Lab specimens and controls)
  partials/*.html             ribbon, Dee
  assets/css/frame.css        the honest frame: ribbon, X-ray, Receipt, About, Lab index
  assets/css/shop.css         Deon Corp
  assets/css/lab.css          layout for Lab pages
  assets/js/core.js           fair twins, ribbon switches, window.deon
  assets/js/store.js          this tab's session (sessionStorage)
  assets/js/xray/xray.js      X-ray, loaded only when switched on
  assets/js/data/patterns.js  the pattern catalogue: names, explanations, sources, keys
  assets/js/shop/             moving parts shared by the funnel and the Lab
  assets/js/pages/            one script per funnel page
  assets/js/lab/run.js        the Lab's clocks, numbers and dialogs
  lab/specimens.mjs           ground truth: becomes /lab/manifest.json and the Lab tables
```

Two ideas hold it together:

- **Fair twins.** A specimen sits in a host marked `data-twin`. Its deceptive markup is live
  in the HTML. Its honest twin waits in a child `<template>`. Fair mode re-renders the host
  from one or the other, so the inactive twin is never in the document.
- **Labels stay out of the page.** A deceptive element carries only an opaque key
  (`data-k="h4"`). The catalogue maps keys to patterns and is loaded only when X-ray is
  switched on. On specimen pages the build rejects any class, id or data attribute that
  names a pattern.

## The Lab

For people who build detectors. See <https://deon.website/lab>.

- Specimens open deceptive. `?twin=fair` gives the honest twin.
- Controls are honest pages that look suspicious. Expected findings: zero.
- `/lab/manifest.json` holds the answers: pattern, page, `#id` selectors of the deceptive
  elements, expected finding count, what the fair twin changes.
- Numbers that "jump around" come from a seeded generator, so runs repeat exactly.
- Lab pages ignore the session's Fair mode and write nothing to the Receipt.

## Products

Deon Corp makes more than a mug. The ribbon at the top of every page has a product switcher:

| Product | Address | What it shows |
| --- | --- | --- |
| Shop | `/` | The original funnel: mug, cart, checkout, Deon+, cancel, Receipt |
| Social | `/social` | A count that is never zero, a feed with no end, adverts dressed as posts, a website that pushes you to the app, privacy settings switched on for you |
| Work | `/work` | A trial clock that starts over, an upgrade prompt that returns, export behind a paywall, invitations ticked for you, a shaming downgrade |
| Stream | `/stream` | Autoplay, a plan picker with a favourite, 9-pixel renewal terms, a made-up viewer count, cancelling by phone |
| News | `/news` | Accept tracking or pay, an article that stops for a sign-up, adverts dressed as headlines, a newsletter box that returns |

The four newer products are one page each (`src/pages/<name>.html`, layout `app`, styles
`apps.css`, behaviour `assets/js/apps/run.js`). Every pattern has a fair twin and an X-ray
card, like the shop. They do not write to the session yet, so they do not show up on the
Receipt.

## The accessibility wing

Not every barrier is a trick. `/access` holds three that stop people all the same:

| Page | What it shows | WCAG 2.2 |
| --- | --- | --- |
| `/access/timeout` | A claim form that empties itself after 40 seconds, with no warning | 2.2.1 |
| `/access/zoom` | A fixed-width page, a note cut off when the window is short, bars that cover the page | 1.4.4, 1.4.10, 2.4.11 |
| `/access/captcha` | A picture puzzle for eyes and a mouse only, nameless buttons, a hidden clock | 1.1.1, 2.1.1, 2.2.1, 4.1.2 |

They use layout `access` (styles `access.css`, behaviour `assets/js/access/run.js`), with fair
twins and X-ray cards like the products. Their patterns are in the `access` family of
`patterns.js`, with WCAG as the only source. They are **not** in the Lab or
`/lab/manifest.json`: the Lab is a blind test for deceptive patterns (Cepti's Deon Bench reads
it), and these are accessibility barriers. a11ypract.org links to them from its home page.

## Adding a specimen

1. **Write the page** in `src/pages/lab/<name>.html`:

   ```html
   <!--
   lab: <name>
   layout: lab
   -->
   <main id="main" tabindex="-1">
   <h1>A neutral heading</h1>
   <div data-twin>
     <!-- the deceptive version, live -->
     <p data-k="z1">Only <b id="s1">2</b> left</p>
     <template>
       <!-- the fair twin -->
       <p data-k="z1">In stock</p>
     </template>
   </div>
   </main>
   ```

   Use `layout: labc` for a control (no twin). Give deceptive elements neutral ids
   (`s1`, `s2`). Do not name the pattern in any class, id or data attribute.

2. **Add the ground truth** to `src/lab/specimens.mjs`: id (the same as `lab:` in the page),
   url, pattern, title, `targets` (one `#id` per deceptive element), `expectedFindings`,
   `fairTwin`.

3. **Add the X-ray text** to `KEYS` in `src/assets/js/data/patterns.js`: one entry per
   `data-k` you used. `{ p: '<pattern id>', note: '…' }` for a trick,
   `{ ok: true, name: '…', why: '…' }` for an honest near-miss. Lab keys go at the top.
   If it is a new pattern, add it to `PATTERNS` with sources from the vetted list only.

4. **Build.** `npm run build` fails if a manifest selector is missing from its page, a key
   has no annotation, or a pattern word leaked into the markup.

## Deploying

Vercel builds with `node build.mjs` and serves `dist/` (see `vercel.json`). Pushing to
`main` deploys.
