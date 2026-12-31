export default function bench({ foot, ink, red, teal, blue, gold, rust, dot, box, beam, person, line, star, seal, at, ease, glint }) {
  function captain(x, d) {
    person(x, red, -1, { z: 1.24, walk: d, style: 0, look: -0.12 });
    at(x, 242, () => {
      box(-23, -9, 46, 18, gold, ink);
      star(0, 0, 10, ink);
    });
  }
  return {
    place: 8,
    still: foot ? 10.8 : 9.6,
    back() {
      for (const x of [-136, 117]) box(x, 234, 20, 110, ink);
      for (const y of [226, 252, 290]) beam(-159, y, 315, 22);
      for (const x of [-115, -40, 35, 110]) seal(x, 302, 10, teal);
      if (foot)
        for (const x of [144, 286]) {
          box(x - 7, 125, 14, 219, ink);
          dot(x, 120, 13, gold, ink);
        }
    },
    draw(t) {
      if (!foot) {
        for (let j = 0; j < 4; j++) {
          const d = 570 * ease(t, 0.9 + j * 0.87, 5.1 + j * 1.01);
          person(-117 + j * 75 - d, j % 2 ? teal : blue, -1, { walk: d, z: 0.78, style: j });
        }
        const d = 413 * ease(t, 4.3, 10.5);
        captain(390 - d, d);
        person(240, rust, -1, { style: 1, look: 0.29 * ease(t, 6, 10), reach: [180, 203 + 43 * ease(t, 2, 5)] });
      } else {
        const open = ease(t, 1, 4.3),
          d = 350 * ease(t, 4, 10.1);
        for (const j of [-1, 1])
          at(
            215 + 71 * j,
            156,
            () => {
              for (let i = 0; i < 5; i++) line(ink, 7, i * 16, -1, i * 16, 186);
              for (const y of [0, 96, 158]) beam(-3, y, 74);
              seal(35, 61, 21);
            },
            -j * (1 - 0.94 * open),
            0,
            1,
          );
        person(-223, blue, 1, { style: 1, reach: [-159, 213 - 42 * open], look: -0.21 });
        person(241 - d, teal, -1, { walk: d, z: 0.87, style: 2, bend: 10 * ease(t, 10.2, 11.5) });
        line(gold, 2, -158, 209 - 38 * open, 144, 152);
        glint(-108, 203, ease(t, 9.9, 11.9), 51);
      }
    },
  };
}
