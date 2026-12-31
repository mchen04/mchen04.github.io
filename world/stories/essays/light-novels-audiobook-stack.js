export default function pass({ foot, night, ink, teal, red, rust, gold, paper, wood, blue, at, line, dot, path, box, beam, person, star, seal, ease, glint }) {
  function hills(turn) {
    for (let layer = 0; layer < 3; layer++)
      for (let i = -4; i < 5; i++) {
        const x = i * 142 + 68 * (layer % 2) - 86 * turn,
          y = 80 + layer * 54 + 28 * Math.sin(i * 7 + layer);
        path(`M${x - 176} 320L${x} ${y}L${x + 181} 320Z`, [night ? '#736282' : '#c78373', night ? '#483d66' : '#946078', night ? blue : teal][layer]);
        path(`M${x - 37} ${y + 50}L${x} ${y}l39 51 -38 -18 -10 12Z`, layer === 0 ? paper : '#fff1b34a');
      }
    path('M99 204C341 229-53 252 208 287Q285 304 269 344H85Q199 290 117 276C3 253 303 235 99 204Z', gold, ink);
    path('M99 204C302 231-26 250 181 282Q232 298 170 343', null, paper, 6);
  }
  return {
    place: 13,
    still: foot ? 8.6 : 7.9,
    back() {
      hills(0);
      for (let x = -286; x < 0; x += 51) {
        line(ink, 5, x, 343, x, 228);
        path(`M${x} 173l-37 123 37-22 33 22Z`, ink);
      }
    },
    draw(t) {
      const turn = ease(t, 2.7, 9.4),
        mark = ease(t, 1.3, 4.6),
        feed = ease(t, 3, 8.5);
      if (!foot) {
        // The sliding window shade reveals the road beyond the carriage.
        box(40, 6, 285, 315 * (1 - turn), rust);
        beam(36, 321 - 315 * turn, 301);
        for (let i = 0; i < 4; i++) line(gold, 2, 58 + 66 * i, 0, 58 + 66 * i, 319 - 315 * turn);
        box(-314, 255, 112, 89, wood, ink, 14);
        box(-293, 144, 54, 190, rust, ink, 16);
        person(-159, teal, 1, { z: 1.25, style: 2, look: 0.36 - 0.6 * turn, reach: [-82, 221 - 24 * mark] });
        at(
          -62,
          226,
          () => {
            path('M-71-33L0-13L62-43V-9L0 20L-71-6Z', rust, ink, 4);
            path('M-68-46Q-15-39 0-18Q32-52 60-56V-22L0 8L-68-15Z', paper, gold);
            line(wood, 2, -56, -35, -15, -19);
            line(wood, 2, 13, -18, 49, -40);
            path(`M-5 ${-80 + 68 * mark}l18-4v56l-9-10 -9 10Z`, red, ink);
          },
          1,
          -turn * 0.24,
        );
        beam(-297, 311, 358, 33);
      } else {
        person(-225, red, 1, { style: 1, reach: [-173 + 57 * mark, 195 + 56 * feed], look: 0.25 });
        box(-163, 242, 206, 102, rust, ink, 8);
        beam(-175, 234, 229);
        seal(-70, 297, 23);
        for (const x of [-105, -6])
          at(
            x,
            231,
            () => {
              dot(0, 0, 42, ink, gold);
              dot(0, 0, 32, teal, gold);
              for (let j = 0; j < 5; j++) dot(Math.sin(j * 1.257) * 20, Math.cos(j * 1.257) * 20, 8, ink);
            },
            1,
            12 * ease(t, 4, 12),
          );
        at(
          -105,
          193,
          () => {
            box(-19, -84 * (1 - feed), 38, 84 * (1 - feed), paper, wood);
            star(0, -55 * (1 - feed), 11 * (1 - feed), red);
          },
          1,
          -0.52 * (1 - mark),
        );
        line(ink, 8, 41, 264, 69, 264, 69, 218);
        dot(69, 218, 11, gold, ink);
        glint(69, 218, ease(t, 6.8, 10.6), 70);
        for (let j = 0; j < 4; j++) star(90 + j * 34, 218 + Math.sin(j * 1.9) * 9, 10 * ease(t, 7 + j * 0.8, 8 + j * 0.8));
      }
    },
  };
}
