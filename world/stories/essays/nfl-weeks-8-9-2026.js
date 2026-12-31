export default function twins({ foot, ink, red, teal, gold, paper, at, dot, line, path, beam, person, star, ease, glint }) {
  function dial(x, y, r, a, f) {
    at(
      x,
      y,
      () => {
        dot(0, 0, 80, ink, gold);
        dot(0, 0, 70, paper, ink);
        for (let j = -4; j <= 4; j++) at(0, 0, () => line(ink, 3, 0, -63, 0, -52), 1, j * 0.34);
        at(0, 0, () => path('M-6 10L0-62L7 10Z', f, ink), 1, a);
        dot(0, 0, 9, ink);
        star(0, 0, 9);
        line(gold, 4, -28, 37, 28, 37);
      },
      r / 80,
    );
  }
  return {
    place: 9,
    still: 10,
    draw(t) {
      const set = ease(t, 1, 5),
        decision = ease(t, 5.6, 10.3);
      beam(-188, 197, 376);
      beam(-188, 305, 376);
      for (const d of [-1, 1]) {
        const x = 91 * d,
          active = d === (foot ? 1 : -1),
          lift = active ? (foot ? decision : 1 - decision) : 0;
        dial(x, 117, 80, -1.3 + set * (1.3 + d * 0.057), teal);
        dial(x, 257, 46, foot ? d * 1.03 * set : d * 0.08, red);
        if (active)
          at(
            180 * d,
            318 - 167 * lift,
            () => {
              line(ink, 7, 0, 21, 0, -90);
              dot(0, -90, 6, gold);
              path('M0-69L76-60L58-39L76-17L0-17Z', foot ? teal : red, ink, 3);
              star(32, -43, 18);
            },
            d,
            0,
            1,
          );
        person(237 * d, d > 0 ? teal : red, -d, {
          style: d > 0 ? 1 : 0,
          z: 1.05,
          look: -0.24 + decision * (foot ? -0.34 : 0.54),
          reach: [180 * d, 302 - 142 * lift],
        });
      }
      if (foot) glint(199, 78, ease(t, 9.4, 11.9), 66);
    },
  };
}
