import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// Use the same Canvas paths, gradients and clipping for the still as for the live scene.
export function poster(illustrate, night, foot, opening, width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = foot ? 630 : 420;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.translate(canvas.width / 2, canvas.height / 2 - 210);
  ctx.lineCap = ctx.lineJoin = 'round';
  const art = illustrate(ctx, night, foot);
  art.back();
  art.draw(opening ? 0 : art.still);
  art.front();
  return canvas.toDataURL('image/webp', opening ? 0.78 : 0.86).split(',')[1];
}

export async function posters(name) {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error('Expected a story name');
  const dir = new URL('../../world/stories/', import.meta.url);
  const { default: illustrate, ...tools } = await import(new URL(`${name}.js`, dir));
  // The blank browser has no module loader for local files. Stories re-export
  // their shared drawing functions so the poster has the same lexical bindings.
  const bindings = Object.entries(tools)
    .map(([key, fn]) => `const ${key} = ${fn};`)
    .join('\n');
  const run = (args, input) => execFileSync('agent-browser', ['--session', `posters-${process.pid}`, '--json', ...args], { input });
  try {
    run(['open', 'about:blank']);
    for (const night of [false, true]) {
      for (const pose of ['opening', 'header', 'footer']) {
        // Home already has its own skyline. Decode just the transparent foreground.
        const width = name === 'home' && pose !== 'footer' ? 700 : 2520;
        const script = `(() => {${bindings}\nreturn (${poster})(${illustrate}, ${night}, ${pose === 'footer'}, ${pose === 'opening'}, ${width});})()`;
        const image = JSON.parse(run(['eval', '--stdin'], script)).data.result;
        const file = `${name}-${pose}${night ? '-night' : ''}.webp`;
        writeFileSync(new URL(file, dir), Buffer.from(image, 'base64'));
        console.log(file);
      }
    }
  } finally {
    run(['close']);
  }
}
