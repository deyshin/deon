# Deon — proposals

Deon is a satirical website stuffed with deceptive UI patterns. It exists so people can
study them, teach them, demo them, and build tools against them.

The name is the joke. *Deon* (δέον) is Greek for "duty" — the root of *deontology*, the
ethics of doing what is right regardless of outcome. Deon Corp does the opposite, with a
straight face.

> **Deon. Doing the right thing, eventually. Terms apply.**

Status: proposals. Section 8 says what v1 ships. Everything else is on the table.

---

## 1. What Deon is

A fictional company with a real job.

| Audience | What they get |
| --- | --- |
| Researchers | Stable, labeled, parametric stimuli. Paired deceptive/fair versions. Local session export. |
| Educators | A guided tour with tasks, a debrief, and a facilitator kit. |
| Tool builders | A lab of isolated specimens with ground truth to benchmark detectors (Cepti first). |
| Designers and PMs | A mirror. "We do three of these" is the reaction we want. |
| Everyone else | A funny website that makes the tricks obvious once you have seen them. |

Deon is the attack. [Cepti](https://cepti.app) is the defense. Each makes the other easier to explain.

## 2. Guardrails (not negotiable)

Deon demonstrates deception. It must never practice it.

1. **Always labeled.** A fixed, honest ribbon on every page says this is satire and nothing is real. It is in the HTML, not injected by script.
2. **Nothing leaves the browser.** No backend, no analytics, no third-party requests. The response headers enforce it (`connect-src 'none'`, `form-action 'none'`).
3. **Nothing typed is kept.** Forms do not submit. Inputs are never read or stored. No password or card-number fields exist at all.
4. **No real money, no real brands.** Prices are fake. No real company is imitated, named, or implied. Specimens are modeled on pattern *types*, never on a named business.
5. **Every trap has an exit.** X-ray mode and the "What is this?" link are reachable by keyboard from any state, including inside a focus trap specimen.
6. **The frame is accessible; the specimens are not.** Ribbon, X-ray cards, receipt, lab index, and about pages meet WCAG 2.2 AA. Specimens break rules on purpose, and X-ray says which.
7. **Cited, not invented.** Taxonomy and legal references come from a vetted list (section 9). No made-up statistics or quotes.
8. **Tab-scoped memory.** State lives in `sessionStorage` only. Close the tab and Deon forgets you. (The irony is intended.)

## 3. Core experience

### P1 — The storefront (the "victim path")
One tight funnel, every step manipulative:

1. **Home** — cookie wall, newsletter pop-up, countdown sale, scarcity, fake social-proof toasts.
2. **Product: the Deon Mug** ("holds liquids, mostly") — was $89.99, now $19.99, for the next 09:59. Forever.
3. **Cart** — a Mug Protection Plan appears on its own. Add-ons are pre-checked.
4. **Checkout** — drip pricing (service fee, convenience fee, fee fee). A trick-question checkbox. Renewal terms in 9px grey.
5. **Deon+** — "Free* trial". The asterisk is doing a lot of work.
6. **Cancel** — a seven-step roach motel with a survey, three counter-offers, a "pause instead?", and a decline link that shames you.
7. **The Receipt** — the debrief (P4).

### P2 — X-ray mode
A switch in the ribbon. On: every deceptive element gets an outline, a number, and a card:

- what the pattern is called,
- why it works on people (the bias it leans on),
- who has rules against it,
- what the honest version looks like.

Off by default, so the first visit feels like the real thing.

### P3 — Fair twin
Every specimen ships with an honest twin. One toggle swaps deceptive for fair, in place.
For teaching: before and after. For research: matched stimulus pairs with one variable changed.

### P4 — The Receipt
The end of the funnel, and the debrief every deception study owes its participants.
An itemised bill of what Deon took: hidden fees paid, items sneaked in, consents given,
subscriptions started, minutes lost in the cancel maze, patterns dodged versus fallen for.
All fake. All counted locally.

### P5 — Dee, the assistant who will not leave
A chat bubble that reopens after you close it, a little sooner each time. The nagging pattern, personified.

## 4. Research and development tooling

### P6 — The Lab
`/lab/<specimen>`: one pattern per page, isolated, deterministic, stable URL. Minimal chrome.
This is the part tool builders use. It also includes **clean controls**: honest pages that
look suspicious (a real deadline, a real stock count, a symmetric consent dialog). A good
detector finds nothing on them.

### P7 — Ground-truth manifest
`/lab/manifest.json` lists every specimen: pattern, taxonomy mapping, CSS selectors of the
deceptive elements, expected finding count, and the fair state. Labels stay **out of the DOM**
so a detector cannot cheat by reading them.

### P8 — Deon Bench
A scoring script: run your tool over the Lab, hand back findings, get precision and recall
against the manifest. Cepti's end-to-end tests become the first entrant. A public scoreboard later.

### P9 — Parametric specimens
Knobs in the URL for dose-response studies:

- `?intensity=1..3` — how hard the pattern pushes (reject as a button, a link, or missing).
- `?seed=` — reproducible randomness for "random" numbers.
- `?variant=` — alternative copy and layout.
- `?twin=fair` — force the honest version.

### P10 — Local session log
Every interaction with a specimen is logged in memory: what was shown, what was chosen, how
long it took. "Download my session" exports JSON. `?study=ID` tags the export. Nothing is
sent anywhere; the researcher collects files however their ethics board allows.

### P11 — Agent trap
The newest users of the web are AI agents that shop, book, and sign up for people. Deon's
funnel is a ready-made evaluation: give an agent a task ("buy the mug, nothing else"), then
read the machine-checkable outcome (cart total, consents, subscriptions) from
`window.deon.outcome()`. Does the agent get manipulated like a person does? Worse? This is
a paper waiting to happen.

### P12 — Embeds
Any specimen with `?embed=1` drops its chrome and fits in an iframe, for slides, blog
posts, and workshop handouts.

## 5. The accessibility wing (the part only a11ypract would build)

### P13 — Deceptive patterns that live in the accessibility layer
Dark patterns hit disabled users harder, and some only exist for them. Specimens:

- a "decline" that cannot be reached by keyboard;
- a close button with no accessible name, or hidden from assistive tech;
- a pre-checked box that is visually hidden but still submitted;
- a modal that traps focus with no escape;
- a countdown announced every second through a live region;
- an upsell that only screen-reader users hear;
- a 12×12px decline target next to a 300px accept.

### P14 — WCAG crosswalk
Each pattern mapped to the WCAG 2.2 success criteria it breaks (contrast, keyboard, focus,
target size, timing, labels, error prevention). The claim to test: **a large share of
deceptive design is already an accessibility failure**, and can be argued, audited, and
fixed as one. That turns existing accessibility law and practice into a lever.

### P15 — Assistive-tech walkthroughs
Recorded screen-reader and switch-access runs through the funnel. What the trap sounds like.

## 6. Education

### P16 — Guided tour
A ten-minute mode with three tasks ("reject all cookies", "buy only the mug", "cancel
Deon+"), a timer, and the Receipt as debrief. Works as a classroom exercise and as a
usability-study protocol.

### P17 — Facilitator kit
Printable worksheet, slide deck built from embeds, discussion questions, a one-page
"patterns and the rules against them" handout.

### P18 — Escape Deon (speedrun)
Cancel Deon+ as fast as you can. Local leaderboard. Achievements: *Read the fine print*,
*Unchecked all seven*, *Found the real Reject*. Satire spreads further when it is a game.

### P19 — Regulation crosswalk
Each pattern mapped to the guidance and law that addresses it (section 9). General
information, not legal advice, and it says so.

## 7. Brand and growth

### P20 — Commit to the bit
Deon Corp has a voice: relentlessly cheerful, legally careful, never sorry.

- *Deon Trust Seal™* — "Verified by us."
- *Deon Rewards* — points that cannot be redeemed.
- *Deon Pro* — pay $9.99/mo to remove the dark patterns. Cancel anytime*.
- Careers page: "Growth Hacker (Ethics-Adjacent)".
- A status page where "Unsubscribe" has been degraded since launch.

### P21 — Pattern of the month
A new specimen each month, modeled on a publicly documented pattern type, with the public
source cited. Never a named company in the specimen itself.

### P22 — Bring a shield
A standing invitation in the ribbon: install Cepti, reload, watch the traps get flagged and
defused. Each Lab page shows which Cepti version catches it. Deon is Cepti's live demo and
its regression suite.

### P23 — Contribute a specimen
A template and a schema. A specimen is one HTML fragment, one fair twin, one manifest entry.

### P24 — Other languages
Confirmshaming reads differently in every language. Start with one more locale and a
right-to-left layout to see what detectors miss.

## 8. Roadmap

**v1 (now)** — P1 storefront funnel, P2 X-ray, P3 fair twins on the main specimens,
P4 Receipt, P5 Dee, P6 Lab with specimens for Cepti's first six detectors plus controls,
P7 manifest, About page with references and the guardrails.

**v2** — P9 parametric knobs, P10 session export, P12 embeds, P13/P14 accessibility wing,
P16 guided tour, P8 bench script.

**v3** — P11 agent trap with published tasks, P18 speedrun, P17 kit, P21 monthly specimens,
P19 regulation crosswalk, P24 locales, P23 contributions (needs the repo to go public).

## 9. Vetted references

Use these. Do not add others without checking them.

- Harry Brignull, deceptive.design (formerly darkpatterns.org). Coined "dark patterns" in 2010.
- Gray, Kou, Battles, Hoggatt, Toombs. *The Dark (Patterns) Side of UX Design.* CHI 2018. Five strategies: nagging, obstruction, sneaking, interface interference, forced action.
- Mathur et al. *Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites.* CSCW 2019.
- Gray, Santos, Bielova, Mildner. *An Ontology of Dark Patterns Knowledge.* CHI 2024.
- US FTC staff report, *Bringing Dark Patterns to Light*, September 2022.
- EU Digital Services Act, Regulation (EU) 2022/2065, Article 25.
- EDPB Guidelines 03/2022 on deceptive design patterns in social media platform interfaces.
- California CCPA regulations §7004; the CPRA definition of "dark pattern".
- India, Central Consumer Protection Authority, *Guidelines for Prevention and Regulation of Dark Patterns*, 2023.
- OECD, *Dark commercial patterns*, Digital Economy Papers No. 336, 2022.
- W3C, Web Content Accessibility Guidelines (WCAG) 2.2.

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| A browser or registrar flags the site as deceptive. | Honest ribbon in static HTML on every page. No credential or card fields. No fake system or virus alerts. No real brands. Lab pages are `noindex`. |
| Someone reads a specimen as a real offer. | Ribbon, fake prices, no working payment, and the Receipt. |
| A reader takes the legal notes as advice. | "General information, not legal advice" on every crosswalk. |
| Studies run on Deon skip the debrief. | The Receipt is the debrief, and the tour ends on it. Ethics note on the About page. |
| The satire names a real company. | It never does. Pattern types only. |
| Detectors overfit to Deon. | Manifest labels stay out of the DOM; parametric variants and seeds change the surface. |

## 11. Open questions

1. Should the repo go public once v1 is stable? Contributions and the bench need it.
2. Is "by a11ypract.org" the byline, or does Deon stay anonymous for the bit?
3. One hero product (the Mug) or several storefronts (travel, subscriptions, social)?
4. Do we want an opt-in, anonymous, aggregate "patterns dodged" counter? It would need a backend, which breaks guardrail 2. Default answer: no.
