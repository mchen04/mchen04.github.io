export default function orchard({ foot, ink, teal, red, wood, jade, gold, paper, at, line, dot, path, box, beam, seal, person, ease, mix, glint }) {
  function tree(x, y, fruit) {
    at(
      x,
      y,
      () => {
        line(wood, 8, 0, -19, 3, -80, -5, -123);
        line(wood, 5, 0, -67, -24, -88, -33, -107);
        line(wood, 4, 1, -48, 25, -73);
        for (let i = 0; i < (fruit ? 15 : 5); i++) {
          const a = i * 2.4,
            r = fruit ? 47 : 28;
          at(
            Math.cos(a) * r,
            -98 + Math.sin(a) * r * 0.75,
            () => {
              path('M-4 11Q-27-6 4-31Q26-3-4 11', i % 2 ? teal : jade, ink);
              line(gold, 1, -4, 9, 3, -19);
            },
            fruit ? 1.2 : 0.82,
            a,
          );
        }
        if (fruit)
          for (const [u, v] of [
            [-40, -89],
            [19, -66],
            [31, -112],
            [-7, -125],
          ]) {
            dot(u, v, 13, red, ink);
            dot(u - 3, v - 4, 5, gold);
          }
        path('M-25-43H25L17 0H-17Z', red, ink, 3);
        beam(-30, -47, 60, 11);
        seal(0, -19, 11, teal);
      },
      fruit ? 0.93 : 0.83,
    );
  }
  return {
    place: 2,
    still: foot ? 11 : 7.8,
    back() {
      for (const d of [-1, 1]) for (let j = 0; j < 5; j++) tree(d * (430 + j * 63), 321, j % 2);
      beam(-269, 241, 538);
      for (const x of [-244, 238]) box(x, 255, 12, 89, ink);
    },
    draw(t) {
      const deal = ease(t, 2.5, 7.3),
        bid = ease(t, 0.6, 1.7) - ease(t, 3, 4),
        mark = ease(t, 7.2, 10.5);
      const who = foot ? [-1, 1] : [-1];
      for (const d of who)
        at(d * 169, 76, () => {
          box(-75, -37, 150, 70, paper, ink, 6);
          beam(-75, -37, 150);
          for (let j = 0; j < 3; j++) {
            box(j * 43 - 61, -12, 37, 34, null, wood);
            dot(j * 43 - 44, 5, 8, (d < 0 ? j === 0 : j === 2) && mark > 0.5 ? red : gold);
          }
          if (foot && mark) dot(d * 43 - 1, 5, 14 * mark, null, teal);
          if (!foot && mark) path('M-61 28L61 28L40 59L-44 51Z', paper, ink);
        });
      person(-229, teal, 1, { style: 2, look: -0.15 - 0.34 * mark, reach: [-170, 197 - 52 * bid - 31 * mark] });
      person(237, red, -1, { style: 1, reach: [178, 207 - 45 * (foot ? mark : bid)] });
      if (!foot) {
        line(wood, 8, 186, 208 - 48 * bid, 165, 165 - 48 * bid);
        beam(133, 134 - 48 * bid, 65, 35);
        seal(-170, 197 - 52 * bid - 31 * mark, 21);
      }
      if (foot) tree(mix(87, -86, deal), 241 - 31 * Math.sin(Math.PI * deal), true);
      for (const i of [-1, 1]) tree((foot ? mix(-68, 84, deal) : mix(63, -63, deal)) + i * 42, 241, false);
      glint(-93, 164, ease(t, 7, 9), 60);
    },
  };
}
