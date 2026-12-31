import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const root = fileURLToPath(new URL('../..', import.meta.url));
// A valid link can still point to the last release after a shared asset changes.
execFileSync('uv', ['run', join(root, 'tools/site/assets.py'), '--check'], { stdio: 'inherit' });

function ab(...args) {
  return JSON.parse(execFileSync('agent-browser', ['--json', ...args], { encoding: 'utf8', maxBuffer: 4 << 20 }));
}

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name.startsWith('.') || name === 'tools' || name === 'node_modules') return [];
    if (statSync(path).isDirectory()) return pages(path);
    return name.endsWith('.html') ? ['/' + relative(root, path).replace(/index\.html$/, '')] : [];
  });
}

const SITE = 'https://michaelluochen.com';
const feeds = new Set(['/', '/about/', '/work/', '/ml/', '/projects/', '/writing/']);
const isPost = (url) => url.startsWith('/writing/') && url !== '/writing/';

// The archive pins a story and changes its order at runtime. Search engines and
// script-free readers must get the same links and metadata from the response alone.
async function readPage(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const all = (selector) => [...page.querySelectorAll(selector)];
  const meta = Object.fromEntries(all('meta').map((m) => [m.name || m.getAttribute('property'), m.content]));
  // Image.decode() can wait for a paint forever when the browser tab is hidden.
  const size = [];
  if (meta['og:image']) {
    const image = new URL(meta['og:image']);
    const preview = await fetch(image.pathname + image.search);
    if (!preview.ok) throw new Error(`${path}: share image returned ${preview.status}`);
    const bitmap = await createImageBitmap(await preview.blob());
    size.push(bitmap.width, bitmap.height);
    bitmap.close();
  }
  return {
    title: page.title, meta, size,
    canonical: page.querySelector('link[rel=canonical]')?.getAttribute('href'),
    rss: all('link[rel=alternate][type="application/rss+xml"]').map((l) => l.getAttribute('href')),
    blocks: all('script[type="application/ld+json"]').map((s) => s.textContent),
    refs: all('a[href],link[href],script[src],img[src],source[src]').map((a) => a.getAttribute('href') ?? a.getAttribute('src')),
    ids: all('[id]').map((el) => el.id),
    crumbs: all('.crumbs li').map((el) => [el.textContent.trim(), el.querySelector('a')?.getAttribute('href') || path]),
    archive: all('li[data-slug]').map((li) => ({ slug: li.dataset.slug, order: Number(li.dataset.publicationOrder),
      title: li.querySelector('h3 a').textContent, href: li.querySelector('h3 a').getAttribute('href') })),
    navs: all('nav.read-on').length,
    links: all('article + nav.read-on a').map((a) => [a.className, a.getAttribute('href'), a.textContent]),
    images: all('img').map((img) => [img.hasAttribute('alt'), img.getAttribute('width'), img.getAttribute('height')]),
    robots: all('meta[name=robots]').length,
  };
}

function reference(path, href) {
  const url = new URL(href, SITE + path);
  if (url.origin !== SITE) return;
  const target = url.pathname;
  const file = join(root, target, target.endsWith('/') ? 'index.html' : '');
  if (!existsSync(file) || !statSync(file).isFile()) failures.push(`${path}: broken reference ${href}`);
  if (url.hash && data.get(target)?.ids.filter((id) => id === decodeURIComponent(url.hash.slice(1))).length !== 1) {
    failures.push(`${path}: missing or ambiguous fragment ${href}`);
  }
}

