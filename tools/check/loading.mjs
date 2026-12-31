import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args], { encoding: 'utf8' })).data;
const read = (script) => ab('eval', script).result;
const resources = () => read("performance.getEntriesByType('resource').map(e => new URL(e.name).pathname)");
const scrollToFooter = () => ab('eval', "document.querySelector('footer').scrollIntoView({behavior:'instant'})");

// The performance brief calls for lighter visits without losing either form of the artwork.
// Writing is long enough to keep the terrace out of the opening view even on desktop.
for (const [width, height] of [[390, 844], [1440, 900]]) {
  ab('set', 'viewport', String(width), String(height));
  ab('set', 'media', 'light');
  ab('open', base + '/writing/?time=day');
  ab('wait', '.page-head>.illustration');
  assert.equal(read("getComputedStyle(document.querySelector('footer')).backgroundImage"), 'none', 'offscreen footer painted');
  assert.deepEqual(resources().filter(p => p.includes('/world/dusk')), []);
  scrollToFooter();
  ab('wait', 'footer>.illustration');

  // A cached banner helper from a different release used to stop the Writing scene.
  // Include the late footer import, not just the files linked in the head.
  const assets = resources().filter(p => p.endsWith('.css') || p.endsWith('.js') || p.includes('/world/'));
  assert.deepEqual(assets.filter(p => !p.startsWith('/assets/')), [], 'mutable asset requests');
  const modules = assets.filter(p => p.includes('/world/') && p.endsWith('.js'));
  assert.equal(new Set(modules.map(p => p.slice(0, p.lastIndexOf('/')))).size, 1, 'mixed scene versions');

  ab('set', 'media', 'dark', 'reduced-motion');
  try {
    ab('open', base + '/?time=night');
    scrollToFooter();
    ab('wait', '--fn', `getComputedStyle(document.querySelector('footer')).backgroundImage !== 'none'`);
    const still = read(`(async () => {
      const image = new Image();
      const background = getComputedStyle(document.querySelector('footer')).backgroundImage;
      image.src = background.match(/url\\("([^"]+)"\\)/)[1];
      await image.decode();
      return image.src.endsWith('/world/dusk-night-still.svg');
    })()`);
    assert.ok(still, 'footer did not use the still night scene');
    assert.deepEqual(resources().filter(p => p.includes('/world/') && p.endsWith('.js')), []);
  } finally {
    ab('set', 'media', 'light');
  }
  ab('wait', 'footer>.illustration');
  assert.ok(read(`(async () => {
    const clock = document.querySelector('footer>.illustration').shadowRoot.querySelector('svg')
      .getAnimations({subtree:true}).find(a => a.effect.getTiming().iterations === Infinity);
    await clock.ready;
    const start = clock.currentTime;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return clock.currentTime > start;
  })()`), 'footer did not resume');
  console.log(`${width}px: deferred footer, moving and still scenes, live motion preference change`);
}
