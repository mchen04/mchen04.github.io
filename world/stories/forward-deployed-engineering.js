import { atelier } from './atelier.js';
export { atelier };

export default function invoices(ctx, night, foot) {
  const { ink, plum, rust, red, teal, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, glint, bench, person, stage } = atelier(
    ctx,
    night,
    foot,
    2,
    'hall',
  );
  function sheet(x, y, marked, angle = 0) {
    at(x, y, 1, angle, () => {
      box(-48, -63, 96, 126, cream, ink, 3);
      seal(-26, -42, 10, teal);
      for (let i = 0; i < 5; i++) {
        line(-32, i * 12 - 20, 6, i * 12 - 20, plum, 3);
        line(21, i * 12 - 20, 33, i * 12 - 20, brass, 3);
      }
      line(-32, 36, 33, 36, rust, 2);
      if (marked) seal(21, 40, 19, red);
    });
  }
  return stage(
    (t) => {
      const split = ease(t, 1.8, 5.1),
        stamp = pose(t, 5, 154, 7.5, 154, 8, 252, 8.5, 252, 9.5, 155, 12, 166);
      if (foot) {
        person(202, 337, -1.16, plum, 'hat', pose(t, 0, -0.12, 3, 0.3, 6, -0.25, 9, 0.14), [108, stamp - 32]);
        sheet(-6 - 83 * split, 208, false, -0.11 * split);
        sheet(4 + 83 * split, 212, t >= 8);
        const eye = pose(t, 0, -42, 2, -42, 4.9, -108, 6.7, -61, 8.5, -129);
        line(eye - 48, 271, eye - 22, 239, ink, 12);
        dot(eye, 214, 32, '#65dad766', ink, 7);
        dot(eye, 214, 29, null, gold, 3);
        box(91, stamp - 40, 15, 37, brass, ink, 4);
        dot(99, stamp - 39, 17, red, ink);
        box(74, stamp - 12, 50, 13, plum, ink, 3);
        glint(108, 244, ease(t, 8.45, 9.6));
      } else {
        const tilt = pose(t, 0, 0, 4.6, 0, 5.5, -0.09, 6, -0.04, 7, -0.04, 7.45, -0.27, 8, -0.1, 8.5, -0.24, 9.2, -0.16, 11, -0.21);
        const dy = 117 * Math.sin(tilt),
          x = 117 * Math.cos(tilt);
        box(14, 111, 17, 157, plum, ink);
        path('M-27 276L22 179L71 276Z', brass, ink, 4);
        seal(22, 236, 18);
        at(22, 112, 1, tilt, () => {
          line(-117, 0, 117, 0, ink, 13);
          line(-117, 0, 117, 0, gold, 4);
          dot(0, 0, 15, red, ink);
        });
        const reach = pose(t, 0, -153, 2.6, -118, 4, -132, 5.6, -165, 6.9, -129, 9, -168);
        person(-212, 337, 1, teal, 'cap', tilt, [reach, pose(t, 0, 209, 2.6, 164, 5, 179, 7, 159, 10, 227)]);
        for (const side of [-1, 1]) {
          const a = 22 + side * x,
            b = 112 + side * dy;
          if (side > 0) {
            box(a - 25, b + 81, 50, 42, brass, ink, 5);
            dot(a, b + 81, 14, null, ink, 7);
            seal(a, b + 102);
          } else
            for (let i = 0; i < 3; i++) {
              const k = ease(t, i ? 4.3 : 1.1, i ? 7 : 3.6);
              at(a - 41 * (1 - k) + i * 5, b + 79 - i * 4 - 63 * (1 - k), 0.66, 0.14 * (1 - k), () => sheet(0, 0, false));
            }
          path(`M${a - 61} ${b + 123}L${a} ${b}l61 123`, null, ink, 3);
          box(a - 68, b + 121, 136, 10, brass, ink, 4);
        }
        glint(22, 112, ease(t, 7.2, 8.1));
      }
    },
    foot ? 10 : 9,
    () => bench(-181, 277, 365),
  );
}
