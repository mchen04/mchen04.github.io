import { atelier } from './atelier.js';
export { atelier };

export default function courtyard(ctx, night, foot) {
  const { ink, plum, red, teal, brass, gold, cream, paper, ease, pose, at, path, line, box, dot, seal, glint, shade, wheel, person, stage } =
    atelier(ctx, night, foot, 1);
  function board() {
    for (const x of [-131, -33]) box(x, 152, 13, 185, ink);
    box(-162, 80, 174, 196, plum, ink, 8, 8);
    box(-154, 88, 158, 180, teal, gold, 3, 2);
    path('M-175 81L-75 55L25 81Z', ink, brass, 4);
    seal(-75, 69);
  }
  const scene = stage(
    (t) => {
      const wind = ease(t, 3.8, 8.9),
        back = ease(t, 0.4, 3.2),
        release = ease(t, 3.4, 5.7);
      const bike = foot ? 138 - back * 72 : pose(t, 0, -518, 2, -446, 5.9, -87, 8.8, 79, 11.8, 128);
      person(
        -211,
        337,
        0.96,
        teal,
        'bun',
        pose(t, 0, 0.13, 3, -0.16, 6, 0.2, 10, -0.08),
        foot
          ? [pose(t, 4, -166, 5.7, -128, 9.6, -128, 10.8, -166), pose(t, 4, 218, 5.7, 108, 6, 108, 8, 250, 9.6, 250, 10.8, 218)]
          : [-136, pose(t, 0, 222, 2.6, 135, 3.9, 135, 6, 226)],
      );
      const facing = foot ? -1 : 1,
        crank = bike / 34;
      at(bike, 301, facing, 0, () => {
        shade(0, 32, 58);
        for (const x of [-58, 58]) wheel(x, 0, 36, facing * crank);
        path('M-58 0L-22-56L0 0L42-52L-22-52M-58 0H0M58 0L36-74H23', null, ink, 8);
        path('M-58 0L-22-56L0 0L42-52L-22-52M-58 0H0M58 0L36-74', null, red, 4);
        dot(0, 0, 17, ink, brass);
        seal(0, 0, 11);
        for (const sign of [-1, 1]) {
          const x = sign * Math.cos(crank) * 17,
            y = sign * Math.sin(crank) * 17;
          line(-16, -56, 22, -42 + y, ink, 13);
          line(22, -42 + y, x, y, ink, 12);
          line(x - 4, y, x + 10, y, brass, 6);
        }
        person(-14, -19, 0.77, red, 'cap', foot ? -0.2 : wind * 0.38, [32, -74, 8], true);
      });
      const lift = foot ? release : ease(t, 0.6, 2.6),
        wrap = foot ? 1 - release : ease(t, 7.7, 9.1);
      const x = foot ? bike - 44 + (-75 - bike + 44) * release : -75 + (bike + 44 + 75) * wind;
      const y = foot ? 262 - 83 * release : 257 - 78 * lift + 83 * wind - 89 * Math.sin(Math.PI * wind);
      if (foot && t > 3.2) {
        const hx = pose(t, 3, 44, 4.2, x + 42, 5.7, -22, 8.7, -22, 10.8, 36);
        const hy = pose(t, 3, 227, 5.7, 108, 7.8, 108, 8.7, 250, 10.8, 230);
        line(bike + 18, 198, hx, hy, ink, 17);
        line(bike + 18, 198, hx, hy, red, 12);
        dot(hx, hy, 7, gold, ink);
      }
      at(
        x,
        y,
        1,
        foot ? -0.22 * wrap : Math.sin(wind * Math.PI * 2) * 0.68 + 0.25 * wrap,
        () => {
          box(-61, -79, 122, 158, paper, ink, 4);
          box(-53, -70, 106, 140, cream, brass, 2, 2);
          for (let i = 0; i < 3; i++) at(0, -13, 1, (i * Math.PI) / 3, () => dot(0, 0, 39, null, teal, 3, 14));
          seal(0, -13, 13);
          for (const dy of [42, 51]) line(-32, dy, 32, dy, plum, 3);
          if (foot)
            for (const [i, [dx, dy]] of [
              [-53, -71],
              [53, -71],
              [53, 71],
              [-53, 71],
            ].entries()) {
              const k = [5.7, 7.8, 8.7, 9.6][i];
              if (t >= k) dot(dx, dy, 6, red, ink);
              glint(dx, dy, ease(t, k, k + 0.55), 13);
            }
        },
        1 - 0.57 * wrap,
      );
      if (!foot)
        for (let i = 0; i < 3; i++)
          at(x - 96, y - 36 + i * 20, 1, 0, () => {
            if (wind > 0 && wind < 1) path('M-89 0Q-30-18 0 0T-19 3', null, cream, 2);
          });
    },
    foot ? 11 : 6.9,
    board,
    [-272, 75, 242, 345],
  );
  // Once the cyclist has crossed the lamp, the long approach is empty.
  // Keep the paper's high arc only until it curls around the handlebars.
  if (!foot)
    scene.bounds = (t) => {
      if (t < 3.8) return [-624, 85, 12, 345];
      if (t < 5.6) return [-428, 1, 52, 345];
      if (t < 8.8) return [-292, 1, 244, 345];
      return [-272, 108, 258, 345];
    };
  return scene;
}
