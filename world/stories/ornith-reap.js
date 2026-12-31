import { atelier } from './atelier.js';
export { atelier };

export default function archive(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, cream, paper, ease, pose, at, line, box, dot, seal, wheel, person, stage } = atelier(
    ctx,
    night,
    foot,
    13,
    'hall',
  );
  function lift() {
    for (const x of [18, 212]) {
      box(x - 9, 13, 18, 324, ink);
      box(x - 5, 13, 4, 324, brass);
      wheel(x, 35, 23, 0);
    }
    box(5, 29, 218, 14, plum, ink);
    seal(115, 37, 12);
    box(-109, 230, 324, 106, plum, ink);
    box(-113, 227, 332, 12, brass, ink);
  }
  return stage(
    (t) => {
      const insert = foot ? 1 : ease(t, 4.2, 8.9),
        up = foot ? ease(t, 4.9, 11.4) : 0;
      const a = 114 - 49 * (1 - insert),
        b = 219 - 73 * up;
      line(17, 47, 17, b, brass, 4);
      line(213, 47, 213, b, brass, 4);
      box(4, b, 222, 12, brass, ink);
      const w = 150 + 87 * (1 - insert);
      box(a - w / 2, b - 91, w, 89, teal, ink, 8);
      box(a - w / 2 + 10, b - 80, w - 12, 60, cream, brass, 4);
      for (let i = 0; i < 5; i++) line(a - w / 2 + 16, b - 70 + i * 11, 174, b - 70 + i * 11, gold, 3);
      dot(113, b - 47, 35, blue, ink, 3);
      dot(113, b - 47, 14, null, teal, 3, 35);
      line(79, b - 47, 147, b - 47, teal);
      seal(113, b - 47, 12);
      const slide = foot ? ease(t, 1.1, 4.3) : 0,
        close = foot ? ease(t, 4.3, 6.9) : 0;
      const x = foot ? -102 + 65 * slide : -12 - 90 * insert,
        y = foot ? 168 + 93 * slide : 156 + 12 * insert;
      person(-187, 337, 1.16, foot ? plum : teal, foot ? 'bun' : 'cap', pose(t, 0, 0.2, 5, 0.37, 11, -0.3), [x - 43, y + 16]);
      for (let i = 0; i < 4; i++)
        at(x, y + 13 * i, 1, -0.08 * insert * (1 - slide), () => {
          box(-43, 0, 86, 12, i % 2 ? paper : cream, ink, 3, 2);
          box(29, 1, 11, 10, i % 2 ? red : brass);
        });
      box(-94, 248, 290, 74, null, brass, 4);
      box(-92, 311 - close * 61, 286, 9 + close * 61, teal, ink, 4);
      seal(51, 310 - close * 26, 12);
      if (!foot) {
        dot(115, 287, 32, cream, ink, 3);
        at(115, 287, 1, pose(t, 1, 0, 2, 1.1, 3, 0.9, 6, 0.9, 9, -0.5), () => line(0, 2, 0, -24, red, 5));
      }
    },
    foot ? 11.6 : 8.6,
    lift,
  );
}
