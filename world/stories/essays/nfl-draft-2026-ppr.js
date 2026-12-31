export default function turn({ foot, ink, teal, red, rust, jade, wood, gold, paper, at, line, dot, path, box, beam, person, star, seal, table, ease, glint }) {
  function shoe(x, y) {
    at(x, y, () => {
      path('M-44-69L-13-73L-7-41Q5-37 15-29L47-17L51-4H-48Z', red, ink, 4);
      line(paper, 8, -45, -4, 47, -4);
      star(-25, -39, 12);
      for (let i = 0; i < 3; i++) line(gold, 4, -3 + 9 * i, -38 + 6 * i, -9 + 9 * i, -24 + 5 * i);
    });
  }
  return {
    place: 1,
    still: foot ? 10 : 4.75,
    back() {
      table(-143, 245, 293);
    },
    draw(t) {
      const pick = ease(t, 1.5, 4.5),
        lift = Math.sin(Math.PI * pick);
      if (!foot) {
        beam(-296, 135, 548);
        for (let j = 4; j >= 0; j--) {
          const start = 3.4 + j * 0.85,
            arrive = ease(t, start - 1.7, start + 0.65),
            carry = ease(t, start + 0.65, start + 3.3);
          const x = 184 - j * 87,
            d = (435 - x) * arrive - (491 - x) * carry;
          const handX = 435 - d,
            handY = 126 + 70 * ease(t, start + 0.65, start + 1.4);
          person(491 - d, j % 2 ? teal : jade, -1, { walk: d, style: j, z: 1.06, hat: 'band', reach: [handX, handY] });
          if (carry < 1) {
            at(carry ? handX : x, handY - 22, () => {
              if (j % 2) path('M-30 24Q-33-28 0-30Q34-28 35 3H2L11 26Z', teal, ink, 3);
              else dot(0, 0, 30, rust, ink, 23);
              star(-8, -2, 12);
            });
          }
        }
        person(-227, red, 1, { z: 1.08, reach: [-143, 231 - 47 * lift], look: 0.24 - 0.52 * pick });
        for (let j = 0; j < 2; j++) shoe(1 + j * 107 - 127 * pick, 243 - 49 * lift);
      } else {
        const d = 199 * ease(t, 0.6, 4),
          open = ease(t, 4.1, 6.3),
          wear = ease(t, 6.4, 9.4);
        person(378 - d, teal, -1, { walk: d, style: 1, reach: [313 - d, 222] });
        const x = 255 - d;
        box(x - 74, 165, 148, 80, wood, ink);
        line(gold, 8, x, 168, x, 244);
        seal(x, 206, 16);
        at(x + 72, 166, () => beam(-150, -12, 161), 1, 1.47 * open);
        const hand = [x - 155 * wear, 193 - 53 * wear];
        person(-163, red, 1, { reach: [-105 + 15 * wear, 221 - 55 * wear], look: -0.45 * wear });
        if (open)
          at(
            ...hand,
            () => {
              path(
                'M-30 44L-29 7L-44-8Q-51-21-40-22L-24-12L-22-52Q-16-61-10-52L-8-25V-64Q0-71 5-61V-24L11-49Q20-56 23-45L21-18L30-36Q43-40 41-25L32 9L23 44Z',
                teal,
                ink,
                4,
              );
              line(gold, 7, -26, 36, 22, 36);
              star(0, 9, 16);
            },
            open,
            wear * 0.25,
          );
        glint(...hand, ease(t, 8.9, 11.5), 76);
      }
    },
  };
}
