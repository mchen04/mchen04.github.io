import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => execFileSync('agent-browser', args, { encoding: 'utf8' });

// The illustration brief requires contact in the rendered page, not just matching
// keyframes. Seek the native clock so the check doesn't depend on frame rate.
async function check(selector, story) {
  const host = document.querySelector(selector);
  const stage = host.shadowRoot?.querySelector('svg') || host;
  const find = (s) => stage.querySelector(s);
  const animations = stage.getAnimations({ subtree: true });
  for (const a of animations) {
    if (a.effect.getTiming().iterations === Infinity) a.pause();
    else a.finish();
  }
  async function seek(seconds) {
    for (const a of animations) if (a.effect.getTiming().iterations === Infinity) a.currentTime = seconds * 1000;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }
  const at = (node, x = 0, y = 0) => new DOMPoint(x, y).matrixTransform(node.getScreenCTM());
  const contact = (label, a, b, tolerance) => {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (!(distance <= tolerance)) throw new Error(`${label}: ${distance.toFixed(2)}px apart`);
  };
  if (story === 'harbor') {
    const light = find('.travelling-light');
    await seek(7.94);
    contact('lantern catch', at(light), at(find('.pl-level'), 0, 12), 2);
    await seek(10.719);
    contact('orrery arrival', at(light), at(find('.pl-orb')), 3);
  } else if (story === 'walk') {
    const sole = () =>
      Array.from(stage.querySelectorAll('.pl-stand .sole'), (p) => {
        const { x, y } = p.getPointAtLength(p.getTotalLength());
        return at(p, x, y);
      });
    await seek(4.97);
    const start = sole();
    await seek(5.04);
    const end = sole();
    const movement = start.map((p, i) => Math.hypot(p.x - end[i].x, p.y - end[i].y));
    if (!movement.some((d) => d < 0.1)) throw new Error('Both boots slid');
    if (!movement.some((d) => d > 0.5)) throw new Error('Neither boot advanced');
    for (const t of [8, 27.1]) {
      await seek(t);
      contact('middle lamp on both passes', at(find('.pl-pole'), 0, -84), at(stage, 1200, 446), 1);
    }
  } else {
    for (const t of [9.57, 10.9, 12]) {
      await seek(t);
      contact('page in passenger’s hand', at(find('.pl-letter .pl-beat'), 0, 18), at(find('.pl-catch circle')), 0.5);
    }
  }
}

ab('set', 'media', 'dark');
for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  ab('set', 'viewport', String(width), String(height));
  const run = (selector, story) => {
    ab('wait', selector);
    ab('eval', `(${check})('${selector}','${story}')`);
  };
  ab('open', base + '/?time=night');
  run('.world.lit', 'harbor');
  ab('eval', "scrollTo({top:document.body.scrollHeight,behavior:'instant'})");
  run('footer>.illustration', 'walk');
  ab('open', base + '/writing/?time=day');
  run('.page-head>.illustration', 'catch');
  console.log(`${width}px: lantern, orrery, planted boot, both lamp visits and page catch agree`);
}
