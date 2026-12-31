import { atelier } from './atelier.js';
export { atelier };

export default function needles(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, cream, ease, at, path, line, box, dot, seal, glint, bench, person, stage } = atelier(
    ctx,
    night,
    foot,
    12,
    'hall',
  );
  function gramophone() {
    box(-94, 247, 188, 44, teal, ink, 6);
    box(-85, 255, 170, 27, plum, brass);
    seal(0, 269, 11);
    path('M50 246Q83 134 18 116L-9 179Q40 170 31 245Z', brass, ink, 5);
    path('M49 245Q61 174 23 157L-9 165M31 125Q87 161 54 245', null, gold, 3);
    at(-1, 146, 1, 0.42, () => {
      dot(0, 0, 73, gold, ink, 5, 46);
      dot(0, 0, 61, brass, cream, 4, 38);
      dot(0, 0, 33, plum, ink, 4, 22);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        line(32 * Math.cos(a), 22 * Math.sin(a), 61 * Math.cos(a), 38 * Math.sin(a), gold, 2);
      }
    });
  }
  return stage(
    (t) => {
      const align = foot ? ease(t, 2, 5) : 0,
        beat = foot ? ease(t, 5.8, 9.7) : 0,
        phase = 6 * t;
      if (foot) person(0, 337, 1.03, red, 'goggles', 0.28, [73 + align * 41, 225]);
      for (const sign of [-1, 1])
        at(sign * 142, 0, sign, 0, () => {
          gramophone();
          dot(0, 238, 67, ink, gold, 3, 10);
          dot(Math.cos(phase) * 44, 238 + 6 * Math.sin(phase), 5, red);
          const needle = sign > 0 ? -69 + 41 * align : -28;
          path(`M-80 253V211L${needle} 229V236`, null, ink, 9);
          line(-80, 211, needle, 229, gold, 4);
          dot(needle, 236, 5, cream, ink);
          const flutter = foot ? beat : sign > 0 ? 0.05 : ease(t, 1, 4) * 0.84;
          at(8 + 47 * beat, 90 - 43 * beat, 1, -0.15, () => {
            const spread = 20 + flutter * 11 * Math.sin(phase * 2);
            for (const i of [-1, 1])
              at(0, 0, i, 0, () => {
                path(`M0-2Q${spread + 6}-34 ${spread}-7Q${spread} 10 3 7Z`, sign > 0 ? blue : gold, ink, 3);
                dot(spread * 0.7, -5, 4, red, ink);
                line(0, -7, 5, -18, ink, 2);
              });
            line(0, -6, 0, 10, ink, 5);
          });
          glint(-29, 226, ease(t, 5, 6.4) * align);
        });
    },
    foot ? 10 : 5,
    () => {
      for (const x of [-249, 35]) bench(x, 292, 214);
    },
  );
}
