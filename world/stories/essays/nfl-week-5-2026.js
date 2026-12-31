export default function pennants({ foot, ink, red, rust, teal, gold, paper, wood, at, dot, line, path, box, beam, table, person, star, ease }) {
  function flag(x, y, angle, f, spread, t) {
    at(
      x,
      y,
      () => {
        line(ink, 10, 0, 0, 0, -143);
        line(gold, 3, -2, 0, -2, -143);
        dot(0, -147, 7, gold, ink);
        at(
          3,
          -138,
          () => {
            const flutter = 7 * Math.sin(t * 3 + x);
            path(`M0 0Q31 -5 55 9L98 ${9 + flutter}L72 ${30 + flutter}L91 ${57 + flutter}Q61 57 37 48L0 54Z`, f, ink, 3);
            line(gold, 2, 3, 6, 36, 8, 77, 17 + flutter);
            star(28, 27, 18, paper);
          },
          spread,
          0,
          1,
        );
      },
      1,
      angle,
    );
  }
  return {
    place: 5,
    still: foot ? 11 : 4.8,
    back() {
      if (foot) table(-147, 279, 286);
      else
        for (const x of [-90, 40, 170]) {
          box(x - 5, 234, 10, 110, ink);
          beam(x - 19, 328, 38);
          dot(x, 234, 10, wood, ink);
        }
    },
    draw(t) {
      if (!foot) {
        const pull = ease(t, 0.6, 1.7) - ease(t, 3, 4),
          fall = ease(t, 5.4, 7.7),
          second = ease(t, 7.25, 10);
        person(-190, red, 1, { z: 1.22, reach: [-130, 196 + 62 * pull], look: -0.45 + 0.74 * second, bend: 12 * pull + 14 * second });
        line(ink, 3, -130, 196 + 62 * pull, -130, 61, 168, 61, 168, 84);
        [-90, 40, 170].forEach((x, i) => {
          const a = [0, fall, second][i];
          flag(x, 234, 1.79 * a - 0.09 * Math.sin(a * Math.PI * 4), red, 0.08 + 0.92 * ease(t, 1 + i * 0.74, 2.6 + i * 0.74), t);
          dot(x, 234, 8, gold, ink);
        });
      } else {
        const a = ease(t, 0.7, 3.8),
          b = ease(t, 3.9, 6.8),
          high = ease(t, 7, 11.2);
        line(ink, 9, 128, 344, 128, 52);
        dot(128, 51, 9, gold, ink);
        flag(128, 342 - 134 * high, 0, teal, 0.35 + 0.65 * high, t);
        flag(-94, 344, -1.1 + 1.21 * a, red, 0.88, t);
        flag(3, 344, -1.1 + 1.24 * b, rust, 0.84, t);
        const x = -179;
        person(x, teal, 1, { style: 1, z: 0.92, look: 0.28 - 0.72 * high, bend: 24 * (1 - high), reach: [x + 65, 291 - 54 * a] });
      }
    },
  };
}
