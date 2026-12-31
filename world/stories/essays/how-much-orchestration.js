export default function tubes({ foot, ink, teal, red, rust, gold, paper, at, line, path, box, beam, table, person, ease, mix, seal, star }) {
  function drawing(x, y, image) {
    at(x, y, () => {
      path('M-43-40H29L43-25V41H-43Z', paper, ink, 3);
      path('M29-40V-25H43Z', gold, rust);
      if (image) {
        path('M-30 9H32L19 24H-17Z', teal, ink);
        path('M-3 3V-28L-24 3ZM3-19L21 3H3Z', red, ink);
      } else line(rust, 3, -24, -16, 5, -16);
    });
  }
  return {
    place: 11,
    still: foot ? 7.7 : 10,
    back() {
      table(60, 268, 234);
    },
    draw(t) {
      const unplug = foot ? ease(t, 8, 10.8) : 0;
      if (!foot) {
        box(118, 64, 29, 79, ink);
        beam(100, 61, 65);
        seal(132, 86, 15, teal);
      }
      for (let j = 0; j < 6; j++) {
        const u = foot ? 1 : ease(t, 0.3 + j * 0.74, 1.25 + j * 0.74);
        if (!u) continue;
        at(
          -211 + j * 56,
          87,
          () => {
            for (const [w, f] of [
              [36, ink],
              [30, rust],
              [20, gold],
              [10, '#eba248'],
            ]) {
              if (j === 5) path(`M0 0H27Q62 0 62 33V${87 - 32 * unplug}`, null, f, w);
              else if (j === 0) path('M0 72V21Q0 0 20 0H65', null, f, w);
              else line(f, w, 0, 0, 56, 0);
            }
            box(0, -23, 11, 46, teal, ink, 4);
            star(5, 0, 8);
          },
          1,
          0,
          u,
        );
      }
      const d = foot ? 341 * ease(t, 0.5, 6.9) : 0,
        send = foot ? 1 : ease(t, 4.8, 7.9),
        receive = foot ? ease(t, 6.6, 8.6) : ease(t, 8.4, 10.2);
      const x = foot ? -363 + d : -204;
      person(x, red, 1, { walk: d, style: foot ? 3 : 0, look: foot ? 0 : -0.55, reach: foot ? [x + 70, 234] : [x + 65, 219] });
      person(229, teal, -1, { hat: 'lens', style: 1, z: 1.11, look: -0.45 + 0.8 * receive, reach: [157, 220 - 48 * unplug], bend: receive * 8 });
      if (!foot) {
        drawing(-105, 203, true);
        if (send > 0 && send < 1) seal(mix(-207, 131, send), 87, 20);
      }
      if (foot) drawing(x + 62 + 6 * receive, 225, true);
      if (foot || send > 0.92) drawing(143, 227, false);
      if (foot || t > 4)
        at(
          131,
          167 - 29 * unplug,
          () => {
            path('M-16-13H16L33 17H-33Z', gold, ink);
            box(-36, 12, 72, 10, rust, ink);
          },
          1,
          unplug * 0.53,
        );
    },
  };
}
