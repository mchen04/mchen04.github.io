import { atelier } from './atelier.js';
export { atelier };

export default function splice(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, paper, ease, pose, at, path, line, box, dot, seal, glint, wheel, person, stage } = atelier(
    ctx,
    night,
    foot,
    5,
  );
  function towers() {
    for (const x of [-241, 241]) {
      box(x - 12, 68, 24, 269, plum, ink);
      box(x - 7, 68, 4, 269, brass);
      wheel(x, 73, 38, 0);
      seal(x, 73, 15);
    }
  }
  return stage(
    (t) => {
      const gap = foot ? 1 - ease(t, 1.6, 4) : pose(t, 0, 0, 6, 0, 6.5, 1.24, 7, 0.82, 8.5, 1);
      const x = foot ? pose(t, 0, -24, 4, -24, 8, 33) : pose(t, 0, -78, 1, -78, 5.9, -20, 6.6, -31, 8, -24);
      const end = 17 + gap * 105,
        sheet = 103 + gap * 28,
        finish = foot ? ease(t, 5.7, 10.6) : 0;
      path(`M-241 36Q-106 60 17 67M241 36L${end} ${67 + gap * 42}`, null, ink, 6);
      if (gap > 0) {
        dot(17, 67, 5, gold, ink);
        dot(end, 67 + gap * 42, 6, red, ink);
      }
      for (const u of [-73, 20]) line(x + u, 67 - Math.abs(x + u - 17) * 0.12, x + u, sheet, ink, 4);
      box(x - 102, sheet, 202, 142, paper, ink, 5);
      box(x - 91, sheet + 9, 179, 124, cream, brass, 3, 2);
      for (const a of [-102, 100]) box(x + a - 9, sheet - 7, 18, 156, gold, ink, 8);
      const y = sheet + 89;
      path(`M${x - 78} ${y}l25-44 27 44-14-24 17-35 26 59`, null, teal, 6);
      line(x - 78, y, x + 70 * finish, y, plum, 4);
      seal(x - 64, sheet + 112, 9, teal);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y - 86, 82 * finish, 94);
      ctx.clip();
      path(`M${x} ${y}l38-68 39 68ZM${x + 38} ${y - 68}v-9l24 5-24 5`, red, ink, 3);
      ctx.restore();
      const clip = foot ? 1 - ease(t, 4, 6) : ease(t, 5.9, 6.8);
      if (clip > 0)
        at(x, sheet, clip, 0, () => {
          box(-15, -16, 30, 34, brass, ink, 5);
          dot(0, -18, 8, null, ink, 4);
          line(0, 14, 0, 89, brass, 6);
          seal(0, 89);
        });
      if (foot) {
        const k = ease(t, 4, 5.8),
          px = 17 + (x + 82 * finish - 17) * k,
          py = 67 + (y - 67) * k;
        person(175, 337, -1.19, teal, 'bun', pose(t, 0, 0.22, 4, -0.3, 9, 0.25), [Math.max(101, px + 35), Math.max(139, py + 21)]);
        line(px, py, Math.max(101, px + 35), Math.max(139, py + 21), ink, 6);
        glint(17, 67, ease(t, 3.8, 5));
        glint(x + 42, y - 72, ease(t, 10, 11.8));
      } else {
        person(-213, 337, 1.12, plum, 'cap', -0.16, [x - 80, sheet + 91]);
        glint(17, 67, ease(t, 6, 7));
      }
    },
    foot ? 11 : 8,
    towers,
  );
}
