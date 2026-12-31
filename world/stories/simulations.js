import { atelier } from './atelier.js';
export { atelier };

export default function river(ctx, night, foot) {
  const { ink, plum, red, teal, blue, brass, gold, cream, ease, pose, at, path, line, box, dot, seal, wheel, bench, person, stage } = atelier(
    ctx,
    night,
    foot,
    4,
    'canal',
  );
  function town() {
    bench(-154, 292, 434);
    for (let i = 0; i < 6; i++) {
      const x = -139 + i * 68,
        y = 194 - ((i * 37) % 65);
      box(x, y, 53, 256 - y, i % 2 ? brass : cream, ink);
      path(`M${x - 7} ${y}l34-37 34 37Z`, i % 2 ? plum : red, ink, 3);
      for (let j = 9; j < 50; j += 16) box(x + j, y + 8, 7, 20, teal, ink, 2, 2);
    }
    box(4, 102, 36, 161, plum, ink);
    box(-10, 92, 64, 14, brass, ink);
    seal(22, 130, 13);
  }
  return stage(
    (t) => {
      const turn = foot ? pose(t, 0, 6.28, 4, 0, 7, 0, 11, 2.3) : pose(t, 0, 0, 4, 6.28);
      const gate = foot ? pose(t, 0, 1, 3.6, 0, 8.8, 0, 10, 1) : ease(t, 4.9, 6.1);
      const water = foot ? pose(t, 0, 1, 3.2, 0, 9.7, 0, 11.7, 1) : ease(t, 5.7, 9);
      const x = foot ? pose(t, 0, 132, 4, -88, 8.8, 163, 12, 209) : pose(t, 0, -88, 5.9, -28, 8.9, 132, 12, 143);
      wheel(-127, 210, 48, turn);
      person(-222, 337, 1.18, teal, 'hat', 0.1, [-127 + 29 * Math.cos(turn), 210 + 29 * Math.sin(turn)]);
      person(23, 92, 0.36, red, 'hat', -0.12, [48, 56 + 29 * gate]);
      line(45, 93, 48, 56 + 29 * gate, ink, 4);
      dot(48, 56 + 29 * gate, 6, gold, ink);
      for (const a of [-32, 66]) box(a, 173, 14, 112, plum, ink);
      box(-24, 184 - 70 * gate, 94, 84, teal, ink);
      for (let i = 0; i < 4; i++) box(-24, 195 - 70 * gate + i * 19, 94, 4, gold);
      const y = 258 - water * 40;
      box(-151, y, 428, 292 - y, teal, ink);
      line(-148, y + 3, 274, y + 3, blue, 4);
      for (let i = 0; i < 12; i++) {
        const a = -145 + ((i * 75 + water * 79) % 384);
        line(a, y + 11 + (i % 3) * 7, a + 17, y + 11 + (i % 3) * 7, cream, 2);
      }
      at(x, y, 1, water * (foot ? 1 - ease(t, 0, 4) : 1) * 0.62, () => {
        path('M-39-10H39L23 8H-24Z', red, ink, 4);
        path('M-4-15H-33L-4-66ZM2-15H30L2-53Z', cream, ink, 3);
        seal(-1, -3, 7);
      });
      box(-157, 281, 440, 11, brass, ink);
    },
    foot ? 11.8 : 8.9,
    town,
  );
}
