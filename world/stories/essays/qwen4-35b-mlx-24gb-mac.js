export default function exam({ foot, ink, red, teal, gold, paper, rust, box, beam, person, line, star, seal, at, ease, path, dot }) {
  function grid(x, y, scale, t) {
    at(
      x,
      y,
      () => {
        box(-106, -86, 212, 172, paper, ink, 5);
        for (let i = 0; i < 10; i++) {
          const u = (i % 5) * 39 - 78,
            v = i < 5 ? -30 : 23,
            k = ease(t, 0.25 + i * 0.59, 0.9 + i * 0.59);
          box(u - 15, v - 15, 30, 30, null, rust, 2);
          if (k) line(teal, 6, u - 11, v, u - 11 + 10 * k, v + 11 * k, u - 11 + 31 * k, v - 16 * k);
        }
        if (t > 6.1) seal(0, 61, 16, teal);
      },
      scale,
      0,
      1,
    );
  }
  return {
    place: 10,
    still: foot ? 10.5 : 6.6,
    back() {
      box(-233, 62, 466, 229, '#184249', ink);
      beam(-245, 59, 490);
      beam(-245, 277, 490);
      if (foot) grid(-103, 175, 0.86, 12);
    },
    draw(t) {
      const flip = foot ? 1 : ease(t, 7.1, 10.2),
        attempt = ease(t, 1, 5),
        wrong = ease(t, 6, 9.6);
      person(-233, teal, 1, { z: 1.01, style: 1, look: flip * 0.22, hat: 'lens', reach: [-165, 224 - 5 * attempt] });
      person(234, red, -1, { z: 0.8, style: 3, look: -0.37, reach: [169, 246 - 13 * flip] });
      if (flip < 0.5) grid(0, 175, 1 - 2 * flip, t);
      else
        at(
          foot ? 105 : 0,
          175,
          () => {
            box(-103, -86, 206, 172, paper, ink, 5);
            if (foot) {
              const a = 40 * attempt;
              path(`M-84 18l${a} ${-2 * a}l${a} ${2 * a}Z`, teal, ink, 3);
              if (wrong) dot(50, -18, 38 * wrong, red, ink);
              if (wrong > 0.9) {
                line(rust, 9, -11, 40, 24, 70);
                line(rust, 9, -11, 70, 24, 40);
              }
            } else {
              line(rust, 2, -85, -60, 85, -60);
              for (let i = 0; i < 3; i++) box(-65 + i * 50, -23, 34, 36, null, rust);
            }
          },
          (2 * flip - 1) * (foot ? 0.89 : 1),
          0,
          1,
        );
      if (!foot && t < 6.4) {
        const slot = Math.min(9, Math.max(0, (t - 0.25) / 0.59)),
          i = Math.floor(slot),
          u = ease(slot - i, 0.52, 1);
        const x = (i % 5) * 39 - 68 + (i === 4 ? -156 : 39) * u,
          y = i < 5 ? 138 + (i === 4 ? 53 * u : 0) : 191;
        line(ink, 8, -165, 224 - 5 * attempt, -108, 107, x + 13, y - 23);
        line(gold, 4, -165, 224 - 5 * attempt, -108, 107, x + 13, y - 23);
        dot(-108, 107, 9, gold, ink);
        at(
          x,
          y,
          () => {
            path('M0 0V-72H12V0L6 15Z', gold, ink);
            star(6, -54, 7, red);
          },
          1,
          0.43,
        );
      }
    },
  };
}
