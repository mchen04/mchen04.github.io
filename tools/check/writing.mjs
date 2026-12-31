import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args])).data;
const evaluate = (fn) => JSON.parse(execFileSync('agent-browser', ['--json', 'eval', '--stdin'], { input: fn })).data.result;

// The bridge story requires a continuous plant, a fixed foreground and a
// clean exit behind the column. Read the same layers that reach the screen.
async function crossing(width) {
  const { compose } = await import('/world/player.js');
  const { default: writing } = await import('/world/stories/writing.js');
  const picture = document.createElement('div');
  // Sample in drawing units so that even a sub-phone-pixel slip is visible.
  const size = width === 390 ? 700 : 1440;
  picture.style.cssText = `position:fixed;width:${size}px;height:420px;left:0;top:0`;
  picture.className = 'story';
  document.body.append(picture);
  const paint = compose(picture, writing, false);
  const [back, actor, front] = picture.children;
  const frame = document.createElement('canvas');
  frame.width = 360;
  frame.height = 166;
  const ctx = frame.getContext('2d', { willReadFrequently: true });
  const plate = (canvas) => ctx.drawImage(canvas, 345 - size / 2, -180);
  plate(back);
  plate(front);
  const pillar = () => ctx.getImageData(150, 0, 58, 157).data;
  const below = () => ctx.getImageData(0, 157, 360, 9).data;
  const stone = pillar(),
    deck = below();
  const plants = [];
  let anchors;
  for (let i = 0; i < 105; i++) {
    const time = (4.12 * i) / 104;
    paint(time);
    ctx.clearRect(0, 0, 360, 166);
    const rect = actor.getBoundingClientRect();
    ctx.drawImage(actor, 345 - size / 2 + rect.left, rect.top - 180);
    const row = ctx.getImageData(0, 156, 360, 1).data;
    const soles = [];
    let opaque = 0;
    for (let x = 0; x < 360; x++) {
      opaque = row[4 * x + 3] === 255 ? opaque + 1 : 0;
      if (opaque >= 20) soles.push(x - 19);
    }
    if (!soles.length) throw Error(`No flat sole at ${time}`);
    const fixed = anchors?.filter((x) => soles.includes(x));
    if (!fixed?.length) plants.push(soles[0]);
    anchors = fixed?.length ? fixed : soles;
    if (i === 52 && !pillar().some((v) => v)) throw Error('The writer missed the column');
    plate(front);
    if (pillar().some((v, j) => v !== stone[j])) throw Error(`Pillar bleed at ${time}`);
    if (below().some((v, j) => v !== deck[j])) throw Error(`Deck penetration at ${time}`);
  }
  picture.remove();
  return plants;
}
// Each illustration must stop independently. Reading pixels catches a clock
// that ignores Pause even if its button changes to Resume.
async function playback() {
  const next = () => new Promise(requestAnimationFrame);
  const until = async (test) => {
    const start = performance.now();
    while (!test()) {
      if (performance.now() - start > 5000) throw Error(`Not reached: ${test}`);
      await next();
    }
  };
  const header = document.querySelector('main .story');
  const footer = document.querySelector('footer .story');
  const picture = () => header.querySelector('canvas:nth-child(2)').toDataURL();
  await until(() => header.querySelector('button'));
  if (footer.querySelector('canvas')) throw Error('The distant harbor was painted at load');
  const button = header.querySelector('button');
  if (button.offsetWidth < 44 || button.offsetHeight < 44) throw Error('Small playback target');
  button.click();
  const paused = picture();
  footer.scrollIntoView();
  await until(() => footer.querySelector('button'));
  if (!button.getAttribute('aria-label').startsWith('Resume') || picture() !== paused) throw Error('Manual pause lost');
  scrollTo(0, 0);
  await next();
  await next();
  if (picture() !== paused) throw Error('Scroll restarted the paused writer');
  button.click();
  await until(() => picture() !== paused);
  footer.scrollIntoView();
  await next();
  await next();
  const offscreen = picture();
  await next();
  await next();
  if (picture() !== offscreen) throw Error('The writer moved offscreen');
  scrollTo(0, 0);
  await until(() => picture() !== offscreen);
  return footer.querySelector('button').getAttribute('aria-label');
}

for (const width of [390, 1440]) {
  ab('set', 'viewport', String(width), width === 390 ? '844' : '900');
  for (const theme of ['day', 'night']) {
    ab('open', `${base}/writing/?time=${theme}`);
    assert.equal(evaluate(`(${playback})()`), 'Pause footer animation');
    const plants = evaluate(`(${crossing})(${width})`);
    console.log(width, theme, '105 poses, support positions:', plants);
    assert.equal(plants.length, 6, 'six planted strides without a sliding support boot');
  }
}
