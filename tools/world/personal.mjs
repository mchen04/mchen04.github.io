import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import market from '../../world/stories/market.js';
import { poster } from './posters.mjs';

const dir = new URL('../../world/stories/personal/', import.meta.url);
const names = readdirSync(dir).filter(file => file.endsWith('.js')).map(file => file.slice(0, -3));
const run = (args, input) => execFileSync('agent-browser', ['--session', `personal-${process.pid}`, '--json', ...args], { input });
try {
  run(['open', 'about:blank']);
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : names) {
    if (!names.includes(name)) throw Error(`Unknown project: ${name}`);
    const { default: story } = await import(new URL(`${name}.js`, dir));
    for (const night of [false, true]) {
      for (const pose of ['opening', 'header', 'footer']) {
        const art = `(ctx, night, foot) => (${market})(ctx, night, foot, ${story})`;
        const script = `(${poster})(${art}, ${night}, ${pose === 'footer'}, ${pose === 'opening'}, 2520)`;
        const image = JSON.parse(run(['eval', '--stdin'], script)).data.result;
        const file = `${name}-${pose}${night ? '-night' : ''}.webp`;
        writeFileSync(new URL(file, dir), Buffer.from(image, 'base64'));
      }
    }
    console.log(name);
  }
} finally {
  run(['close']);
}
