export default function starters({ foot, ink, red, rust, blue, teal, gold, paper, at, dot, line, path, box, beam, person, star, ease, glint }) {
  function jersey(x, y, f, a) {
    at(
      x,
      y,
      () => {
        path('M0 2C0-13 15-13 6-22Q0-28-5-20M0 0L-27 17H27Z', null, ink, 4);
        path('M-12 0Q0 20 12 0L27 6L41 34L26 42L21 32L23 88H-23L-21 32L-26 42L-41 34L-27 6Z', f, ink, 3);
        line(gold, 4, -21, 77, 21, 77);
        line(paper, 3, -32, 22, -22, 27);
        line(paper, 3, 32, 22, 22, 27);
        star(0, 40, 16);
      },
      1,
      a,
    );
  }
  return {
    place: 6,
    still: foot ? 7.45 : 6.2,
    back() {
      if (foot) {
        box(-341, 294, 682, 50, '#984a40');
        for (const y of [308, 325, 343]) line(paper, 3, -322, y, 322, y);
        line(red, 7, 137, 304, 167, 344);
        line(ink, 6, 137, 308, 137, 93);
        path('M140 94h79l-29 21 29 18h-79Z', red, ink);
      } else {
        for (const x of [-152, 251]) {
          box(x - 6, 88, 12, 256, ink);
          dot(x, 84, 9, gold, ink);
          beam(x - 20, 330, 40);
        }
        beam(-174, 81, 448, 10);
      }
    },
    draw(t) {
      if (!foot) {
        for (let i = 0; i < 5; i++) {
          const u = ease(t, 0.7 + 1.6 * i, 2.6 + 1.6 * i),
            x = i * 79 - 108,
            y = 106 + Math.sin(u * Math.PI) * 55;
          jersey(x, y, u < 0.5 ? blue : [red, teal, rust, teal, red][i], Math.sin(u * Math.PI * 2) * 0.32);
          const fall = ease(t, 3.2 + i * 1.5, 4.6 + i * 1.5);
          dot(x, 275 + 57 * fall, 11, blue, ink);
          star(x, 275 + 57 * fall, 7);
          if (i < 4) line(gold, 3, x + 12, 275 + 57 * fall, x + 67, 275 + 57 * ease(t, 4.7 + i * 1.5, 6.1 + i * 1.5));
        }
        const d = 320 * ease(t, 1, 9.5);
        person(-180 + d, red, 1, { z: 1.07, walk: d, look: -0.46 + 0.65 * ease(t, 9, 11), reach: [-126 + d, 150 + 91 * ease(t, 8.6, 10.2)] });
      } else {
        for (let j = 0; j < 3; j++) {
          const d = (636 - j * 51) * ease(t, j * 1.45, 7.2 + j * 1.42);
          person(-366 + d, [blue, teal, red][j], 1, { walk: d, style: j, z: 0.72 + j * 0.14, y: 308 + j * 18, hat: 'band', look: -0.1 });
        }
        const ring = ease(t, 9.45, 11.32);
        at(
          -18,
          90,
          () => {
            path('M-10-23H72V-5L21-2C26 36-34 34-26-3Z', gold, ink, 4);
            dot(-4, 1, 14, ink);
            box(19, -23, 13, 10, ink);
            if (ring) for (let i = -1; i < 2; i++) line(paper, 4, -39, 0, -39 - 39 * ring, i * 28 * ring);
          },
          1,
          ring * 0.24,
        );
        glint(-20, 90, ring, 73);
      }
    },
  };
}
