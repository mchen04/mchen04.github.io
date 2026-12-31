export default function board({ foot, ink, red, teal, blue, gold, paper, rust, dot, box, beam, person, line, star, at, ease, glint, path }) {
  function tile(x, y, i) {
    at(x, y, () => {
      box(-42, -48, 84, 96, paper, ink, 5);
      box(-36, -42, 72, 84, i % 2 ? teal : rust, ink, 4);
      dot(0, -14, 17, gold, ink);
      path('M-29 30Q-27-5 0 2Q28-5 29 30Z', blue, ink);
      star(0, 17, i === 5 ? 17 : 8);
      if (i % 3 === 0) path('M-20-18L-15-36L12-35L23-17Z', red, ink);
      if (i === 5) line(gold, 4, -22, -35, 0, -21, 22, -35);
    });
  }
  return {
    place: 16,
    still: foot ? 10.2 : 6.3,
    back() {
      box(-169, 56, 340, 239, ink);
      beam(-176, 51, 353);
      beam(-174, 290, 347);
      for (let i = 0; i < 6; i++) if (i !== 1 && i !== 5) tile(((i % 3) - 1) * 102, i < 3 ? 121 : 229, i);
    },
    draw(t) {
      const pick = ease(t, 4.2, 7.6),
        fold = foot ? ease(t, 1.2, 4.7) : 0,
        reach = foot ? ease(t, 5, 8.3) : 0,
        take = foot ? ease(t, 8.1, 11) : 0;
      if (!foot) {
        tile(0, 121 - pick * 184, 1);
        const angle = ease(t, 0.5, 3.6);
        if (angle)
          for (let j = 0; j < 60 * angle; j++) {
            const a = (j * Math.PI) / 30;
            line(gold, 5, 55 * Math.cos(a), 121 + 56 * Math.sin(a), 55 * Math.cos(a + 0.11), 121 + 56 * Math.sin(a + 0.11));
          }
        const y = -35 + 102 * ease(t, 2.6, 4.3) - 178 * pick;
        line(ink, 38, 65, -43, 13, y);
        line(teal, 32, 65, -43, 13, y);
        dot(9, y + 12, 18, gold, ink);
      }
      const x = foot ? 224 : -223;
      person(x, red, foot ? -1 : 1, {
        look: 0.23 - 0.7 * (foot ? fold : pick),
        style: 2,
        reach: [foot ? 159 - 40 * reach + 43 * take : -148, 218 - 35 * fold + 42 * take],
      });
      if (fold < 1)
        at(
          foot ? 167 : -157,
          232,
          () => {
            box(-40, -62, 80, 124, paper, rust);
            for (let i = 0; i < 6; i++) line(ink, 3, -28, i * 17 - 46, 22, i * 17 - 46);
            if (!foot) dot(0, -28, 34 * ease(t, 0.6, 2.9) + 0.01, null, red, 10);
          },
          1,
          0,
          1 - fold,
        );
      tile(102 + 61 * take, 229 + 21 * take, 5);
      if (foot) glint(135, 229, ease(t, 8.5, 11.9), 78);
    },
  };
}
