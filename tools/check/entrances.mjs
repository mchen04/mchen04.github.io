import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const routes = { home: '/', work: '/work/', ml: '/ml/', projects: '/projects/', about: '/about/', lost: '/404.html' };
function run(args, input) {
  try {
    return JSON.parse(execFileSync('agent-browser', ['--json', ...args], { input, encoding: 'utf8' })).data;
  } catch (error) {
    if (error.stdout) throw Error(JSON.parse(error.stdout).error);
    throw error;
  }
}

// The city stories need a fixed support under each step, solid foreground
// masks and the same complete gestures on screen as on the uncropped plates.
async function check(name) {
  const { default: illustrate } = await import(`/world/stories/${name}.js`);
  const { compose } = await import('/world/player.js');
  const stage = document.createElement('div');
  stage.className = 'story';
  stage.style.cssText = 'position:fixed;top:0;left:0;width:1440px;height:420px';
  document.body.append(stage);
  const make = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 420;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.translate(720, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    return ctx;
  };
  const picture = make();
  const pixels = (x, y, w, h) => picture.getImageData(720 + x, y, w, h).data;
  const paint = compose(stage, illustrate, false);
  const [, actor, front] = stage.children;
  function pose(t) {
    paint(t);
    picture.clearRect(-720, 0, 1440, 420);
    const r = actor.getBoundingClientRect();
    picture.drawImage(actor, r.left - 720, r.top);
  }
  if (name === 'home') {
    // One broad, fully opaque sole must stay planted on the current tread.
    // Ignore the translucent shadow and the few frames with double support.
    const climbed = new Set();
    let anchors;
    for (let i = 0; i <= 180; i++) {
      pose(i / 40);
      const soles = [];
      for (let j = 0; j < 6; j++) {
        const x = -309 + 42 * j, y = 400 - 20 * j;
        const strip = pixels(x, y - 1, 42, 3);
        let solid = 0;
        for (let u = 0; u < 42; u++) {
          if (strip[4 * (84 + u) + 3] === 255) throw Error(`Through stair ${j} at ${i / 40}s`);
          solid = strip[4 * u + 3] === 255 ? solid + 1 : 0;
          if (solid >= 16) soles.push(x + u);
        }
      }
      if (!soles.length) throw Error(`No supporting boot at ${i / 40}s`);
      const fixed = anchors?.filter(x => soles.includes(x));
      if (fixed?.length) anchors = fixed;
      else {
        const step = Math.floor((soles.at(-1) + 309) / 42);
        if (climbed.has(step)) throw Error(`Sliding on stair ${step} at ${i / 40}s`);
        climbed.add(step);
        anchors = soles;
      }
    }
    if (climbed.size !== 6) throw Error('Missed a stair');
  }
  if (name === 'lost') {
    const shaft = () => pixels(67, 189, 30, 136);
    picture.drawImage(front, -720, 0);
    const iron = shaft();
    if (iron.some((v, i) => i % 4 === 3 && v !== 255)) throw Error('Open foreground post');
    for (const time of [3.1, 7.7]) {
      pose(time);
      if (!shaft().some(v => v)) throw Error(`Missed the post at ${time}s`);
      picture.drawImage(front, -720, 0);
      if (shaft().some((v, i) => v !== iron[i])) throw Error(`Painter through the post at ${time}s`);
    }
  }
  stage.remove();
  for (const foot of [false, true]) {
    const ctx = make();
    const art = illustrate(ctx, document.documentElement.classList.contains('night'), foot);
    // Accumulating the real poses leaves a trail even if a prop escaped the
    // player crop for just one frame. The outer canvas is the visible stage.
    for (let i = 0; i <= 144; i++) art.draw(i / 12);
    const [left, top, right, bottom] = art.bounds();
    ctx.clearRect(left, top, right - left, bottom - top);
    if (ctx.getImageData(0, 0, 1440, 420).data.some(v => v)) throw Error(`Cut off ${name} ${foot ? 'footer' : 'header'}`);
  }
  return [...document.querySelectorAll('.story [role=img]')].map(el => {
    const rect = el.getBoundingClientRect();
    if (rect.left < -1 || rect.right > innerWidth + 1 || !rect.height) throw Error('Stage outside page');
    return getComputedStyle(el).backgroundImage.split('/').at(-1).split('"')[0];
  });
}

try {
  for (const theme of ['day', 'night']) {
    run(['set', 'media', theme === 'day' ? 'light' : 'dark', 'reduced-motion']);
    for (const [name, route] of Object.entries(routes)) {
      run(['open', `${base}${route}?time=${theme}`]);
      const posters = run(['eval', '--stdin'], `(${check})('${name}')`).result;
      assert.deepEqual(posters, ['header', 'footer'].map(end => `${name}-${end}${theme === 'night' ? '-night' : ''}.webp`));
      console.log(theme, route, 'stills, depth and crops passed');
    }
  }
} finally {
  run(['set', 'media', 'light']);
}
