export default function chalk({ foot, ink, teal, red, gold, paper, box, line, beam, person, star, ease, glint }) {
  return {
    place: 4,
    still: foot ? 12 : 8.2,
    back() {
      for (const x of [-136, 233]) box(x - 9, 120, 18, 224, ink);
      beam(-179, 277, 454, 20);
    },
    draw(t) {
      const raise = foot ? ease(t, 2, 6.2) : 0,
        top = 152 - raise * 99;
      box(-164, top, 420, 277 - top, '#103940', ink);
      beam(-177, top - 11, 446);
      for (let i = 0; i < 4; i++) {
        const x = -123 + i * 98;
        line('#eed69893', 2, x - 32, top + 18, x - 32, 270);
        if (i < 2) {
          const a = foot ? 1 : ease(t, 0.6 + 2.6 * i, 1.4 + 2.6 * i),
            b = foot ? 1 : ease(t, 1.4 + 2.6 * i, 2.5 + 2.6 * i);
          if (a) line(paper, 10, x - 9, 209, x - 9 + 20 * a, 209 + 24 * a, x - 9 + 20 * a + 40 * b, 209 + 24 * a - 54 * b);
        } else if (i === 2) {
          const wet = foot ? 1 : ease(t, 6.3, 10.5);
          if (foot || t > 5) {
            line(red, 9, x - 11, 190, x + 44, 239);
            line(red, 9, x - 11, 239, x + 44, 190);
          }
          if (!foot)
            for (let j = 0; j < 18; j++) {
              const v = (t * 0.8 + j * 0.37) % 1,
                u = x - 25 + j * 5;
              if (t > 5.5) line('#a3d9dfae', 4, u, 16 + 239 * v, u - 5, 32 + 239 * v);
              box(u - 2, 170, 5, wet * (68 + 21 * Math.sin(j)), '#266671e6');
            }
        } else if (foot) {
          const h = 155 * ease(t, 5.2, 9.8);
          box(x - 4, 262 - h, 39, h, gold);
          star(x + 16, 262 - h, 23);
          glint(x + 16, 104, ease(t, 9.3, 11.5), 43);
        }
      }
      const d = foot ? 287 * (ease(t, 1, 7) - ease(t, 9.3, 11.9)) : 105 * (ease(t, 2.5, 4.4) - ease(t, 5, 7.4));
      person(-201 + d, teal, 1, {
        z: 1.06,
        walk: d,
        look: -0.42 * raise,
        style: 1,
        reach: [-133 + d, foot ? 188 - 49 * raise : 217 - 30 * Math.sin(t * 2.6)],
      });
    },
  };
}
