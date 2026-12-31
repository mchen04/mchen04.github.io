import { atelier } from './atelier.js';
export { atelier };

export default function lens(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, ease, at, fade, path, line, box, dot, seal, glint, bench, person, stage } = atelier(
    ctx,
    night,
    foot,
    15,
    'hall',
  );
  function tile(x, y, r) {
    dot(x, y, r, '#3475ad', ink, 4);
    dot(x, y, r - 7, '#58acd2', cream, 2);
    at(x, y, r / 72, 0, () => {
      path('M-57-14Q-43-58 2-58L-38-11Z', '#b1ebf6');
      seal(0, 0, 19, teal);
    });
  }
  return stage(
    (t) => {
      const angle = ease(t, 0.6, 4.9) * Math.PI * 2;
      if (foot) {
        box(-141, 48, 282, 233, cream, ink, 5, 5);
        box(-130, 58, 260, 212, null, brass, 3, 2);
        const cx = 104 * Math.cos(angle),
          cy = 166 + 64 * Math.sin(angle),
          mark = ease(t, 8.7, 11);
        ctx.beginPath();
        ctx.ellipse(0, 166, 104, 64, 0, 0, angle);
        ctx.strokeStyle = plum;
        ctx.lineWidth = 6;
        ctx.stroke();
        const k = ease(t, 5, 8.6);
        if (k > 0) tile(197 * (1 - k), 216 - 50 * k, 61);
        const px = (1 - k) * cx + k * (-104 + 42 * mark),
          py = (1 - k) * cy + k * 166;
        person(-212, 337, 1.12, plum, 'bun', 0.13, [-152, 178 + 0.42 * (py - 176)]);
        line(-154, 178 + 0.42 * (py - 176), px, py, brass, 5);
        dot(px, py, 6, red, ink);
        line(-104, 166, -104 + 42 * mark, 166, red, 6);
        for (const x of [-104, -62]) fade(mark, () => line(x, 154, x, 178, red, 4));
      } else {
        const fit = ease(t, 5.6, 8.2),
          radius = 98 - 28 * ease(t, 1, 6);
        box(-3, 126, 28, 158, teal, ink);
        dot(11, 164, 85, brass, ink, 6);
        dot(11, 164, 74, plum, gold, 3);
        const x = -49 + 60 * fit;
        dot(x, 164, radius, '#a4d5dcee', ink, 5);
        dot(x, 164, radius - 8, null, cream, 2);
        at(x, 164, 1, angle, () => {
          path('M-45-22Q-26-54 8-50L-21-19Z', cream);
          seal(0, 0, 18);
        });
        fade(ease(t, 7.9, 10.7), () => tile(11, 164, 70));
        const gx = x - radius,
          gy = 164 + 24 * Math.sin(t * 6) * (1 - fit);
        person(-214, 337, 1.12, teal, 'goggles', 0.15, [gx - 38, gy + 32]);
        line(gx - 38, gy + 32, gx, gy, brass, 11);
        glint(gx, gy, Math.abs(Math.sin(6 * t)) * (1 - fit), 15);
        glint(56, 118, ease(t, 10, 11.8));
      }
    },
    foot ? 11.8 : 11,
    () => bench(-162, 284, 328),
  );
}