function metadata(url) {
  const { title, meta, size, canonical, rss, blocks, refs, crumbs, archive, images, robots } = data.get(url);
  const problems = [];
  const headline = title.split(' · Michael Chen')[0];
  const description = meta.description || '';
  if (!headline || headline.length > 65) problems.push(`headline is ${headline.length} characters`);
  if (description.length < 50 || description.length > 170) problems.push(`description is ${description.length} characters`);
  if (canonical !== SITE + url) problems.push(`canonical ${canonical}`);
  if (!meta.author) problems.push('no author');
  if (meta['og:url'] !== canonical) problems.push(`og:url ${meta['og:url']}`);
  if ((feeds.has(url) || isPost(url)) && (rss.length !== 1 || rss[0] !== '/feed.xml')) problems.push('missing or duplicate writing feed');
  if (![headline, title].includes(meta['og:title']) || meta['og:description'] !== description) problems.push('share copy differs from page');
  for (const key of ['title', 'description', 'image', 'image:alt']) {
    if (!meta[`og:${key}`] || meta[`og:${key}`] !== meta[`twitter:${key}`]) problems.push(`missing or mismatched share ${key}`);
  }
  if (meta['og:image']) {
    const image = new URL(meta['og:image']);
    const bytes = readFileSync(join(root, image.pathname));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
    if (image.origin !== SITE || image.searchParams.get('v') !== version) problems.push('wrong share image URL or version');
    if (size[0] !== 1200 || size[1] !== 630 || size[0] !== Number(meta['og:image:width']) || size[1] !== Number(meta['og:image:height'])) problems.push('wrong share dimensions');
    const mime = bytes[0] === 0xff && bytes[1] === 0xd8 ? 'image/jpeg' : bytes.toString('ascii', 1, 4) === 'PNG' ? 'image/png' : null;
    if (!mime || mime !== meta['og:image:type']) problems.push('wrong share image type');
  }
  const nodes = blocks.flatMap((text) => {
    try {
      const block = JSON.parse(text);
      return block['@graph'] || [block];
    } catch (error) {
      problems.push(`bad JSON-LD: ${error.message}`);
      return [];
    }
  });
  const node = (type) => nodes.find((n) => n['@type'] === type);
  const breadcrumb = node('BreadcrumbList')?.itemListElement || [];
  if ((url !== '/' && !crumbs.length) || breadcrumb.length !== crumbs.length || crumbs.some(([name, href], i) => {
    const item = breadcrumb[i];
    return item.position !== i + 1 || item.name !== name || item.item !== SITE + href;
  })) problems.push('breadcrumb differs from visible trail');
  if (url === '/writing/' || node('CollectionPage')) {
    const list = node('ItemList');
    const items = list?.itemListElement || [];
    if (!list || list.numberOfItems !== items.length || new Set(items.map((item) => item.url)).size !== items.length ||
        items.some((item, i) => item.position !== i + 1 || !item.url?.startsWith(SITE + '/'))) problems.push('invalid list count, positions or URLs');
    for (const item of items) reference(url, item.url);
    if (url === '/writing/' && (items.length !== archive.length || archive.some(({ slug, title, href }, i) =>
      href !== `/writing/${slug}/` || items[i].url !== SITE + href || items[i].name !== title))) problems.push('list differs from writing archive');
  }
  if (isPost(url)) {
    const blog = node('BlogPosting');
    if (!blog || blog.headline !== headline || blog.description !== description || !blog.datePublished ||
        node('WebPage')?.description !== description || !blog.dateModified || blog.dateModified < blog.datePublished ||
        blog.image !== meta['og:image'] || blog.mainEntityOfPage?.['@id'] !== canonical + '#page' ||
        blog.author?.['@id'] !== SITE + '/#person') problems.push('missing or inconsistent BlogPosting');
    const modified = blog?.dateModified > blog?.datePublished ? blog.dateModified : undefined;
    if (meta['article:author'] !== SITE + '/about/' || meta['article:published_time'] !== blog?.datePublished ||
        meta['article:section'] !== blog?.articleSection || meta['article:modified_time'] !== modified) problems.push('article metadata differs from BlogPosting');
    if (robots !== 1 || !meta.robots.split(/,\s*/).includes('max-image-preview:large')) problems.push('wrong image preview directive');
  }
  for (const href of refs) reference(url, href);
  for (const [alt, width, height] of images) {
    if (!alt) problems.push('image without alt');
    if (!width || !height) problems.push('image without dimensions');
  }
  problems.forEach((problem) => failures.push(`${url}: ${problem}`));
}

function readingOrder() {
  const posts = data.get('/writing/').archive.toSorted((a, b) => b.order - a.order);
  for (const [i, post] of posts.entries()) {
    const page = data.get(post.href);
    const expected = [];
    if (i + 1 < posts.length) expected.push(['prev', posts[i + 1].href, 'Earlier' + posts[i + 1].title]);
    if (i > 0) expected.push(['next', posts[i - 1].href, 'Newer' + posts[i - 1].title]);
    if (page?.navs !== Number(expected.length > 0) || JSON.stringify(page.links) !== JSON.stringify(expected)) {
      failures.push(`${post.href}: static links do not match publication order`);
    }
  }
}

