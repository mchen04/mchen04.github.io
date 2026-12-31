import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const routes = {
  '/work/': ['ai-at-ucr', 'forward-deployed-engineering', 'mobivolt', 'simulations', 'zerg-ztc', 'zergboard', 'zergchat', 'zergstack'],
  '/ml/': ['decision-heads', 'kestrel-tts', 'lfm25-delegate', 'mlx-audio', 'ornith-reap', 'philip', 'qwen4-mlx', 'vireo-tts'],
};
const browser = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args])).data;

// The case stories must be distinguishable without their titles, palette or skyline.
// Compare the silhouettes of the actors alone, including the props they handle.
async function inspect(slug, dark) {
  const drawings = [];
  const { default: illustrate } = await import(`/world/stories/${slug}.js`);
  for (const end of ['header', 'footer']) {
    const frame = document.querySelector(`${end === 'header' ? '.page-head' : 'footer'} .story [role=img]`);
    if (frame.childElementCount || frame.parentElement.querySelector('button')) throw Error('Autoplay with reduced motion');
    const image = new Image();
    image.src = getComputedStyle(frame).backgroundImage.match(/url\("(.+)"\)/)[1];
    await image.decode();
    const expected = `/world/stories/${slug}-${end}${dark ? '-night' : ''}.webp`;
    if (new URL(image.src).pathname !== expected) throw Error(`Expected ${expected}, got ${image.src}`);
    const canvas = document.createElement('canvas');
    canvas.width = 700;
    canvas.height = 420;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.translate(350, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    const art = illustrate(ctx, dark, end === 'footer');
    function silhouette(t) {
      ctx.clearRect(-350, 0, 700, 420);
      art.draw(t);
      const pixels = ctx.getImageData(0, 0, 700, 420).data;
      let mask = '';
      for (let y = 0; y < 420; y += 7) {
        for (let x = 0; x < 700; x += 7) mask += pixels[(y * 700 + x) * 4 + 3] > 127 ? '1' : '0';
      }
      return mask;
    }
    const poses = [0, 3, 6, 9, 12].map(silhouette);
    if (new Set(poses).size < 2) throw Error(`No action in ${slug} ${end}`);
    drawings.push(silhouette(art.still));
  }
  return {
    drawings,
    parent: document.querySelector('.crumbs a:not([href="/"])').pathname,
    back: document.querySelector('.more a').pathname,
    current: document.querySelector('#site-nav [aria-current]').pathname,
    heading: document.querySelector('h1').textContent,
    name: document.querySelector('.crumbs [aria-current]').textContent,
  };
}

try {
  for (const dark of [false, true]) {
    const distinct = new Set();
    browser('set', 'media', dark ? 'dark' : 'light', 'reduced-motion');
    browser('set', 'viewport', dark ? '1440' : '390', dark ? '900' : '844');
    for (const [parent, slugs] of Object.entries(routes)) {
      for (const slug of slugs) {
        browser('open', `${base}/projects/${slug}/?time=${dark ? 'night' : 'day'}`);
        const result = browser('eval', `(${inspect})('${slug}', ${dark})`).result;
        for (const key of ['parent', 'back', 'current']) assert.equal(result[key], parent, `${slug} ${key}`);
        assert.equal(result.heading, result.name, slug);
        for (const mask of result.drawings) {
          assert(!distinct.has(mask), `${slug} repeats another illustration`);
          distinct.add(mask);
        }
      }
    }
    console.log(`${dark ? 'night' : 'day'}: ${distinct.size} distinct case scenes with matching posters and parents`);
  }
} finally {
  browser('set', 'media', 'light');
}
