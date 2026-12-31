export default function velvet({ foot, ink, dark, teal, red, blue, rust, wood, gold, at, box, dot, line, path, gradient, star, seal, person, beam, ease }) {
  function curtain(x, y, w) {
    at(
      x,
      y,
      () => {
        box(0, -390, 268, 371, gradient(-300, -10, rust, red, rust));
        for (let i = 0; i < 5; i++) {
          const u = i * 54;
          path(`M${u}-382v361q27 40 54 0v-361Z`, i % 2 ? '#90243a' : '#b23436');
          path(`M${u}-382v361q27 40 54 0`, null, gold, 4);
          line('#e86b44', 5, u + 10, -367, u + 10, -34);
          star(u + 27, -37, 9);
        }
      },
      w,
      0,
      1,
    );
  }
  return {
    place: 0,
    still: foot ? 6.7 : 9.1,
    back() {
      box(179, 31, 144, 313, dark);
      beam(157, 42, 166, 28);
      box(158, 57, 14, 287, wood);
    },
    draw(t) {
      const open = foot ? ease(t, 1.8, 3.3) : 0,
        spin = ease(t, 1, 11.8);
      const y = foot ? 256 - 86 * spin : 343 - 134 * spin;
      for (let i = 4; i >= 0; i--) {
        const d = foot ? 690 * ease(t, 2.4 + i * 0.53, 6.7 + i * 0.89) : i === 0 ? 0 : (405 - 76 * i) * ease(t, i * 1.2, 4 + i * 1.5);
        const x = foot ? 47 - 76 * i + d : i === 0 ? 47 : -358 + d;
        if (x < 290)
          person(x, [teal, red, blue, rust, wood, teal][i], 1, { walk: d, style: i, z: [0.98, 0.87, 0.77, 0.96, 0.72][i], look: -0.27 + 0.33 * open });
      }
      box(270, 45, 67, 299, dark);
      curtain(71 + 191 * open, y + 41 * open, 1 - 0.78 * open);
      line(ink, 4, 88, 45, 253, 45, 253, foot ? 141 : 236 + 30 * Math.sin(spin * 17));
      at(
        91,
        46,
        () => {
          dot(0, 0, 36, ink, gold);
          dot(0, 0, 28, rust, gold);
          for (let i = 0; i < 8; i++) at(0, 0, () => line(gold, 4, 0, 9, 0, 26), 1, (i * Math.PI) / 4);
          seal(0, 0, 11, teal);
        },
        1,
        -spin * 10.6,
      );
      const hand = foot ? 235 - 66 * Math.sin(Math.PI * ease(t, 0.4, 3.6)) + 48 * open : 236 + 30 * Math.sin(spin * 17);
      person(252, red, -1, { style: 1, z: 1.21, reach: [foot ? 211 : 241, hand], look: -0.23 + 0.45 * open });
      if (foot) {
        line(gold, 4, 211, hand, 193, hand - 26);
        path(`M193 ${hand - 26}q-15-17-25 0q-6 15 9 14`, null, gold, 6);
      }
    },
  };
}
