// After a production build: verify public HTML and optionally write/check discovery files.
// Uses the same build-time toolchain as generate-learning-index.cjs (esbuild/parse5).
const { buildSync } = require('esbuild');
const { parse } = require('parse5');
const { existsSync, readFileSync, readdirSync, writeFileSync } = require('node:fs');
const { parseArgs } = require('node:util');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../src/app');
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'write-discovery': { type: 'boolean' },
    origin: { type: 'string' },
  },
});
assert.ok(positionals.length <= 1, 'Provide at most one browser build directory');
const browser = path.resolve(positionals[0] || path.join(__dirname, '../../../dist/ml-platform/browser'));
const entry = `
import { publicPageMetadata, SITE_URL } from './page-metadata';
import { STUDY_SUBJECTS } from './studies/study-catalog';
import { LAB_INDEX, MANDARIN_INDEX } from './progress/learning-index';
const available = STUDY_SUBJECTS.flatMap(s => s.modules.filter(m => m.status === 'available' && m.route)
  .map(m => ({ path: m.route, alias: '/curso/' + s.id + '/' + m.kind + '/' + m.id })));
const canonicals = ['/', '/experimentos', '/linguas', ...available.map(m => m.path),
  ...LAB_INDEX.flatMap(m => m.lessons.map(l => '/experimentos/' + m.id + '/' + l.id)),
  ...MANDARIN_INDEX.map(t => '/linguas/mandarim/' + t.id)];
module.exports = { publicPageMetadata, SITE_URL, canonicals, available, LAB_INDEX };
`;
const result = buildSync({ stdin: { contents: entry, resolveDir: root }, bundle: true,
  platform: 'node', format: 'cjs', write: false, tsconfig: path.resolve(root, '../../../../tsconfig.json') });
const generated = { exports: {} };
new Function('module', 'exports', result.outputFiles[0].text)(generated, generated.exports);
const { publicPageMetadata, SITE_URL, canonicals, available, LAB_INDEX } = generated.exports;
const entries = [...canonicals.map(p => [p, p]), ...available.map(m => [m.alias, m.path])];
const titles = new Set();
const descriptions = new Set();
const images = new Set();
const expectedFiles = new Set();
const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value;
const children = node => node.childNodes || [];
function indexFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory()
    ? indexFiles(path.join(dir, e.name)) : e.name === 'index.html' ? [path.join(dir, e.name)] : []);
}
function page(htmlSource) {
  const doc = parse(htmlSource);
  const html = children(doc).find(n => n.tagName === 'html');
  const head = children(html).find(n => n.tagName === 'head');
  return { html, nodes: children(head) };
}

function verifyNonPublic(htmlSource, route) {
  const { html, nodes } = page(htmlSource);
  assert.equal(attr(html, 'lang'), 'pt-BR', route);
  assert.deepEqual(nodes.filter(n => n.tagName === 'meta' && attr(n, 'name') === 'robots')
    .map(n => attr(n, 'content')), ['noindex'], route);
  assert.ok(!nodes.some(n => attr(n, 'rel') === 'canonical' || attr(n, 'property') === 'og:url'), route);
}

