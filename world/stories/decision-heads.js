import { atelier } from './atelier.js';
export { atelier };

export default function tribunal(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, bench, person, bird, stage } = atelier(
    ctx,
    night,
    foot,
    9,
    'hall',
  );
  function room() {
    if (foot) {
      for (const x of [-118, 225]) line(x, -110, x, 93, brass, 4);
      box(-124, 91, 355, 12, ink);
      box(-124, 91, 355, 3, gold);
      box(-100, 208, 13, 84, ink);
      box(-103, 285, 27, 7, brass, ink);
      bench(-111, 292, 333);
    } else bench(-118, 283, 368);
  }
  return stage(
    (t) => {
      const review = foot ? ease(t, 0.5, 3.4) : 0,
        mark = foot ? ease(t, 3.7, 5.8) : 0;
      for (let i = 0; i < 3; i++) {
        const x = -58 + i * 120,
          k = ease(t, 5.9 + i * 1.5, 7.7 + i * 1.5),
          sort = ease(t, 1.6 + i * 2.4, 4.2 + i * 2.4);
        const y = foot ? 270 - 200 * k - 50 * Math.sin(Math.PI * k) : 109 + 11 * Math.sin(4 * t + i);
        if (!foot) {
          const h = y + 12 + sort * (225 - y);
          at(x + 40, h, 0.78, sort * 0.15, () => {
            box(-37, -26, 74, 52, cream, ink);
            path('M-36-24L0 2L36-24', null, brass, 4);
            seal(0, 0, 10);
          });
          at(x + 34, 280, 1, 0, () => {
            path('M-49-48H49L38 0H-38Z', [teal, plum, red][i], ink, 4);
            box(-51, -49, 102, 8, brass, ink);
            for (let j = 0; j <= i; j++) dot(j * 14 - 7 * i, -21, 4, gold);
          });
        }
        bird(x, y, 1.1, foot ? Math.sin(k * Math.PI) * Math.sin(t * 19) : 0.54 * Math.sin(t * 9 + i), [teal, plum, red][i]);
        dot(x - 5, y - 32, 8, null, ink, 4);
        line(x - 5, y - 25, x - 5, y - 14, brass, 4);
      }
      const rest = ease(t, 5.9, 7.3);
      const penX = -55 + 62 * Math.cos(mark * Math.PI * 2) - 117 * rest,
        penY = 183 + 16 * Math.sin(mark * Math.PI * 2) + 66 * rest;
      person(
        -197,
        337,
        1.18,
        plum,
        'hat',
        pose(t, 0, -0.15, 3, 0.17, 8, -0.2, 12, 0.28),
        foot ? [Math.max(-158, penX - 74), penY + 31] : [-129, 183],
      );
      if (foot) {
        const h = 220 - 37 * review;
        box(-126, h - 62, 146, 131, cream, ink);
        seal(-103, h - 41, 10);
        for (let j = -1; j < 3; j++) line(-103, h + j * 19, -4, h + j * 19, plum, 4);
        if (mark > 0) {
          ctx.beginPath();
          ctx.ellipse(-55, h, 62, 16, 0, 0, Math.PI * 2 * mark);
          ctx.strokeStyle = red;
          ctx.lineWidth = 6;
          ctx.stroke();
        }
        line(Math.max(-158, penX - 74), penY + 31, penX, penY, red, 6);
      } else line(-129, 183, -90 + 25 * Math.sin(t * 2), 123, ink, 6);
    },
    foot ? 11.8 : 8,
    room,
  );
}
