export default function kitchen({ foot, ink, dark, teal, red, rust, wood, gold, paper, at, line, dot, path, beam, table, person, ease, seal, glint }) {
  function book(x, y, open) {
    at(x, y, () => {
      for (const d of [-1, 1])
        at(
          0,
          0,
          () => {
            path('M0 0L66-21V-87L0-71Z', rust, ink, 3);
            path('M1-60Q25-85 62-90L62-27L1-8Z', paper, gold);
            for (let i = 0; i < 4; i++) line(wood, 2, 10, -50 + i * 9, 48, -64 + i * 9);
          },
          d * (0.28 + 0.72 * open),
          0,
          1,
        );
      seal(0, -24, 12);
    });
  }
  function plate(x, y, w) {
    dot(x, y, w, paper, ink, 36);
    dot(x, y, w * 0.75, null, teal, 28);
  }
  return {
    place: 3,
    still: foot ? 9.5 : 4.4,
    back() {
      for (const d of [-1, 1]) {
        line(ink, 6, 315 * d, 142, 315 * d, 20, 184 * d, 20);
        beam(196 * d - 73, 39, 146, 12);
        for (let i = 0; i < 3; i++) {
          const x = d * (165 + i * 44);
          line(ink, 4, x, 50, x, 87);
          dot(x, 96, 17, i === 0 ? rust : wood, ink);
          dot(x - 2, 94, 12, null, gold);
        }
      }
      table(-273, 280, 556);
      beam(-278, 227, 205);
      beam(109, 244, 166);
    },
    draw(t) {
      const shut = foot ? 1 - ease(t, 1.6, 4) : ease(t, 2.1, 3.5),
        lift = foot ? ease(t, 0.8, 3.5) : 0;
      const wash = ease(t, 3.4, 5),
        dish = foot ? ease(t, 6, 10.4) : 0,
        scrub = wash * (1 - dish) * Math.sin(t * 5);
      const x = -126 + 38 * lift,
        y = 227 - 28 * lift;
      if (foot) person(-208, teal, 1, { style: 1, z: 1.16, look: 0.15, reach: [x - 17, y - 6] });
      person(39, red, foot ? 1 : -1, {
        z: 1.27,
        hat: 'chef',
        style: 2,
        look: 0.29 * wash - 0.62 * dish,
        far: [4, 260 + scrub * 6],
        reach: foot ? [43 + 108 * dish, 243 - 59 * Math.sin(dish * Math.PI) - 37 * dish] : [-88 + 141 * wash, 232 + 26 * wash - 10 * scrub],
      });
      book(x, y, 1 - shut);
      for (let j = 0; j < 4; j++) {
        const u = ((t + j * 0.57) % 2.28) / 2.28;
        if (shut < 0.95)
          at(
            x + 48 + u * 71,
            y - 67 - u * 84 + j * 6,
            () => {
              dot(0, 0, 7, gold, ink, 5);
              line(ink, 3, 5, -2, 5, -21, 16, -17);
            },
            (1 - shut) * Math.sin(u * Math.PI),
          );
      }
      if (foot) plate(48 + 133 * dish, 246 - 59 * Math.sin(dish * Math.PI) - 38 * dish, 29 - 18 * dish);
      for (const u of [213, 242]) plate(u, 208, 12);
      beam(144, 233, 124, 10);
      for (let u = 154; u < 267; u += 29) line(ink, 6, u, 231, u, 204);
      path('M-59 235H134L112 280H-37Z', teal, dark, 4);
      beam(-65, 232, 206, 12);
      seal(42, 259, 14, red);
      for (let i = 0; i < 19; i++) dot(-38 + i * 8.7, 235 + 6 * Math.sin(i + scrub), 10 + (i % 5), '#fff6d8e8', '#7eb1ac');
      for (let j = 0; j < 5; j++) {
        const u = (t * 0.58 + j * 0.2) % 1,
          r = 8 * Math.sin(u * Math.PI) * wash * (1 - dish);
        if (r > 1) dot(85 + 11 * j + Math.sin(u * 5) * 8, 228 - 78 * u, r, '#ddfaff63', paper);
      }
      if (foot) glint(178, 187, ease(t, 10, 11.8), 47);
    },
  };
}
