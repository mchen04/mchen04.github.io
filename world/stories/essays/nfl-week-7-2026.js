export default function reserve({ foot, ink, red, blue, teal, gold, paper, at, dot, line, path, box, beam, person, star, ease, mix, glint }) {
  function boot(x, y, f, z = 1) {
    at(
      x,
      y,
      () => {
        path('M-49-102H8L13-58Q15-43 54-34Q80-30 75-8L70 0H-45L-51-13Z', f, ink, 4);
        path('M-49-12H75L69 0H-46Z', ink);
        box(-48, -96, 56, 9, gold);
        star(-20, -57, 18);
        for (let i = 0; i < 4; i++) line(paper, 4, 3 + i * 9, -64 + i * 7, -7 + i * 10, -50 + i * 7);
        line(gold, 3, -43, -18, 66, -18);
      },
      z,
    );
  }
  return {
    place: 7,
    still: foot ? 8.8 : 8.2,
    back() {
      if (!foot) {
        beam(-295, 65, 268);
        line(ink, 7, -165, 78, -165, 119, -184, 137, -192, 123);
        dot(-192, 121, 6, gold);
        path('M-184 131Q-207 116-207 155', null, ink, 5);
        boot(-160, 251, red);
        dot(124, 183, 121, ink, gold);
        dot(124, 183, 109, paper, ink);
        for (let i = 0; i < 60; i++) at(124, 183, () => line(ink, i % 5 ? 2 : 5, 0, 101, 0, i % 5 ? 96 : 86), 1, (i * Math.PI) / 30);
      } else {
        beam(-296, 300, 194);
        box(-282, 314, 165, 30, ink);
      }
    },
    draw(t) {
      if (!foot) {
        at(124, 183, () => line(red, 7, 0, 19, 0, -79), 1, Math.PI * (-1 + ease(t, 0.5, 10.6)));
        dot(124, 183, 13, ink);
        star(124, 183, 11);
        glint(124, 93, ease(t, 10.4, 11.9), 50);
        person(-49, teal, -1, { z: 0.72, look: -0.3 + 0.55 * ease(t, 6, 11), style: 2, reach: [-90, 241 + 36 * ease(t, 6, 11)] });
      } else {
        const u = ease(t, 0.8, 3.3),
          recoil = Math.sin(u * 8) * Math.sin(u * Math.PI),
          y = 290 - 106 * u - 19 * recoil;
        for (let j = 0; j < 9; j++) line(gold, 6, -236 + 70 * (j % 2), mix(300, y, j / 9), -236 + 70 * (1 - (j % 2)), mix(300, y, (j + 1) / 9));
        beam(-263, y, 128, 10);
        boot(-209, y, teal, 0.88);
        glint(-201, 147, ease(t, 2.2, 4.2), 88);
        const d = 172 * ease(t, 3.3, 7.6) + 176 * ease(t, 9.2, 12),
          x = 279 - d,
          give = ease(t, 5.3, 8.1);
        const retreat = 265 * ease(t, 8.15, 11.6);
        person(-73 - retreat, blue, 1, { style: 1, walk: -retreat, reach: [-21 + 36 * give - retreat, 246 - 14 * give], look: -0.2 });
        person(x, teal, -1, { walk: d, reach: [x - 59, 227], style: 3 });
        at(
          mix(-1, 42, give) - 176 * ease(t, 9.2, 12),
          238 - 22 * give,
          () => {
            path('M-44 0Q0-43 44 0Q0 43-44 0Z', '#a4482b', ink, 4);
            line(paper, 3, -15, -5, 15, -5);
            for (let j = -1; j <= 1; j++) line(paper, 3, j * 9, -10, j * 9, 0);
          },
          1,
          -0.32,
        );
      }
    },
  };
}
