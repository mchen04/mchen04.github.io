export default function stars({ foot, night, ink, blue, teal, red, gold, paper, at, line, dot, path, person, star, ease, mix, glow, glint, gradient }) {
  function horn(x, y, d) {
    at(
      x,
      y,
      () => {
        path('M-16-7Q26-8 55-38V38Q24 9-16 7Z', gold, ink, 3);
        dot(56, 0, 10, teal, ink, 38);
        line(ink, 5, -12, 0, -34, 0);
        star(30, 0, 10, red);
      },
      d,
      0,
      1,
    );
  }
  const pattern = [
    [-92, 106],
    [-28, 69],
    [16, 129],
    [71, 100],
    [121, 125],
    [173, 74],
  ];
  return {
    place: 14,
    still: foot ? 8.1 : 6.9,
    back() {
      path('M-255 0H255L236 128Q2 296-236 128Z', gradient(0, 221, ink, night ? blue : teal), gold, 3);
      for (let j = 0; j < 52; j++) star(Math.sin(j * 4.35) * 205, 10 + ((j * 43) % 120), (j % 4) + 0.7, '#ffdfa790');
    },
    draw(t) {
      const ask = ease(t, 3.4, 5.7),
        answer = ease(t, 5.7, 8.3);
      person(-185, red, 1, { z: 0.88, look: -0.49 * ask, reach: [-132, 222], style: 3, bend: 8 * answer });
      horn(-130, 212, 1);
      if (foot) {
        person(221, teal, -1, { style: 1, z: 1.06, look: -0.33, reach: [160, 203] });
        horn(157, 194, -1);
      }
      if (!foot)
        for (const d of [-1, 1]) {
          const u = ease(t, 0.5, 3.7);
          at(
            mix(-59, 119, u),
            211 + d * 43 * u,
            () => {
              dot(0, 0, 28, paper, ink);
              if (d > 0) star(0, 0, 22, red);
              else path('M-18 12L0-18L18 12Z', teal, ink);
            },
            1 - ask,
          );
        }
      pattern.forEach(([x, y], j) => {
        const u = foot ? ease(t, 1.4 + j * 1.54, 2.8 + j * 1.54) : ease(t, 3.8 + j * 0.42, 4.6 + j * 0.42);
        if (!u) return;
        if (j && (foot || j < 3)) line(gold, 3, ...pattern[j - 1], mix(pattern[j - 1][0], x, u), mix(pattern[j - 1][1], y, u));
        glow(x, y, 31 * u);
        star(x, y, 19 * u, !foot && j > 2 ? red : paper);
        if (foot) {
          const v = ease(t, 3.1 + j * 1.28, 4.6 + j * 1.28);
          star(-69 + 23 * j, 236 + (y - 98) * 0.42, 10 * v, gold);
          if (j < 5) glint(x, y, ease(t, 2 + j * 1.54, 3.9 + j * 1.54));
        }
      });
      if (!foot && ask) path(`M-85 178q75 ${-70 + answer * 57} 114 -21`, null, red, 5);
    },
  };
}
