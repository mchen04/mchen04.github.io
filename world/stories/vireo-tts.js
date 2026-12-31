import { atelier } from './atelier.js';
export { atelier };

export default function rooftops(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, glint, person, bird, note, stage } = atelier(
    ctx,
    night,
    foot,
    16,
  );
  function plumbing() {
    for (const x of [-51, 70]) {
      box(x - 7, 92, 14, 245, ink);
      box(x - 4, 92, 3, 238, brass);
    }
    const pipe = 'M-155 177H-115Q-75 177-75 115V105Q-75 80-43 80H75Q130 80 130 134V182';
    for (const [color, w] of [
      [ink, 40],
      [brass, 32],
      [gold, 21],
      [cream, 12],
    ])
      path(pipe, null, color, w);
    for (const x of [-44, 38, 85]) box(x, 57, 11, 46, teal, ink, 4);
    path('M-136 162L-168 141V212L-136 193ZM115 176L95 201H165L145 176Z', brass, ink, 4);
    seal(-46, 80, 12);
    line(-171, 141, -171, 212, ink, 6);
    line(95, 202, 165, 202, ink, 6);
  }
  return stage(
    (t) => {
      const peck = foot ? pose(t, 0, 0, 2, 0, 2.4, 1, 2.8, 0, 3.6, 0, 4, 1, 4.4, 0, 5.3, 0, 5.6, 1, 6, 0) : 0;
      const loose = foot ? ease(t, 5.6, 6.6) : 0;
      at(124, 101, 1, 0.07 * Math.sin(11 * t) * (1 - loose) + loose * 0.5, () => box(-13, -26, 26, 52, teal, ink, 5));
      if (foot) {
        bird(75 + 12 * peck, 46 + 9 * peck, 0.75, 0.25 + 0.6 * peck, teal, 0.13 + peck * 0.46);
        glint(122, 80, ease(t, 5.6, 6.6));
      } else person(-218, 337, 1, red, 'bun', -0.1, [-180, 201]);
      const lift = foot ? ease(t, 6, 9) : 0;
      person(213, 337, -1, plum, 'cap', -0.24, [171, 275 - 24 * lift]);
      for (let i = foot ? 2 : 0; i < 3; i++) {
        const u = foot ? 4 + 2 * ease(t, 5.7, 9.3) : Math.min(i === 2 ? 4 : 6, Math.max(0, (t - i * 2.1) * 1.13));
        if (!u || (u === 6 && !foot)) continue;
        const x = pose(u, 0, -172, 1, -92, 2, -74, 3, 5, 4, 120, 5, 130),
          y = pose(u, 0, 178, 1, 171, 2, 93, 3, 84, 4, 103, 5, 181, 6, 243);
        note(x, y, 1, i === 2 ? red : teal);
      }
      at(130, 271 - 24 * lift, 1, 0, () => {
        dot(32, -3, 13, null, ink, 6);
        path('M-38-21H38Q33 22 0 22Q-33 22-38-21Z', teal, ink, 4);
        line(-35, -19, 35, -19, gold, 4);
        seal(0, -4, 12);
      });
      glint(130, 216, ease(t, 9, 11) * lift);
    },
    foot ? 9.9 : 10,
    plumbing,
  );
}
