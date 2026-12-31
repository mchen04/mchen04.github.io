import { atelier } from './atelier.js';
export { atelier };

export default function press(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, ease, pose, at, fade, path, line, box, seal, glint, wheel, bench, person, stage } = atelier(
    ctx,
    night,
    foot,
    8,
    'hall',
  );
  function frame() {
    bench(-182, 269, 365);
    box(-135, 80, 26, 189, plum, ink);
    box(109, 80, 26, 189, plum, ink);
    box(-148, 71, 296, 29, teal, ink, 5);
    line(-141, 78, 141, 78, gold);
    seal(0, 84, 19);
  }
  return stage(
    (t) => {
      const lift = foot ? ease(t, 6, 9.8) : ease(t, 1, 4.9),
        y = 163 - 39 * lift;
      const roll = foot ? pose(t, 0, 0, 1, 0.05, 5, 1) : 0;
      const turn = foot ? roll * 7 : lift * 4;
      wheel(-138, 185, 61, turn, 12);
      seal(-138, 185, 22);
      person(-226, 337, 1.13, teal, 'bun', pose(t, 0, 0.12, 6, -0.17, 10, 0.15), [-138 - 32 * Math.cos(turn), 185 + 32 * Math.sin(turn)]);
      box(-81, y - 45, 162, 162, cream, ink, 4);
      box(-69, y - 32, 138, 135, null, brass, 1, 2);
      for (const x of [-53, 53]) {
        line(x, 90, x, y - 39, ink, 5);
        box(x - 8, y - 50, 16, 14, brass, ink, 3);
      }
      function date(previous) {
        at(0, y + 48, 1, 0, () => {
          path('M-47-31L-30-42V27M-43 27H-16', null, previous ? red : ink, 10);
          path(previous ? 'M42-35Q-8 7 13 26C45 48 66-17 12-4' : 'M6-39H54L18 28', null, previous ? red : ink, 10);
          line(-50, 45, 49, 45, brass, 3);
          seal(0, -60, 13, teal);
        });
      }
      fade(foot ? 0 : 0.65 * ease(t, 4, 7), () => date(true));
      ctx.save();
      ctx.beginPath();
      ctx.rect(-81, y - 45, 162, foot ? roll * 162 : 162);
      ctx.clip();
      date(false);
      ctx.restore();
      const h = foot ? pose(t, 0, 118, 1, 118, 5, 280) : 271;
      box(-128, h - 13, 256, 27, brass, ink, 9);
      box(-102, h - 12, 204, 25, plum, ink, 7);
      line(-95, h - 5, 95, h - 5, teal, 4);
      if (foot) glint(56, 102, ease(t, 9, 11.6));
    },
    foot ? 10 : 8,
    frame,
  );
}
