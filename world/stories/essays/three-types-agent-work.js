export default function parcels({ foot, ink, red, teal, blue, gold, paper, wood, dot, box, beam, person, line, star, seal, at, ease, path, table, glint }) {
  function letter(x, y, mark) {
    box(x - 55, y - 33, 110, 66, paper, ink, 4);
    line(wood, 3, x - 51, y - 29, x, y + 8, x + 51, y - 29);
    if (mark) seal(x, y + 4, 12, red);
  }
  function bag(x, y, f) {
    at(x, y, () => {
      path('M-20-63L21-63L12-41Q74 26 8 30Q-60 33-38 2L-11-42Z', f, ink, 3);
      line(gold, 7, -20, -45, 16, -45);
      star(-4, -5, 16);
    });
  }
  return {
    place: 17,
    still: foot ? 7.65 : 10.2,
    back() {
      beam(-129, 64, 258);
      for (let i = 0; i < 3; i++) {
        const x = -73 + i * 73;
        box(x - 30, 76, 60, 48, wood, ink);
        box(x - 22, 94, 44, 9, ink);
        star(x, 85, 7);
      }
    },
    draw(t) {
      if (!foot) {
        for (let i = 4; i >= 0; i--) {
          const d = i ? (271 - 61 * i) * ease(t, 0.4 + i * 1.4, 3.1 + i * 1.7) : 0;
          person(i ? -327 + d : -59, i % 2 ? teal : blue, 1, { style: i, z: 0.72 + i * 0.05, walk: d });
        }
        const sign = Math.sin(t * 4.5);
        person(204, red, -1, { style: 1, z: 1.4, look: 0.33, reach: [108, 203 + sign * 9] });
        table(-20, 259, 293);
        letter(69, 226, true);
        at(
          99,
          208 + sign * 9,
          () => {
            path('M0 0Q-28-61 42-103Q64-50 0 0', paper, ink);
            line(wood, 3, -9, 11, 34, -89);
          },
          1,
          0.25 * sign,
        );
        for (let j = 0; j < 8; j++) box(154, 254 - j * 7, 87, 7, paper, wood);
      } else {
        const split = ease(t, 4, 7);
        person(-86, red, 1, { style: 1, z: 1.2, reach: [-38, 234] });
        table(-129, 265, 258);
        letter(0, 227, split > 0 || t % 1.2 > 0.52);
        for (let i = 0; i < 3; i++) {
          const u = ease(t, i * 1.2, i * 1.2 + 1.1),
            y = 151 + 54 * Math.sin(Math.PI * u);
          if (i === Math.min(2, Math.floor(t / 1.2))) {
            beam(-41, y, 82, 18);
            line(ink, 17, 0, y - 34, 0, y);
            dot(0, y - 31, 17, gold, ink);
          }
        }
        for (const dir of [-1, 1]) {
          const d = 277 * ease(t, 7 + (dir + 1) * 0.43, 11.8),
            x = dir * (192 + d);
          person(x, dir < 0 ? blue : teal, dir, { walk: d, z: 0.88, style: dir < 0 ? 3 : 2, reach: [x + dir * 49, 238] });
          at(dir * (45 + 196 * split + d), 241 + 49 * split, () => bag(0, 0, dir < 0 ? red : teal), 0.72 + 0.22 * split);
        }
        glint(0, 220, ease(t, 3.8, 5.5), 67);
      }
    },
  };
}
