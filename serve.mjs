#!/usr/bin/env node
/**
 * Tiny static server for dist/. Zero dependencies.
 *
 * It behaves like the Vercel deployment where it matters for testing:
 *   - clean URLs: /mug serves dist/mug.html, /lab serves dist/lab/index.html,
 *     /mug.html and /lab/ redirect to the clean form;
 *   - the response headers come from vercel.json, so a Content-Security-Policy
 *     violation shows up locally exactly as it would in production;
 *   - unknown paths get dist/404.html with status 404.
 *
 *   node serve.mjs            # http://localhost:4173
 *   PORT=8080 node serve.mjs
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

/** Header rules from vercel.json. Sources only use the "(.*)" wildcard, so that is all we translate. */
const headerRules = (JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).headers || []).map((rule) => ({
  test: new RegExp('^' + rule.source.replace(/[.+?^${}|[\]\\]/g, '\\$&').replace(/\(\\\.\*\)|\(\.\*\)/g, '(.*)') + '$'),
  headers: rule.headers,
}));

const isFile = async (file) => {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
};

/** Map a URL path to a file inside dist/, or null. Never leaves dist/. */
async function resolve(urlPath) {
  const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const base = path.join(DIST, safe);
  if (base !== DIST && !base.startsWith(DIST + path.sep)) return null;
  for (const candidate of [base, base + '.html', path.join(base, 'index.html')]) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    pathname = url.pathname;
  }

  for (const rule of headerRules) {
    if (rule.test.test(pathname)) for (const h of rule.headers) res.setHeader(h.key, h.value);
  }
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  // Clean URLs, as Vercel does with cleanUrls: true and trailingSlash: false.
  let clean = pathname;
  if (clean.endsWith('.html')) clean = clean.slice(0, -'.html'.length);
  if (clean.endsWith('/index')) clean = clean.slice(0, -'index'.length);
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
  if (clean !== pathname) {
    res.writeHead(308, { Location: (clean || '/') + url.search });
    res.end();
    return;
  }

  let file = await resolve(pathname);
  let status = 200;
  if (!file) {
    file = path.join(DIST, '404.html');
    status = 404;
    if (!(await isFile(file))) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found. Run "node build.mjs" first?\n');
      return;
    }
  }
  const body = await readFile(file);
  res.writeHead(status, {
    'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
    'Content-Length': body.length,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(PORT, HOST, () => {
  console.log(`Deon is served from dist/ at http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
  console.log('Response headers (including the Content-Security-Policy) come from vercel.json.');
});
