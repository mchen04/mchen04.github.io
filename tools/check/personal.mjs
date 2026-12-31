import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const projects = `25-words-or-less audiobook-stack better-82-0 build-a-bucket claude-switch codenames
  coverage-map ding epub-listener espn-lineup-bot feedback felt first-or-eighth hark house-by-30
  loldle michael-router nba-draft-room neon-royale ollo pancake poker-banker selfie-a-day splitwisest
  tcd twinleaf-town valence`.split(/\s+/);
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args])).data;

// The project stories must keep their own credits, captures and way back, even
// when motion is off. Decode the pictures actually selected by the page.
async function inspect() {
  const images = [...document.querySelectorAll('.story [role=img]')];
  const nodes = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el => {
    const item = JSON.parse(el.textContent);
    return item['@graph'] || item;
  });
  const work = nodes.find(n => n['@id']?.endsWith('#work'));
  const decode = async el => {
    const img = new Image();
    img.src = getComputedStyle(el).backgroundImage.slice(5, -2);
    await img.decode();
    return new URL(img.src).pathname;
  };
  await Promise.all([...document.images].map(img => img.decode()));
  return {
    author: work.author?.['@id'], contributor: work.contributor?.['@id'],
    returns: [...document.querySelectorAll('.crumbs a[href="/projects/"],.more a[href="/projects/"]')].length,
    shots: document.images.length,
    width: document.documentElement.scrollWidth,
    posters: await Promise.all(images.map(decode)), live: document.querySelectorAll('.story canvas,.story button').length,
  };
}

// Sample the untrimmed actors before the compositor can hide a missed crop.
// Compare the same strip after the front plate, including the two piers and deck.
async function poses(slug, night) {
  const { default: stage } = await import('/world/stories/market.js');
  const { default: story } = await import(`/world/stories/personal/${slug}.js`);
  const canvas = document.createElement('canvas');
  canvas.width = 700; canvas.height = 420;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.translate(350, 0); ctx.lineCap = ctx.lineJoin = 'round';
  return Promise.all([false, true].map(foot => {
    const scene = stage(ctx, night, foot, story);
    const clear = () => ctx.clearRect(-350, 0, 700, 420);
    const mask = () => [[26, 0, 28, 337], [646, 0, 28, 337], [0, 337, 700, 7]].map(rect => ctx.getImageData(...rect).data);
    clear(); scene.front();
    const stone = mask();
    const counts = new Set();
    let first;
    for (const time of [0, 2, 4.5, 6, 7.5, scene.still, 10, 12]) {
      clear(); scene.draw(time);
      const [l, t, r, b] = scene.bounds(time);
      const pixels = ctx.getImageData(0, 0, 700, 420).data;
      let area = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 128) continue;
        const x = (i >> 2) % 700 - 350, y = Math.floor(i / 2800);
        if (x < l || x >= r || y < t || y >= b) throw Error(`Outside crop at ${time}: ${x},${y}`);
        area++;
      }
      if (area < 1000) throw Error(`Empty scene: ${time}`);
      counts.add(area);
      if (!time) first = canvas.toDataURL();
      scene.front();
      mask().forEach((strip, i) => {
        if (strip.some((v, j) => v !== stone[i][j])) throw Error(`Bleed through mask ${i} at ${time}`);
      });
    }
    if (counts.size < 3) throw Error('Missing action');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(first)).then(bytes => [...new Uint8Array(bytes)].join('.'));
  }));
}

try {
  for (const [w, h, light] of [[390, 844, 'day'], [1440, 900, 'night']]) {
    const seen = new Set();
    ab('set', 'media', light === 'night' ? 'dark' : 'light', 'reduced-motion');
    ab('set', 'viewport', String(w), String(h));
    for (const name of projects) {
      ab('open', `${base}/projects/${name}/?time=${light}`);
      const facts = ab('eval', `(${inspect})()`).result;
      const role = ['25-words-or-less', 'ding', 'pancake', 'valence'].includes(name) ? 'contributor' : 'author';
      assert.equal(facts[role], 'https://michaelluochen.com/#person', name);
      assert.equal(facts.returns, 2, name);
      const captures = ['audiobook-stack', 'better-82-0', 'build-a-bucket', 'felt', 'first-or-eighth', 'hark', 'neon-royale', 'selfie-a-day'];
      assert.equal(facts.shots, Number(captures.includes(name)), name);
      assert.equal(facts.width, w, name);
      assert.equal(facts.live, 0, name);
      assert.deepEqual(facts.posters, ['header', 'footer'].map(pose =>
        `/world/stories/personal/${name}-${pose}${light === 'night' ? '-night' : ''}.webp`));
      const signatures = ab('eval', `(${poses})('${name}', ${light === 'night'})`).result;
      for (const signature of signatures) {
        assert(!seen.has(signature), `Repeated opening on ${name}`);
        seen.add(signature);
      }
    }
    console.log(w, light, seen.size, 'distinct openings; credits, posters, masks and bounds checked');
  }
} finally {
  ab('set', 'media', 'light');
}