const probe = `JSON.stringify({
  bad: performance.getEntriesByType('resource').filter((e) => e.responseStatus >= 400).map((e) => e.name),
  overflow: Math.max(
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
    document.body.scrollWidth - document.body.clientWidth,
    ...[...document.querySelectorAll('main *')].filter((el) => !el.closest('.world'))
      .map((el) => Math.ceil(el.getBoundingClientRect().right - document.documentElement.clientWidth)),
  ),
  noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
  h1: document.querySelectorAll('h1').length,
})`;

// Retiring the resume must not strand readers with page or download bookmarks.
for (const path of ['/resume/', '/resume/michael-chen-resume.pdf']) {
  ab('open', base + path);
  const destination = ab('get', 'url').data.url;
  if (destination !== base + '/work/') throw new Error(`${path} led to ${destination} instead of Work`);
}

const failures = [];
const list = pages(root).sort();
const checked = list.filter((path) => path !== '/404.html');
const data = new Map(checked.map((path) => [path, ab('eval', `(${readPage})(${JSON.stringify(path)})`).data.result]));
for (const path of checked) metadata(path);
readingOrder();
for (const [href] of readFileSync(join(root, 'llms.txt'), 'utf8').matchAll(/https:\/\/michaelluochen\.com\/[^)\s]*/g)) reference('/llms.txt', href);
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((entry) => ({
  loc: (entry[1].match(/<loc>([^<]+)<\/loc>/) || [])[1],
  lastmod: (entry[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1],
}));
for (const path of checked) {
  const matches = entries.filter((entry) => entry.loc === SITE + path);
  if (matches.length !== 1) failures.push(`${path}: sitemap entries ${matches.length}`);
  else if (!matches[0].lastmod) failures.push(`${path}: sitemap has no lastmod`);
}
for (const entry of entries) if (!checked.includes(entry.loc.replace(SITE, ''))) failures.push(`${entry.loc}: sitemap url without page`);
for (const span of readFileSync(join(root, 'README.md'), 'utf8').matchAll(/`([^`]*)`/g)) {
  for (const match of span[1].matchAll(/(tools\/[^\s`]+)/g)) {
    if (!existsSync(join(root, match[1]))) failures.push(`README documents missing ${match[1]}`);
  }
}
for (const [helper, ...args] of [['site/new_case.py', '--check'], ['site/posts.py', 'check'], ['check/publication.py']]) {
  try {
    execFileSync('python3', ['-B', join(root, 'tools', helper), ...args], { encoding: 'utf8', stdio: 'pipe' });
  } catch (error) {
    failures.push(`${helper} check failed: ${error.stderr || error.message}`);
  }
}
if (failures.length) throw new Error(failures.join('\n'));
const sizes = (process.env.WIDTHS || '1440x900,390x844').split(',').map((size) => size.split('x').map(Number));
for (const [w, h] of sizes) {
  ab('set', 'viewport', String(w), String(h));
  for (const path of list) {
    const before = ab('errors').data.errors.length;
    ab('open', base + path);
    ab('wait', '300');
    const errors = ab('errors').data.errors.slice(before).map((e) => e.text.split('\n')[0]);
    const facts = JSON.parse(ab('eval', probe).data.result);
    const problems = [
      ...errors.map((e) => `script error: ${e}`),
      ...facts.bad.map((u) => `failed load: ${u}`),
      ...(facts.overflow > 0 ? [`scrolls sideways by ${facts.overflow}px`] : []),
      ...(facts.noAlt ? [`${facts.noAlt} image(s) without alt`] : []),
      ...(facts.h1 !== 1 ? [`${facts.h1} h1 elements`] : []),
    ];
    if (problems.length) failures.push(`${w}px ${path}: ${problems.join('; ')}`);
  }
}
console.log(`${list.length} pages × ${sizes.length} widths checked`);
console.log(failures.length ? failures.join('\n') : 'no problems found');
process.exitCode = failures.length ? 1 : 0;
