const near = (v, places) => String(Number(v.toFixed(places)));

// Each place keeps one clock. A gesture is a list of [second, declarations] on
// that clock, so an answer cannot drift away from the thing it answers.
export const cue = (name, period, steps, ease = 'ease-in-out') =>
  `.pl-${name}{animation:${name} ${period}s ${ease} infinite}@keyframes ${name}{`
  + steps.map(([at, css]) => `${[at].flat().map((s) => `${near((s / period) * 100, 2)}%`).join()}{${css}}`).join('') + '}';

export const turn = (name, period, steps, ease) =>
  cue(name, period, steps.map(([at, deg]) => [at, `transform:rotate(${near(deg, 2)}deg)`]), ease);

export const show = (name, period, steps, ease) =>
  cue(name, period, steps.map(([at, opacity]) => [at, `opacity:${opacity}`]), ease);

export const place = ([x, y, deg = 0, k = 1]) =>
  `translate(${near(x, 1)}px,${near(y, 1)}px)${deg ? ` rotate(${near(deg, 2)}deg)` : ''}${k === 1 ? '' : ` scale(${near(k, 2)})`}`;

export const move = (name, period, steps, ease) =>
  cue(name, period, steps.map(([at, spot]) => [at, `transform:${place(spot)}`]), ease);

export const round = (count, period, draw) =>
  Array.from({ length: count + 1 }, (_, i) => [(i / count) * period, draw((i / count) * 2 * Math.PI)]);

// `rest` is the pose kept by the still copy and by reduced motion, where the
// build strips the class and the timing. `hub` is the pivot in local units.
export function act(name, body, { delay, hub, rest = '', hidden = false } = {}) {
  const style = [hub ? `transform-origin:${hub[0]}px ${hub[1]}px` : '', delay === undefined ? '' : `animation-delay:${near(delay, 2)}s`].filter(Boolean).join(';');
  return `<g class="pl-${name}"${style ? ` style="${style}"` : ''}${rest ? ` transform="${rest}"` : ''}${hidden ? ' opacity="0"' : ''}>${body}</g>`;
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const bezier = (list, t) => (list.length === 1 ? list[0] : bezier(list.slice(1).map((p, i) => mix(list[i], p, t)), t));

// Points an equal walk apart, so a traveller keeps one pace round the bends.
export function walk(curves, count) {
  const fine = curves.flatMap((curve) => Array.from({ length: 41 }, (_, i) => bezier(curve, i / 40)));
  const run = [0];
  for (let i = 1; i < fine.length; i += 1) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return Array.from({ length: count }, (_, i) => {
    const goal = (run.at(-1) * i) / (count - 1);
    const next = Math.max(1, run.findIndex((d) => d >= goal - 1e-9));
    return mix(fine[next - 1], fine[next], (goal - run[next - 1]) / (run[next] - run[next - 1] || 1));
  });
}
