import { atelier } from './atelier.js';
export { atelier };

export default function semaphore(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, glint, person, flag, stage } = atelier(
    ctx,
    night,
    foot,
    11,
  );
  function ridge() {
    path('M51 337L97 234L148 196L197 148L243 185L302 274V337Z', plum, ink, 4);
    box(123, 164, 117, 136, teal, ink, 3);
    box(106, 154, 151, 20, brass, ink, 3);
    seal(180, 205, 19);
    for (let i = 0; i < 3; i++) box(143 + i * 30, 244, 15, 37, cream, ink, 7);
    box(-248, 306, 225, 31, teal, ink);
    box(-252, 304, 234, 8, brass, ink);
  }
  return stage(
    (t) => {
      const look = foot ? 1 : ease(t, 7, 9.5),
        send = foot ? ease(t, 1, 4.7) : 0;
      person(183, 154, -0.66, red, 'cap', look * 0.36, [foot ? 150 : 139, foot ? 103 : 71 + 27 * look, 4]);
      if (!foot)
        at(162, 53, 0.96, -0.66 * look, () => {
          box(-76, -6, 80, 13, brass, ink);
          box(-78, -10, 12, 21, teal, ink);
        });
      if (foot) flag(150, 103, gold, 0.21 - 0.41 * send, -0.65);
      const raise = foot ? ease(t, 5.1, 8.9) : pose(t, 0, 0, 4, 0, 5, 0.29, 5.8, 0.04, 6.6, 0.23, 7, 0.16);
      const high = foot ? 1 : ease(t, 0.7, 2.1),
        low = foot ? 1 : ease(t, 2.1, 3.8);
      person(-128, 304, 0.92, teal, 'cap', -0.18 - look * 0.18, [-74, 221 - 45 * low]);
      line(-141, 207, -190, 218 - 49 * high, ink, 17);
      line(-141, 207, -190, 218 - 49 * high, teal, 11);
      flag(-190, 218 - 49 * high, red, 0.5 - 1.06 * high, -1);
      flag(-74, 221 - 45 * low, teal, -0.1 + 0.52 * low);
      const y = 288 - 153 * raise;
      line(21, 334, 21, 41, ink, 6);
      dot(21, 38, 8, brass, ink);
      line(-74, 221 - 45 * low, 21, y, gold, 2);
      flag(21, y, gold, 0, 0.9);
      seal(21, y, 9);
      if (foot) glint(44, 83, ease(t, 8.8, 11));
      else glint(107, 95, ease(t, 9, 11));
    },
    foot ? 10 : 10.5,
    ridge,
  );
}