for (const [route, canonical] of entries) {
  const file = path.join(browser, route, 'index.html');
  expectedFiles.add(file);
  const { html, nodes } = page(readFileSync(file, 'utf8'));
  const metadata = publicPageMetadata(canonical);
  assert.ok(metadata, route);
  assert.equal(attr(html, 'lang'), 'pt-BR', route);
  const value = (tag, name, key, attribute) => {
    const matches = nodes.filter(n => n.tagName === tag && attr(n, name) === key);
    assert.equal(matches.length, 1, `${route}: ${key} count`);
    return attr(matches[0], attribute);
  };
  const meta = (property, key = 'property') => value('meta', key, property, 'content');
  const titleNodes = nodes.filter(n => n.tagName === 'title');
  assert.equal(titleNodes.length, 1, route);
  const title = children(titleNodes[0]).map(n => n.value).join('');
  const description = meta('description', 'name');
  assert.equal(title, metadata.title, route);
  assert.equal(description, metadata.description, route);
  assert.equal(meta('og:title'), title, route);
  assert.equal(meta('og:description'), description, route);
  assert.equal(meta('og:type'), 'website', route);
  assert.equal(meta('og:site_name'), 'VisuaLab', route);
  assert.equal(meta('og:locale'), 'pt_BR', route);
  assert.equal(value('link', 'rel', 'canonical', 'href'), SITE_URL + canonical, route);
  assert.equal(meta('og:url'), SITE_URL + canonical, route);
  assert.equal(meta('og:image'), SITE_URL + metadata.image.path, route);
  assert.equal(meta('og:image:type'), metadata.image.type, route);
  assert.equal(meta('og:image:width'), String(metadata.image.width), route);
  assert.equal(meta('og:image:height'), String(metadata.image.height), route);
  assert.equal(meta('og:image:alt'), metadata.image.alt, route);
  assert.ok(existsSync(path.join(browser, metadata.image.path)), `${route}: missing image`);
  images.add(metadata.image.path);
  assert.ok(!nodes.some(n => n.tagName === 'meta' && attr(n, 'name') === 'robots' && attr(n, 'content')?.includes('noindex')), route);
  if (route === canonical) {
    assert.ok(!titles.has(title), `${route}: duplicate title`);
    assert.ok(!descriptions.has(description), `${route}: duplicate description`);
    titles.add(title);
    descriptions.add(description);
  }
}
const tonePrototype = '/linguas/mandarim/tons';
const toneFile = path.join(browser, tonePrototype, 'index.html');
expectedFiles.add(toneFile);
verifyNonPublic(readFileSync(toneFile, 'utf8'), tonePrototype);
assert.deepEqual(new Set(indexFiles(browser)), expectedFiles, 'Prerendered HTML inventory differs from catalogue');
verifyNonPublic(readFileSync(path.join(browser, 'index.csr.html'), 'utf8'), 'index.csr.html');
verifyNonPublic(readFileSync(path.join(browser, '404.html'), 'utf8'), '404.html');
console.log(`SEO: ${canonicals.length} canonical pages, ${available.length} aliases, ${titles.size} unique titles/descriptions and ${images.size} existing share images verified.`);

const xmlText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const locations = canonicals.map(route => {
  const url = new URL(route, SITE_URL);
  assert.equal(url.href, SITE_URL + route, route);
  assert.equal(url.origin, SITE_URL, route);
  assert.equal(url.pathname, route, route);
  return `  <url><loc>${xmlText(url.href)}</loc></url>`;
});
const discovery = {
  '/sitemap.xml': [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locations,
    '</urlset>',
    '',
  ].join('\n'),
  '/robots.txt': `User-agent: *\nDisallow:\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
};

if (options['write-discovery']) {
  for (const [file, contents] of Object.entries(discovery)) {
    writeFileSync(path.join(browser, file), contents);
  }
  console.log(`SEO: sitemap.xml (${locations.length} URLs) and robots.txt written.`);
}

async function verifyHttp(origin) {
  async function request(route, status) {
    const response = await fetch(new URL(route, origin), {
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
    assert.equal(response.status, status, route);
    return response.text();
  }

  for (const [file, contents] of Object.entries(discovery)) {
    assert.equal(await request(file, 200), contents, file);
  }
  for (const [route, canonical] of entries) {
    const { nodes } = page(await request(route, 200));
    assert.deepEqual(nodes.filter(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical')
      .map(n => attr(n, 'href')), [SITE_URL + canonical], route);
  }

  verifyNonPublic(await request(tonePrototype, 200), tonePrototype);

  const missing = [
    '/rota-que-nao-existe',
    '/linguas/mandarim/texto-que-nao-existe',
    '/curso/curso-inexistente/teoria/modulo-inexistente',
    '/experimentos/id_invalido/licao',
    ...LAB_INDEX.map(m => `/experimentos/${m.id}/${missingLessonId(m.lessons)}`),
  ];
  for (const route of missing) {
    verifyNonPublic(await request(route, 404), route);
  }

  // Only the browser can tell whether the user imported this module.
  const localRoute = '/experimentos/modulo-local-exemplo/licao-local';
  verifyNonPublic(await request(localRoute, 200), localRoute);
  console.log(`SEO HTTP: ${entries.length} public pages/aliases, 2 discovery files, ${missing.length} errors and the browser-only fallback verified.`);
}

function missingLessonId(lessons) {
  let id = 'licao-que-nao-existe';
  while (lessons.some(lesson => lesson.id === id)) id += '-x';
  return id;
}

if (options.origin) {
  verifyHttp(options.origin).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
