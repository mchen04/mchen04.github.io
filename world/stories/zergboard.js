import { atelier } from './atelier.js';
export { atelier };

export default function dispatch(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, cream, paper, ease, pose, path, line, box, dot, seal, glint, person, stage } = atelier(
    ctx,
    night,
    foot,
    6,
    'hall',
  );
  function station() {
    for (const x of [-101, 86]) box(x, 126, 15, 211, ink);
    box(-149, 78, 298, 202, brass, ink, 7, 6);
    box(-140, 87, 280, 184, teal, ink, 6);
    path('M-136 123H136M-67 124V270M67 124V270', null, gold, 2);
    for (const x of [-102, 0, 102]) seal(x, 105, 11, ink);
    for (const x of [-103, 101]) {
      box(x - 25, 154, 50, 79, paper, ink);
      path(`M${x - 16} 217l29-21-26-13 23-12`, null, plum, 4);
      dot(x + 10, 171, 5, red);
    }
    person(0, 124, 0.5, plum, 'hat', 0.08, null, true);
    box(-33, 99, 66, 25, teal, ink);
    seal(0, 110, 10);
  }
  return stage(
    (t) => {
      const pin = foot ? 1 : ease(t, 0.8, 3.6),
        y = 132 + 66 * pin;
      const grab = foot ? 1 : ease(t, 4.6, 7.9),
        other = foot ? ease(t, 6.2, 9.4) : 0;
      box(-52, y - 55, 104, 110, cream, ink, 4);
      seal(0, y + 2, 29, red);
      dot(0, y - 46, 6, brass, ink);
      if (!foot) {
        const h = pose(t, 0, 98, 3.6, 152, 4.4, 152, 5.4, 94);
        line(18, 68, 0, h, plum, 11);
        dot(0, h, 7, gold, ink);
        glint(0, 152, ease(t, 4, 5));
      }
      const a = foot ? -38 - 58 * ease(t, 6, 10) : -97 + 59 * grab;
      const b = 97 - 59 * grab + 56 * other;
      person(-137, 337, 1.28, red, 'cap', 0.08, [a, 211 - 35 * grab]);
      person(137, 337, -1.25, plum, 'bun', pose(t, 0, 0.05, 7, -0.14, 10, 0.22), [b, 217 - 41 * grab + 35 * other]);
      if (foot) {
        const k = ease(t, 1.2, 4.6),
          x = -93 + 93 * k,
          h = 225 - 27 * k;
        box(x - 34, h - 38, 68, 76, blue, ink, 4);
        dot(x, h - 7, 16, cream, ink);
        dot(x, h - 21, 23, red, ink, 2, 7);
        path(`M${x - 28} ${h + 32}q28-48 56 0Z`, red, ink);
        seal(x, h + 23, 8, ink);
        glint(0, 151, ease(t, 4.4, 5.8));
        glint(111, 171, ease(t, 9, 11));
      }
    },
    foot ? 10 : 8,
    station,
  );
}
