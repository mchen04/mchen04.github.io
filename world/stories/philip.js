import { atelier } from './atelier.js';
export { atelier };

export default function milliner(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, paper, ease, pose, at, line, box, dot, seal, glint, person, stage } = atelier(
    ctx,
    night,
    foot,
    14,
    'hall',
  );
  function easel() {
    for (const x of [-1, 1]) line(0, 84, x * 113, 332, ink, 10);
    box(-130, 33, 260, 251, plum, ink, 4, 6);
    box(-143, 280, 286, 12, brass, ink);
    seal(0, 290, 11);
  }
  return stage(
    (t) => {
      const scan = Math.min(8, Math.floor(ease(t, 0.45, 8.8) * 9)),
        chosen = foot ? 3 : 7;
      const match = ease(t, 8.8, 10.2);
      person(-195, 337, 1.22, teal, 'hat', pose(t, 0, -0.14, 4, 0.03, 8, 0.2, 9, 0, 10, foot ? 0.59 : 0.17, 11.9, 0), [-152, 209]);
      for (let i = 0; i < 9; i++) {
        const x = (i % 3) * 82 - 82,
          y = 81 + Math.floor(i / 3) * 78;
        const selected = match > 0 ? i === chosen : i === scan;
        at(x, y, 1, 0, () => {
          box(-37, -35, 74, 70, selected ? gold : paper, selected ? red : brass, 4, selected ? 6 : 2);
          dot(0, 4, 15, ink);
          dot(0, 24, 23, ink, null, 0, 8);
          if (foot && i > scan) return;
          const shape = foot || i === chosen ? 0 : (i % 3) + 1;
          const c = shape ? plum : foot && i !== chosen ? [red, plum, brass][i % 3] : teal;
          at(0, -8, 1, foot && i !== chosen ? (i - 4) * 0.07 : 0, () => {
            if (shape === 1) dot(0, -5, 18, c, ink, 2, 9);
            else if (shape !== 3) box(-15, shape ? -10 : -19, 30, shape ? 11 : 22, c, ink, 4, 2);
            if (shape !== 3) dot(0, 0, shape === 2 ? 15 : 25, ink, null, 0, 3);
            if (!shape) {
              line(-13, -5, 13, -5, gold);
              seal(9, -7, 5, teal);
            }
          });
          if (i === chosen) glint(25, -23, match);
        });
      }
      if (foot) {
        const y = 82 + Math.floor(scan / 3) * 78,
          x = (scan % 3) * 82 - 74;
        person(205, 337, -1.05, red, 'bun', 0.15, [137, Math.max(155, y)]);
        line(146, Math.max(155, y) + 9, x, y, brass, 5);
        dot(x, y, 6, teal, ink);
      }
    },
    foot ? 9.96 : 10,
    easel,
  );
}
