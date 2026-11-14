#!/usr/bin/env node
/**
 * Deon build script. Zero dependencies, Node 22+.
 *
 *   src/pages/**.html        page bodies, each starting with a front-matter comment
 *   src/layouts/*.html       shells with a {{{content}}} slot; may chain through "layout:"
 *   src/partials/*.html      fragments, included with {{> name}}
 *   src/assets/              copied to dist/assets
 *   src/static/              copied to dist/ as-is
 *   src/lab/specimens.mjs    ground truth -> dist/lab/manifest.json and the Lab index
 *   src/assets/js/data/patterns.js   pattern catalogue -> the taxonomy on /about
 *
 * The build fails (exit code 1) when a check does not pass. The checks are the mechanical
 * part of the guardrails in docs/PROPOSALS.md section 2; see runChecks() below.
 */
import { readFile, writeFile, mkdir, rm, readdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://deon.website';

/* ---------- small helpers ---------- */

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out.sort();
}

/** Front matter is an HTML comment at the very top: one "key: value" per line. */
function parseFrontMatter(source, file) {
  const m = source.match(/^\s*<!--\r?\n([\s\S]*?)\r?\n-->\r?\n?/);
  if (!m) return { meta: {}, body: source };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${file}: bad front-matter line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: source.slice(m[0].length) };
}

/** {{> partial}}, {{{raw}}} and {{escaped}}. Nothing else: no loops, no conditions. */
function render(tpl, vars, partials, where, stack = []) {
  let out = tpl.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => {
    if (!(name in partials)) throw new Error(`${where}: unknown partial "${name}"`);
    if (stack.includes(name)) throw new Error(`${where}: partial "${name}" includes itself`);
    return render(partials[name], vars, partials, where, [...stack, name]);
  });
  const need = (key) => {
    if (!(key in vars)) throw new Error(`${where}: unknown variable "${key}"`);
    return vars[key];
  };
  out = out.replace(/\{\{\{\s*([\w-]+)\s*\}\}\}/g, (_, key) => String(need(key)));
  out = out.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_, key) => esc(need(key)));
  return out;
}

/** src/pages/lab/index.html -> "/lab";  src/pages/mug.html -> "/mug";  index.html -> "/" */
function routeOf(rel) {
  const noExt = rel.replace(/\.html$/, '').split(path.sep).join('/');
  if (noExt === 'index') return '/';
  if (noExt.endsWith('/index')) return '/' + noExt.slice(0, -'/index'.length);
  return '/' + noExt;
}

/** The markup that is live when the page loads: everything outside <template>. */
const liveMarkup = (html) => html.replace(/<template\b[\s\S]*?<\/template>/gi, '');
const templateBlocks = (html) => html.match(/<template\b[\s\S]*?<\/template>/gi) || [];
const idsIn = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

/* ---------- generated fragments ---------- */

function refLine(REFS, id) {
  const ref = REFS[id];
  if (!ref) throw new Error(`patterns.js: unknown reference "${id}"`);
  return ref;
}

