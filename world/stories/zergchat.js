import { atelier } from './atelier.js';
export { atelier };

export default function wireless(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, ease, pose, at, fade, path, line, box, dot, seal, person, flag, stage } = atelier(
    ctx,
    night,
    foot,
    7,
    'canal',
  );
  function canal() {
    for (const side of [-1, 1])
      at(0, 0, side, 0, () => {
        box(125, 296, 190, 41, plum, ink);
        box(117, 288, 200, 10, brass, ink);
        box(131, 238, 54, 50, teal, ink, 4);
        seal(157, 263);
        line(143, 239, 143, 134, ink, 4);
        dot(143, 132, 7, red, ink);
        line(116, 288, 116, 336, ink, 5);
      });
  }
  return stage(
    (t) => {
      const raise = foot ? ease(t, 2.2, 6.5) : 0,
        wave = foot ? ease(t, 6.5, 8) : 0;
      if (foot) {
        path('M-91 301H91L56 330H-63Z', teal, ink, 5);
        seal(0, 315);
        person(0, 300, 0.78, red, 'goggles', -0.2, [53, 218 - 47 * raise]);
        for (const i of [-1, 1]) {
          const y = 221 - 122 * raise;
          line(i * 92, 301, i * 92, 57, ink, 4);
          line(53, 218 - 47 * raise, i * 92, y, gold, 2);
          flag(i * 92, y, red, 0, -i * 0.63);
        }
      }
      for (const i of [-1, 1]) {
        const speak = foot ? 0 : ease(t, 1, 3) * (i < 0 ? 1 : ease(t, 4, 6));
        const h = 191 - wave * 75,
          x = 178 - wave * (28 + 12 * Math.sin(6 * t));
        person(i * 223, 288, -i * 0.92, i < 0 ? teal : plum, i < 0 ? 'cap' : 'bun', speak * 0.14, [i * x, h, wave * 15 + 3]);
        if (!foot) {
          line(i * x, h, i * 191, 157, ink, 7);
          dot(i * 191, 157, 10, brass, ink);
          for (let j = 0; j < 3; j++) {
            const k = ease(t, (i < 0 ? 1 : 5) + j * 0.6, (i < 0 ? 5 : 9) + j * 0.6);
            fade(Math.sin(Math.PI * k), () => at(i * (138 - 262 * k), 129, -i, 0, () => path('M0-30Q24 0 0 30', null, i < 0 ? gold : blue, 7)));
          }
        }
      }
      const mist = foot ? 1 - ease(t, 0.8, 4.7) : pose(t, 0, 0, 5, 0, 7.8, 1, 12, 0.95);
      fade(mist, () => {
        for (let i = 0; i < 7; i++) dot(-32 + 55 * Math.sin(i + t * 0.7), 96 + 24 * i, 91 + i * 3, night ? '#777998df' : '#ede3cbd9', null, 0, 36);
      });
    },
    foot ? 9 : 7.5,
    canal,
  );
}
