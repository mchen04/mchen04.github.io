export default function shelf({ foot, ink, red, teal, jade, gold, paper, dot, box, beam, person, line, star, at, ease, path, glow, glint }) {
  function prospect(x, y, f, r) {
    at(
      x,
      y,
      () => {
        box(-26, -7, 52, 10, ink, gold, 3);
        path('M-20-9Q-34-36-8-52V-66H8V-52Q34-37 20-9Z', f, ink, 3);
        dot(0, -70, 20, f, ink);
        line(gold, 4, -15, -55, 13, -55);
        star(0, -31, 13);
        glow(0, -70, 33, '#ffca6397');
      },
      r,
    );
  }
  return {
    place: 18,
    still: foot ? 11 : 7.8,
    back() {
      box(-199, 78, 311, 162, ink, gold, 4);
      beam(-216, 68, 345);
      beam(-215, 224, 344, 24);
      for (let j = 0; j < 3; j++) {
        const x = j * 96 - 142;
        box(x - 40, 97, 80, 126, '#57344a', gold, 42);
        star(x, 236, 10);
      }
    },
    draw(t) {
      const show = foot ? 1 : ease(t, 3.4, 6.8),
        swap = foot ? ease(t, 1.3, 7.1) : 0,
        open = foot ? ease(t, 7.4, 11.2) : 0;
      person(238, teal, -1, { style: 1, look: -0.22, reach: [164, 268 - 65 * show + 93 * swap] });
      person(-237, red, 1, { style: 2, reach: [-179, 223 + 42 * open], look: -0.17 + 0.54 * open });
      for (let j = 0; j < 3; j++) {
        const u = foot ? ease(t, 0.6 + j * 0.6, 5 + j * 0.7) : 0;
        prospect(-142 + 96 * j + (251 - 46 * j) * u, 218 + 78 * u + 25 * Math.sin(Math.PI * u), [teal, red, jade][j], 1 - 0.4 * u);
        if (!foot) glint(-142 + j * 96, 149, ease(t, j + 0.5, j + 3.4), 46);
      }
      prospect(164 - 212 * swap, 263 - 65 * show + 18 * swap - 81 * Math.sin(Math.PI * swap), gold, 0.7 + 0.5 * show);
      if (foot) beam(81, 296, 151);
      if (foot && open)
        at(
          -139,
          344,
          () => {
            box(-5, -71, 10, 71, ink);
            beam(-52, -93, 104, 58);
            path('M-18-44V-81H15V-44Z', ink, paper);
            path('M-18-81L3-72V-34L-18-44Z', gold, ink);
            star(29, -64, 16);
          },
          1,
          0,
          open,
        );
    },
  };
}
