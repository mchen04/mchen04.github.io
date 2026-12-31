export default function supper({ foot, ink, red, teal, gold, paper, rust, wood, dot, beam, person, line, star, seal, at, ease, glint, table, path }) {
  function slip(x, y, newer, pressed) {
    at(x, y, () => {
      path('M-92-76H95V79L74 67L55 79L38 67L18 79L0 67L-20 79L-38 67L-56 79L-76 67L-92 79Z', paper, ink, 3);
      for (let i = 0; i < 3; i++) {
        const u = -50 + i * 38;
        dot(-62, u, 11, i === 1 && newer ? red : teal);
        line(ink, 5, -38, u, 6 + (i === 1 && newer ? 56 : 0), u);
      }
      dot(58, newer ? 30 : -41, 23, pressed ? red : null, rust);
      if (pressed) star(58, 30, 16);
    });
  }
  return {
    place: 15,
    still: foot ? 10.8 : 7.6,
    back() {
      table(-268, 270, 536);
      beam(-204, 99, 402);
      for (let i = 0; i < 5; i++) {
        const x = i * 75 - 147;
        dot(x, 64, 26, paper, ink);
        dot(x, 64, 19, null, teal);
        star(x, 64, 12, red);
      }
    },
    draw(t) {
      const swap = foot ? 1 : ease(t, 3.1, 6.8),
        reach = ease(t, 0.7, 4.2),
        read = foot ? ease(t, 4.5, 7.8) : 0,
        down = foot ? ease(t, 7.8, 9.8) : 0;
      const x = 118 - 63 * reach,
        y = 194 - 47 * reach + 73 * read - 26 * down;
      person(-190, teal, 1, { style: 1, z: 1.08, reach: [-118, 224 + 32 * (1 - swap)], look: swap * 0.22 });
      person(193, red, -1, { style: 2, z: 1.16, look: 0.17 + 0.47 * read, reach: [x + 29, y + 8], bend: 14 * read });
      if (swap < 1) slip(-455 * swap, 181 + 98 * swap, false, false);
      if (swap) slip(-455 * (1 - swap), 181, true, down > 0.83);
      at(
        x,
        y,
        () => {
          dot(0, -23, 21, rust, ink);
          line(wood, 17, 0, -12, 0, 16);
          beam(-32, 9, 64, 20);
          seal(0, 25, 22, red);
          if (foot && down < 0.83) line(gold, 3, -23, 33, -11, 42, 6, 34);
        },
        1 - 0.23 * down,
        -0.12 * (1 - reach),
      );
      if (foot && down > 0.83) glint(57, 210, ease(t, 9.3, 11.2), 62);
    },
  };
}
