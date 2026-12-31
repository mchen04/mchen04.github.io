import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:4173';
function ab(args, input) {
  const { stdout, stderr, status } = spawnSync('agent-browser', ['--json', ...args], { input, encoding: 'utf8' });
  if (status) throw Error(stderr || stdout);
  return JSON.parse(stdout).data.result;
}
const evaluate = (input) => ab(['eval', '--stdin'], input);
const folder = new URL('../../world/stories/essays/', import.meta.url);
const slugs = readdirSync(folder)
  .filter((name) => name.endsWith('.js'))
  .map((name) => name.slice(0, -3));

// The essay stories must stand alone, even on a direct jump to the ending.
// Compare only moving ink, so different scenery cannot disguise duplicate stories.
async function pairs(slugs) {
  const { default: margins } = await import('/world/stories/margins.js');
  const canvas = document.createElement('canvas');
  canvas.width = 350;
  canvas.height = 210;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(0.5, 0, 0, 0.5, 175, 0);
  const seen = new Set();
  for (const slug of slugs) {
    const { default: scene } = await import(`/world/stories/essays/${slug}.js`);
    for (const foot of [false, true]) {
      const art = margins(scene)(ctx, document.documentElement.classList.contains('night'), foot);
      const frame = (t) => {
        ctx.clearRect(-350, 0, 700, 420);
        art.draw(t);
        return canvas.toDataURL();
      };
      const opening = frame(0),
        still = frame(art.still),
        end = frame(12);
      if (opening === still && end === still) throw Error(`No action on ${slug}`);
      if (seen.has(still)) throw Error(`Repeated illustration on ${slug}`);
      seen.add(still);
    }
  }
  return seen.size;
}

// The runner bringing the original drawing must pass behind the left column
// and keep one sole planted. The boot edge is 30 units wide on this deck.
async function delivery() {
  const { compose } = await import('/world/player.js');
  const { default: margins } = await import('/world/stories/margins.js');
  const { default: tubes } = await import('/world/stories/essays/how-much-orchestration.js');
  const stage = document.createElement('div');
  stage.className = 'story';
  stage.style.cssText = 'position:fixed;left:0;top:0;width:700px;height:420px';
  document.body.append(stage);
  const paint = compose(stage, margins(tubes), true);
  const [, actors, front] = stage.children;
  const frame = document.createElement('canvas');
  frame.width = 360;
  frame.height = 350;
  const c = frame.getContext('2d', { willReadFrequently: true });
  const pillar = () => c.getImageData(11, 168, 15, 158).data;
  c.drawImage(front, 0, 0);
  const column = pillar();
  let crossed = false;
  const plants = [];
  for (let i = 0; i <= 160; i++) {
    const t = 0.5 + i * 0.04;
    paint(t);
    const { left, top } = actors.getBoundingClientRect();
    c.clearRect(0, 0, 360, 350);
    c.drawImage(actors, left, top);
    if (pillar().some((v) => v)) crossed = true;
    if (c.getImageData(0, 344, 360, 6).data.some((v, j) => j % 4 === 3 && v === 255)) throw Error(`Below deck at ${t}`);
    if (t >= 2.1) {
      const row = c.getImageData(0, 343, 360, 1).data;
      const feet = [];
      let run = 0;
      for (let x = 0; x < 360; x++) {
        run = row[4 * x + 3] === 255 ? run + 1 : 0;
        if (run === 30) feet.push(x - 29);
      }
      if (!feet.length) throw Error(`No support at ${t}`);
      if (!feet.includes(plants.at(-1))) plants.push(feet[0]);
    }
    c.drawImage(front, 0, 0);
    if (pillar().some((v, j) => v !== column[j])) throw Error(`Column bleed at ${t}`);
  }
  // After handing off the ball, the passer backs away while facing the receiver.
  const { default: reserve } = await import('/world/stories/essays/nfl-week-7-2026.js');
  const handoff = compose(stage, margins(reserve), true);
  const passer = stage.children[1];
  for (const t of [8.5, 8.6, 8.7, 8.8]) {
    handoff(t);
    const { left, top } = passer.getBoundingClientRect();
    c.clearRect(0, 0, 360, 350);
    c.drawImage(passer, left, top);
    const sole = c.getImageData(252, 343, 30, 1).data;
    if (sole.some((v, j) => j % 4 === 3 && v !== 255)) throw Error(`Lost support backing away at ${t}`);
  }
  stage.remove();
  return { crossed, plants };
}

ab(['open', `${base}/writing/how-much-orchestration/?time=day`]);
assert.equal(evaluate(`(${pairs})(${JSON.stringify(slugs)})`), 36, '18 essay openings and endings');
for (const theme of ['day', 'night']) {
  ab(['open', `${base}/writing/how-much-orchestration/?time=${theme}`]);
  const { crossed, plants } = evaluate(`(${delivery})()`);
  assert.ok(crossed, 'the runner passed the column');
  assert.deepEqual(plants, [26, 58, 90, 122, 154, 186, 218, 250, 282, 314], 'ten planted steps without slip');
  console.log(theme, '161 delivery poses, support positions:', plants);
}
