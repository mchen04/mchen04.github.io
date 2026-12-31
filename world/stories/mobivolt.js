import { atelier } from './atelier.js';
export { atelier };

export default function testStand(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, glint, wheel, bench, person, stage } =
    atelier(ctx, night, foot, 3);
  return stage(
    (t) => {
      const roll = foot ? ease(t, 8.7, 12) : 0,
        x = 218 - 48 * roll,
        y = 119.5 + 24 * roll;
      box(221, 196, 15, 141, ink);
      box(225, 196, 3, 135, brass);
      line(228, 247, 281, 199, ink, 9);
      path('M115 189L312 90V202H115Z', plum, ink, 4);
      line(115, 189, 312, 90, gold, 4);
      at(x, y, 1, -0.465, () => {
        for (const a of [-37, 37]) wheel(a, 6, 10, -roll * 5);
        box(-59, -9, 118, 10, brass, ink);
        box(-32, -54, 64, 44, teal, ink, 5);
        box(-19, -62, 14, 8, ink);
        box(9, -62, 14, 8, ink);
        path('M5-51L-15-28H-3L-8-13L15-37H3Z', cream);
      });
      const drive = foot ? pose(t, 0, 0, 1.2, 0.1, 9, 27, 12, 32) : 0;
      const put = foot ? 1 : ease(t, 0.9, 5),
        motor = -85 + 86 * put,
        h = 199 + 22 * put - 48 * Math.sin(Math.PI * put);
      if (!foot) person(-188, 337, 1.15, teal, 'goggles', pose(t, 0, 0.12, 4, 0.3, 7, -0.36, 10, -0.21), [motor - 49, h]);
      else {
        line(-196, 331, -154, 195, ink, 12);
        line(-122, 270, -84, 143, ink, 8);
        person(-160, 241, 0.86, red, 'cap', 0.27, [-84, 143], true);
        wheel(-122, 270, 64, drive, 14);
        line(-122, 270, -122, 331, ink, 12);
        for (const d of [-1, 1]) {
          const a = -122 + d * 30 * Math.cos(drive),
            b = 270 + d * 30 * Math.sin(drive);
          line(-154, 195, -90, b - 46, plum, 16);
          line(-90, b - 46, a, b, ink, 14);
          line(a - 5, b, a + 10, b, brass, 6);
        }
        path('M-121 205L14 182M-120 334L22 261', null, ink, 4);
      }
      bench(-58, 262, 142);
      box(motor - 50, h - 31, 100, 68, teal, ink, 8);
      for (let i = -4; i < 4; i++) line(motor + i * 10, h - 24, motor + i * 10, h + 27, blue, 4);
      dot(motor + 16, h, 40, brass, ink, 5);
      wheel(motor + 16, h, 36, drive * 1.6);
      seal(motor + 16, h, 12);
      box(154, 275, 30, 62, ink);
      box(138, 328, 63, 9, brass);
      path('M68 242C110 305 174 306 161 235', null, night ? gold : red, 6);
      dot(169, 243, 48, cream, ink, 6);
      dot(169, 243, 41, null, brass, 3);
      for (let j = 0; j <= 8; j++) at(169, 243, 1, j * 0.36 - 1.44, () => line(0, -35, 0, -29, ink));
      at(169, 243, 1, foot ? pose(t, 0, -1.3, 2, -1.3, 5, 0.93, 6, 0.7, 8, 1, 12, 0.5) : -1.3, () => line(0, 4, 0, -30, red, 6));
      seal(169, 243, 8);
      glint(199, 217, ease(t, 4.5, 5.9) * (foot ? 1 : 0));
      if (!foot) glint(x, y - 34, ease(t, 7, 10), 29);
    },
    foot ? 7 : 8.4,
  );
}