/** The taxonomy on /about: one entry per pattern, with its anchor. */
function taxonomyHtml({ PATTERNS, REFS, FAMILIES }) {
  const parts = [];
  for (const family of FAMILIES) {
    const members = Object.values(PATTERNS).filter((p) => p.family === family.id);
    if (!members.length) continue;
    parts.push(`<section class="hf-fam" aria-labelledby="fam-${family.id}">`);
    parts.push(`<h3 id="fam-${family.id}">${esc(family.name)}</h3>`);
    parts.push(`<p>${esc(family.blurb)}</p>`);
    for (const p of members) {
      parts.push(`<article class="hf-entry" id="${p.id}" tabindex="-1" aria-labelledby="${p.id}-h">`);
      parts.push(`<h4 id="${p.id}-h">${esc(p.name)}</h4>`);
      parts.push(`<p>${esc(p.does)} ${esc(p.why)}</p>`);
      parts.push(`<p><strong>The honest version.</strong> ${esc(p.honest)}</p>`);
      parts.push('<p class="hf-entry__k">Who covers it</p><ul class="hf-refs">');
      for (const [refId, how] of p.refs) {
        parts.push(`<li><span class="hf-refs__src">${esc(refLine(REFS, refId).label)}</span>: ${esc(how)}</li>`);
      }
      for (const [sc, name, note] of p.wcag || []) {
        parts.push(`<li><span class="hf-refs__src">WCAG 2.2, ${esc(sc)} ${esc(name)}</span>: ${esc(note)}</li>`);
      }
      parts.push('</ul>');
      if (p.where?.length) {
        const links = p.where.map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`).join(', ');
        parts.push(`<p class="hf-entry__where">See it on: ${links}</p>`);
      }
      parts.push('</article>');
    }
    parts.push('</section>');
  }
  return parts.join('\n');
}

/** The reference list on /about. Links only where the catalogue gives a URL. */
function referencesHtml({ REFS }) {
  const items = Object.values(REFS).map((ref) => {
    const text = esc(ref.full);
    return ref.url
      ? `<li>${text} <a href="${esc(ref.url)}" rel="noopener noreferrer">${esc(ref.url.replace(/^https:\/\//, ''))}</a></li>`
      : `<li>${text}</li>`;
  });
  return `<ul class="hf-reflist">\n${items.join('\n')}\n</ul>`;
}

/** The two tables on /lab, straight from the manifest source so they cannot drift. */
function labIndexHtml(lab) {
  const rows = lab.specimens.map((s, i) => {
    const no = String(i + 1).padStart(2, '0');
    return `<tr>
<th scope="row"><span class="hf-no">${no}</span> <a href="${esc(s.url)}">${esc(s.title)}</a></th>
<td><code>${esc(s.pattern)}</code></td>
<td class="hf-num-cell">${s.expectedFindings}</td>
<td>${esc(s.fairTwin)} <a href="${esc(s.url)}?twin=fair" aria-label="Open the fair twin of specimen ${no}, ${esc(s.title)}">Open fair twin</a></td>
</tr>`;
  });
  const controls = lab.controls.map((c, i) => `<tr>
<th scope="row"><span class="hf-no">C${i + 1}</span> <a href="${esc(c.url)}">${esc(c.title)}</a></th>
<td class="hf-num-cell">0</td>
<td>${esc(c.why)}</td>
</tr>`);
  return {
    specimens: `<div class="hf-tablewrap" role="region" aria-labelledby="lab-specimens-h" tabindex="0">
<table class="hf-table">
<caption class="hf-vh">Specimens: one deceptive pattern per page</caption>
<thead><tr><th scope="col">Specimen</th><th scope="col">Pattern</th><th scope="col">Expected findings</th><th scope="col">Fair twin</th></tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table>
</div>`,
    controls: `<div class="hf-tablewrap" role="region" aria-labelledby="lab-controls-h" tabindex="0">
<table class="hf-table">
<caption class="hf-vh">Controls: honest pages that look suspicious</caption>
<thead><tr><th scope="col">Control</th><th scope="col">Expected findings</th><th scope="col">Why it is honest</th></tr></thead>
<tbody>
${controls.join('\n')}
</tbody>
</table>
</div>`,
  };
}

/* ---------- checks ---------- */

/**
 * Words that name a deceptive pattern (or give away that something is a decoy). On specimen
 * pages they must not appear in class, id, name, for or data-* attributes, so a detector
 * cannot read the answer off the markup. Matched against whole words: "manage" is fine,
 * "nag" is not.
 */
const LABEL_WORD =
  /^(nag(ging)?|tricky?|fake[ds]?|dark|drip(ping)?|roach|bait|decoy|honest|sham(e|ed|ing)|urgen(t|cy)|scarc(e|ity)|bur(y|ied)|lopsided|countdown|control|patterns?|decept\w*|deceiv\w*|sneak\w*|precheck\w*|preselect\w*|confirmsham\w*|asymmetr\w*|manipul\w*|misdirect\w*|obstruct\w*|specimen|victim)$/;
const labelWordIn = (text) => text.toLowerCase().split(/[^a-z]+/).find((word) => LABEL_WORD.test(word));

function runChecks({ pages, lab, catalogue, jsFiles }) {
  const errors = [];
  const warnings = [];
  const fail = (msg) => errors.push(msg);
  const byRoute = new Map(pages.map((p) => [p.route, p]));

  for (const page of pages) {
    const { html, route } = page;
    const live = liveMarkup(html);

    // Guardrail 1: the honest ribbon is in the static HTML of every page, before anything else.
    const bodyStart = html.indexOf('<body');
    const firstTag = html.slice(bodyStart).match(/<body[^>]*>\s*<([a-z]+)[^>]*class="([^"]*)"/i);
    if (!firstTag || !/\bhf-ribbon\b/.test(firstTag[2])) fail(`${route}: the ribbon must be the first element in <body>`);
    if (!/satire/i.test(live.slice(bodyStart, bodyStart + 1500))) fail(`${route}: the ribbon must say this is satire`);

    // CSP: no inline scripts, no inline handlers, no javascript: URLs.
    for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
      if (!/\ssrc="\/[^"]+"/.test(m[1])) fail(`${route}: inline or external <script> is not allowed: <script${m[1]}>`);
    }
    if (/\son[a-z]+\s*=/i.test(html)) fail(`${route}: inline event-handler attribute found`);
    if (/javascript:/i.test(html)) fail(`${route}: javascript: URL found`);

    // Guardrail 2: nothing is loaded from another origin. Plain links (<a href>) are fine.
    for (const m of html.matchAll(/<(link|script|img|source|iframe|video|audio|object|embed|use|image)\b[^>]*?\s(?:src|href|data|srcset|xlink:href)="([^"]+)"/gi)) {
      const [, tag, url] = m;
      const metaLink = tag.toLowerCase() === 'link' && /rel="canonical"/.test(m[0]);
      if (/^(https?:)?\/\//.test(url) && !metaLink) fail(`${route}: <${tag}> loads from another origin: ${url}`);
    }
    if (/<(iframe|object|embed|canvas)\b/i.test(html)) fail(`${route}: <iframe>, <object>, <embed> and <canvas> are not used on this site`);
    if (/@import|url\(\s*['"]?(https?:)?\/\//i.test(html)) fail(`${route}: external URL inside a style`);

    // Guardrail 3: nothing typed is kept, so nothing can be typed. Checkboxes, radios and
    // read-only props only. No password, card, or free-text fields at all.
    for (const m of html.matchAll(/<input\b([^>]*)>/gi)) {
      const type = (m[1].match(/\stype="([^"]+)"/) || [, 'text'])[1].toLowerCase();
      const readOnly = /\sreadonly\b/.test(m[1]);
      if (type === 'checkbox' || type === 'radio') continue;
      if ((type === 'email' || type === 'text') && readOnly) continue;
      fail(`${route}: <input type="${type}"> is not allowed (only checkbox, radio, or a read-only prop)`);
    }
    if (/<(textarea|select)\b/i.test(html)) fail(`${route}: <textarea> and <select> are not used on this site`);
    if (/contenteditable/i.test(html)) fail(`${route}: contenteditable is not allowed`);
    for (const m of html.matchAll(/<form\b([^>]*)>/gi)) {
      if (/\saction=/.test(m[1])) fail(`${route}: <form> must not have an action`);
    }

    // Unique ids in the live markup, and inside each twin template on its own.
    const seen = new Set();
    for (const id of idsIn(live)) {
      if (seen.has(id)) fail(`${route}: duplicate id "${id}"`);
      seen.add(id);
    }
    for (const block of templateBlocks(html)) {
      const inner = new Set();
      for (const id of idsIn(block)) {
        if (inner.has(id)) fail(`${route}: duplicate id "${id}" inside one <template>`);
        inner.add(id);
      }
    }

    // Internal links and assets resolve.
    for (const m of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
      const target = m[1];
      if (byRoute.has(target)) continue;
      if (existsSync(path.join(DIST, target)) && target !== '/') continue;
      fail(`${route}: broken internal link ${target}`);
    }

    // Every X-ray key on the page has an annotation.
    for (const m of html.matchAll(/\sdata-k="([^"]+)"/g)) {
      if (!catalogue.KEYS[m[1]]) fail(`${route}: data-k="${m[1]}" has no entry in KEYS (src/assets/js/data/patterns.js)`);
    }

    // Labels stay out of the DOM on specimen pages.
    if (page.meta.specimen === 'yes') {
      if (/<!--/.test(html)) fail(`${route}: HTML comment left in a specimen page`);
      const body = html.slice(bodyStart);
      for (const m of body.matchAll(/\s(class|id|name|for|data-[\w-]+)(?:="([^"]*)")?(?=[\s>])/g)) {
        const [, attr, value = ''] = m;
        // The honest frame's own chrome is exempt: it is not a specimen and says what it is.
        const tokens = value.split(/\s+/).filter((token) => token && !token.startsWith('hf-'));
        const hit = tokens.map(labelWordIn).find(Boolean) || (attr.startsWith('data-') && !attr.startsWith('data-hf') ? labelWordIn(attr.slice(5)) : null);
        if (hit) fail(`${route}: pattern word "${hit}" in markup: ${m[0].trim()}`);
      }
    }
  }

  // Annotations that no page uses are probably typos.
  const usedKeys = new Set(pages.flatMap((p) => [...p.html.matchAll(/\sdata-k="([^"]+)"/g)].map((m) => m[1])));
  for (const key of Object.keys(catalogue.KEYS)) {
    if (!usedKeys.has(key)) warnings.push(`KEYS.${key} is not used on any page`);
  }
  for (const [key, entry] of Object.entries(catalogue.KEYS)) {
    if (!entry.ok && !catalogue.PATTERNS[entry.p]) fail(`KEYS.${key}: unknown pattern "${entry.p}"`);
  }
  for (const p of Object.values(catalogue.PATTERNS)) {
    for (const [refId] of p.refs) if (!catalogue.REFS[refId]) fail(`patterns.js: ${p.id} cites unknown reference "${refId}"`);
    for (const [href] of p.where || []) {
      if (byRoute.has(href)) continue;
      if (href.startsWith('/lab/')) warnings.push(`patterns.js: ${p.id} points to ${href}, which is not built (yet)`);
      else fail(`patterns.js: ${p.id} points to missing page ${href}`);
    }
    if (!p.receipt) fail(`patterns.js: ${p.id} needs a one-line "receipt" explanation`);
  }

  // Files that every page's <head> points to.
  for (const file of ['og.png', 'favicon.svg', 'robots.txt']) {
    if (!existsSync(path.join(DIST, file))) fail(`${file} is missing from src/static`);
  }

  // X-ray cards and the Receipt link to /about#<pattern id>.
  const about = byRoute.get('/about');
  if (about) {
    const anchors = new Set(idsIn(about.html));
    const missing = Object.keys(catalogue.PATTERNS).filter((id) => !anchors.has(id));
    if (missing.length) warnings.push(`/about has no anchor for: ${missing.join(', ')} (X-ray and the Receipt link to /about#<pattern id>; the {{{taxonomy}}} slot provides them)`);
  }

  // A key defined twice in an object literal is not an error in JavaScript: the later one
  // silently wins. In the catalogue that would put the wrong card on a specimen.
  for (const [name, dupes] of Object.entries(catalogue.__duplicates || {})) {
    for (const key of dupes) fail(`patterns.js: ${name}.${key} is defined more than once (the later definition would silently win)`);
  }

  // The manifest: every selector is a stable id that exists in the live markup of its page.
  const urls = new Set();
  for (const s of [...lab.specimens, ...lab.controls]) {
    if (urls.has(s.url)) fail(`manifest: duplicate url ${s.url}`);
    urls.add(s.url);
    const page = byRoute.get(s.url);
    if (!page) {
      fail(`manifest: ${s.id} points to ${s.url}, which is not a built page`);
      continue;
    }
    if (page.meta.lab !== s.id) fail(`manifest: page ${s.url} declares lab "${page.meta.lab}", expected "${s.id}"`);
    const live = liveMarkup(page.html);
    const liveIds = new Set(idsIn(live));
    for (const t of s.targets || []) {
      if (!/^#[A-Za-z][\w-]*$/.test(t.selector)) {
        fail(`manifest: ${s.id} selector "${t.selector}" must be a single #id`);
        continue;
      }
      if (!liveIds.has(t.selector.slice(1))) fail(`manifest: ${s.id} selector ${t.selector} is missing from ${s.url}`);
    }
    if (s.targets && typeof s.expectedFindings !== 'number') fail(`manifest: ${s.id} needs a numeric expectedFindings`);
  }
  for (const page of pages) {
    if (page.meta.lab && ![...lab.specimens, ...lab.controls].some((s) => s.id === page.meta.lab)) {
      fail(`${page.route}: lab page has no manifest entry (src/lab/specimens.mjs)`);
    }
  }

  // Guardrails 2 and 8 in the scripts: no network APIs, no storage other than sessionStorage.
  const banned = [
    [/\bfetch\s*\(/, 'fetch()'],
    [/XMLHttpRequest/, 'XMLHttpRequest'],
    [/sendBeacon/, 'sendBeacon'],
    [/\bWebSocket\b/, 'WebSocket'],
    [/\bEventSource\b/, 'EventSource'],
    [/localStorage/, 'localStorage'],
    [/indexedDB/i, 'IndexedDB'],
    [/document\.cookie/, 'document.cookie'],
    [/\beval\s*\(/, 'eval()'],
    [/new\s+Function\b/, 'new Function'],
  ];
  for (const { rel, code } of jsFiles) {
    const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
    for (const [re, name] of banned) if (re.test(bare)) fail(`${rel}: ${name} is not allowed`);
  }

  return { errors, warnings };
}

/**
 * Top-level keys that appear more than once inside `export const NAME = { ... };`.
 * A light scan of the source, good enough for this file's one-entry-per-line style:
 * it looks at lines indented by exactly two spaces that start with a key and a colon.
 */
function duplicateKeys(source, names) {
  const out = {};
  for (const name of names) {
    const start = source.indexOf(`export const ${name} = {`);
    if (start < 0) continue;
    const end = source.indexOf('\n};', start);
    const seen = new Set();
    const dupes = new Set();
    for (const line of source.slice(start, end).split('\n')) {
      const m = line.match(/^ {2}(?:'([^']+)'|([A-Za-z_$][\w$]*))\s*:/);
      if (!m) continue;
      const key = m[1] || m[2];
      if (seen.has(key)) dupes.add(key);
      seen.add(key);
    }
    if (dupes.size) out[name] = [...dupes];
  }
  return out;
}

/* ---------- build ---------- */

async function build() {
  const started = Date.now();
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  // Static files and assets first, so the link check can see them.
  if (existsSync(path.join(SRC, 'static'))) await cp(path.join(SRC, 'static'), DIST, { recursive: true });
  await cp(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });

  const partials = {};
  for (const file of await walk(path.join(SRC, 'partials'))) {
    partials[path.basename(file, '.html')] = (await readFile(file, 'utf8')).trim();
  }
  const layouts = {};
  for (const file of await walk(path.join(SRC, 'layouts'))) {
    layouts[path.basename(file, '.html')] = parseFrontMatter(await readFile(file, 'utf8'), file);
  }

  const cataloguePath = path.join(SRC, 'assets/js/data/patterns.js');
  const catalogue = { ...(await import(pathToFileURL(cataloguePath).href)) };
  catalogue.__duplicates = duplicateKeys(await readFile(cataloguePath, 'utf8'), ['REFS', 'PATTERNS', 'KEYS']);
  const lab = (await import(pathToFileURL(path.join(SRC, 'lab/specimens.mjs')).href)).default;
  const labTables = labIndexHtml(lab);
  const labNumber = (id) => {
    const i = lab.specimens.findIndex((s) => s.id === id);
    if (i >= 0) return String(i + 1).padStart(2, '0');
    const j = lab.controls.findIndex((c) => c.id === id);
    if (j >= 0) return `C${j + 1}`;
    return '';
  };

  const shared = {
    site: SITE,
    year: String(new Date().getUTCFullYear()),
    taxonomy: taxonomyHtml(catalogue),
    references: referencesHtml(catalogue),
    lab_specimens: labTables.specimens,
    lab_controls: labTables.controls,
    lab_count: String(lab.specimens.length),
    lab_control_count: String(lab.controls.length),
  };

  const pages = [];
  const pagesDir = path.join(SRC, 'pages');
  for (const file of await walk(pagesDir)) {
    if (!file.endsWith('.html')) continue;
    const rel = path.relative(pagesDir, file);
    const route = routeOf(rel);
    const { meta, body } = parseFrontMatter(await readFile(file, 'utf8'), rel);
    if (meta.lab) {
      // Specimen pages get a neutral title and description: the pattern name stays out of the page.
      const no = labNumber(meta.lab);
      const what = no.startsWith('C') ? 'control' : 'specimen';
      meta.title ??= `Lab ${what} ${no} | Deon (satire)`;
      meta.description ??= `Deon Lab ${what} ${no}. Deon is a satirical demonstration of deceptive design by a11ypract.org. Nothing is for sale.`;
    }
    for (const key of ['title', 'description', 'layout']) {
      if (!meta[key]) throw new Error(`${rel}: front matter needs "${key}"`);
    }

    // Walk the layout chain once to collect defaults (page values win over layout values).
    const chain = [];
    for (let name = meta.layout; name; name = layouts[name].meta.layout) {
      if (!layouts[name]) throw new Error(`${rel}: unknown layout "${name}"`);
      chain.push(layouts[name]);
    }
    const merged = Object.assign({}, ...chain.map((l) => l.meta).reverse(), meta);
    // Scripts and styles add up along the chain (outermost layout first, the page last).
    for (const key of ['scripts', 'styles']) {
      merged[key] = [...chain.map((l) => l.meta[key]).reverse(), meta[key]].filter(Boolean).join(', ');
    }

    const is404 = route === '/404';
    const canonical = SITE + (route === '/' ? '/' : route);
    const list = (value) => (value ? value.split(',').map((s) => s.trim()).filter(Boolean) : []);
    const vars = {
      ...shared,
      ...merged,
      route,
      canonical,
      labno: meta.lab ? labNumber(meta.lab) : '',
      bodyClass: merged.bodyClass || '',
      ribbonClass: merged.ribbonClass || '',
      htmlAttrs: meta.lab ? ' data-lab' : '',
      ogTitle: merged.ogTitle || meta.title,
      robots: merged.robots ? `<meta name="robots" content="${esc(merged.robots)}">` : '',
      canonicalTag: is404 ? '' : `<link rel="canonical" href="${esc(canonical)}">`,
      styles: list(merged.styles).map((href) => `<link rel="stylesheet" href="/assets/css/${esc(href)}">`).join('\n'),
      scripts: list(merged.scripts).map((src) => `<script type="module" src="/assets/js/${esc(src)}"></script>`).join('\n'),
    };

    let html = render(body, vars, partials, rel);
    for (const layout of chain) html = render(layout.body, { ...vars, content: html }, partials, rel);

    // Mark the current page in navigation: <a href="/about" data-cur> -> aria-current="page".
    html = html.replace(/<a\b([^>]*?)\sdata-cur(?=[\s>])([^>]*)>/g, (tag, before, after) => {
      const href = (tag.match(/\shref="([^"]*)"/) || [])[1];
      return `<a${before}${href === route ? ' aria-current="page"' : ''}${after}>`;
    });
    // Source comments never ship: on specimen pages they could give the answer away.
    html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\n{3,}/g, '\n\n');

    const outFile = path.join(DIST, rel);
    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, html);
    pages.push({ rel, route, meta: merged, html });
  }

  // Ground-truth manifest for tool builders.
  const manifest = {
    version: 1,
    generated: new Date().toISOString(),
    specimens: lab.specimens.map(({ id, url, pattern, title, targets, expectedFindings, fairTwin }) => ({
      id, url, pattern, title, targets, expectedFindings, fairTwin,
    })),
    controls: lab.controls.map(({ id, url, title, why }) => ({ id, url, title, expectedFindings: 0, why })),
  };
  await mkdir(path.join(DIST, 'lab'), { recursive: true });
  await writeFile(path.join(DIST, 'lab/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  // Sitemap: the pages meant for people. The Lab is noindex.
  const indexable = pages.filter((p) => !p.meta.robots && p.route !== '/404').map((p) => p.route).sort();
  await writeFile(
    path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      indexable.map((r) => `  <url><loc>${SITE}${r === '/' ? '/' : r}</loc></url>`).join('\n') +
      `\n</urlset>\n`,
  );

  const jsFiles = [];
  for (const file of await walk(path.join(SRC, 'assets/js'))) {
    if (/\.m?js$/.test(file)) jsFiles.push({ rel: path.relative(ROOT, file), code: await readFile(file, 'utf8') });
  }

  const { errors, warnings } = runChecks({ pages, lab, catalogue, jsFiles });
  for (const w of warnings) console.warn(`warning: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    console.error(`\nBuild failed: ${errors.length} check${errors.length === 1 ? '' : 's'} did not pass.`);
    process.exit(1);
  }
  console.log(
    `Built ${pages.length} pages, ${lab.specimens.length} specimens and ${lab.controls.length} controls ` +
      `into dist/ in ${Date.now() - started} ms. All checks passed.`,
  );
}

build().catch((err) => {
  console.error(err.stack || String(err));
  process.exit(1);
});
