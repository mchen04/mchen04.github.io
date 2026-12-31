import { atelier } from './atelier.js';
export { atelier };

export default function bindery(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, paper, ease, pose, at, path, line, box, dot, seal, glint, shade, wheel, person, bird, note, stage } =
    atelier(ctx, night, foot, 10);
  function volume(x, y, color) {
    box(x, y, 131, 27, color, ink, 5);
    box(x + 13, y + 6, 116, 14, paper);
    line(x + 27, y + 12, x + 119, y + 12, brass, 2);
    seal(x + 9, y + 14, 8, ink);
  }
  return stage(
    (t) => {
      if (foot) {
        const u = ease(t, 0.8, 7.5),
          x = -220 + 314 * u,
          y = 217 - 82 * u - 93 * Math.sin(u * Math.PI) + 4 * Math.sin(5 * t);
        person(211, 337, -1.08, teal, 'bun', pose(t, 0, 0, 5, -0.2, 10, 0.18), [174, 244]);
        volume(45, 192, red);
        volume(45, 219, teal);
        bird(x, y, 1.42, 0.35 + Math.sin(t * 14) * (0.94 - 0.68 * u), red, -0.25 + 0.37 * u);
        at(x + 57, y - 11, 1, -0.2 + 0.46 * u, () => {
          box(-15, -4, 37, 8, gold, ink, 3);
          line(-9, -4, -9, 4, teal);
        });
        for (let i = 0; i < 4; i++) {
          const k = ease(t, 6 + i * 0.94, 8.6 + i * 0.94);
          if (k > 0) note(116 - 61 * k - i * 46, 153 - 74 * k - (i % 2) * 24, 0.82 * k, i % 2 ? teal : red);
        }
      } else {
        const lift = ease(t, 0.8, 5.4),
          load = -12 + lift * 56,
          h = pose(t, 0, 126, 2.6, 104, 5.4, 135, 6, 154, 6.6, 149, 7.3, 153);
        const sink = pose(t, 0, 0, 5.4, 0, 6, 19, 6.6, 14, 7.3, 18);
        person(-174, 337, 1.17, teal, 'goggles', pose(t, 0, 0, 4, -0.24, 8, 0.4), [load - 95, h + 52]);
        shade(48, 336, 141);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-280, 0, 590, 337);
        ctx.clip();
        for (const x of [-40, 134]) wheel(x, 295 + sink, 42, 0);
        box(-101, 238 + sink, 289, 27, plum, ink, 6);
        line(-95, 244 + sink, 182, 244 + sink, gold, 4);
        volume(-25, 211 + sink, red);
        volume(-25, 184 + sink, teal);
        at(load, h, 1, 0, () => {
          box(-98, -30, 190, 79, teal, ink, 8);
          box(-86, -20, 166, 57, plum, gold, 6);
          for (let i = 0; i < 9; i++) line(-76 + i * 12, 25, -76 + i * 12, -11, brass, 5);
          seal(52, 8, 21);
          path('M30-30Q32-77 113-88L130-44Q88-54 73-30Z', gold, ink, 4);
          at(122, -66, 1, -0.39, () => dot(0, 0, 13, plum, brass, 5, 31));
        });
        ctx.restore();
        for (const x of [-40, 134])
          for (const sign of [-1, 1]) at(x + sign * 32, 332, sign, -sign * sink * 0.022, () => box(0, -6, 35, 9, brass, ink, 3));
        glint(100, 296, ease(t, 6, 7.3));
      }
    },
    foot ? 10.9 : 9,
  );
}
