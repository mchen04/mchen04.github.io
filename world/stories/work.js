import { atlas } from './atlas.js';
export { atlas };

export default function work(c, night, foot) {
  const { ink, plum, light, gold, red, teal, sea, paper, at, path, line, rect, oval, glow, star, lamp, harbor, deck, post, walk, person, ease } = atlas(c, night, foot);
  function ferry() {
    path('M-344 230H344L292 318Q272 349 218 349H-218Q-272 349-292 318Z', ink, gold, 4);
    path('M-293 128H293V229H-293Z', '#a75238', ink, 5);
    path('M-112 125V78H112V125Z', '#874331', ink, 6);
    for (let i of [-1, 1]) {
      rect(i * 149 - 19, 45, 38, 84, ink);
      rect(i * 149 - 13, 50, 12, 72, plum);
      rect(i * 149 - 22, 41, 44, 10, red);
      rect(i * 149 - 20, 59, 40, 4, gold);
    }
    for (let [n, y, w] of [[2, 85, 118], [7, 144, 304]]) {
      path(`M${-w} ${y - 6}h${2 * w}l-16-13h${32 - 2 * w}Z`, teal, ink, 4);
      for (let i = -n; i <= n; i++) {
        const x = i * 38;
        path(`M${x - 11} ${y + 31}v-18a11 11 0 0 1 22 0v18Z`, light, ink, 3);
        line(`M${x} ${y + 30}v-27m-10 15h20`, plum);
      }
    }
    rect(-315, 182, 630, 48, ink);
    for (let x = -297; x < 310; x += 33) rect(x - 15, 185, 30, 42, '#d9945a');
    rect(-14, 183, 28, 48, paper);
    star(0, 206, 11, '#9f5835');
    for (let x = -245; x <= 245; x += 49) oval(x, 271, 12, 12, plum, gold, 4);
    line('M-311 307H311M-293 326H293M-341 235H341', gold, 4);
    line('M0 67V9', ink, 4);
    path('M0 11Q20 4 51 16L34 22L49 34Q17 22 0 31Z', red, ink);
  }
  function back() {
    harbor(72, foot ? -132 : -223, 122, 269);
    for (let side of [-1, 1]) at(526 * side, 300, side, 1, 0, () => {
      path('M-62 0L0-271L70 0ZM0-248L-196-186L109-203Z', null, plum, 6);
      line('M-44 0L-26-138L32-78H-37L19-153L0-235L-153-193M-182-186V-91M-86-195L-52-231L-12-198L27-233L63-205', plum, 4);
      rect(-200, -92, 36, 38, plum);
      line('M-197-89L-167-58M-197-58L-167-89', gold, 3);
    });
    if (foot) {
      at(350, 37, 1, 1, 0, ferry);
      deck(272, -1300, 1204);
      rect(85, 272, 565, 14, gold);
      rect(85, 286, 541, 21, ink);
      line('M85 309H627', gold, 4);
    } else {
      ferry();
      for (let x of [-313, -181, 181, 313]) rect(x, 303, 14, 225, ink);
      rect(-335, 303, 670, 15, plum);
      rect(-335, 303, 670, 4, gold);
      line('M-308 319L-174 409M-174 319L-308 409M188 319L319 409M319 319L188 409', ink, 9);
    }
  }
  function paint(t) {
    for (const side of [-1, 1]) at(0, 0, side, 1, 0, () => {
      const coat = side < 0 ? teal : red, color = side < 0 ? sea : '#ea6841';
      const p = walk(202, 71, 303, (t - .6) / 7.6, 5);
      const stop = ease(t, 7.6, 9.2), notice = ease(t, 9.4, 10.7);
      const x = p.x - 49 + 2 * stop, y = 206 + Math.cos(5 * t) * (1 - stop) * 11;
      rect(x - 2, 186, 290 - x, 40, color);
      line(`M${x + 1} 190H287M${x + 4} 220H287`, '#fff2b995', 2);
      for (let u = 280; u > x; u -= 33) rect(u, 186, 2, 40, '#17163144');
      const helper = { ...p, x: p.x + 81, feet: p.feet.map(([a, b]) => [a + 81, b]) };
      person(helper, .76, coat, { dir: -1, cap: 'bun', hand: [p.x + 53, 258], nod: -.23 * notice });
      line(`M${p.x + 38} 274q15-31 30 0`, ink, 4);
      rect(p.x + 36, 272, 34, 27, ink);
      rect(p.x + 39, 274, 28, 16, color);
      person(p, .94, coat, { dir: -1, hand: [x + 25, y + 21], nod: .22 - .44 * notice });
      line(`M${x + 29} ${y + 26}l-29-26`, ink, 8);
      line(`M${x + 29} ${y + 26}l-29-26`, gold, 4);
      path(`M${x - 7} ${y - 13}l19 10l-11 13l-14-12Z`, color, ink, 3);
    });
  }
  function board(t) {
    const lower = ease(t, 1.1, 4.2), release = ease(t, 4.2, 5.5);
    const angle = Math.PI / 2 * (1 - lower);
    const pin = [85 - 178 * Math.cos(angle), 272 - 178 * Math.sin(angle)];
    at(85, 272, 1, 1, angle, () => {
      path('M-182 0H0V23H-182Z', paper, ink, 3);
      line('M-172 6H-14M-157 16H-100M-82 15H-23', '#cb874f');
      star(-91, 11, 11, red);
    });
    const hand = [201 + lower * 26, 156 + lower * 49];
    line(`M${pin.join(' ')}L123 50L${hand.join(' ')}`, ink, 4);
    rect(117, 38, 12, 233, ink);
    oval(123, 50, 17, 17, plum, gold, 4);
    star(123, 50, 13);
    person({ x: 256, y: 272 }, 1.08, '#bf792c', { dir: -1, hand, nod: .3 * release });
    for (let i = 0; i < 2; i++) {
      const p = walk(-146 - i * 90, 173 - i * 80, 272, (t - 4.65 - i * .22) / 6.65, 12);
      person(p, .9, i ? red : teal, { cap: i ? 'bun' : 'beret', hand: [p.x + 29, p.y - 43 - 47 * release * (1 - ease(t, 5.7, 7))] });
    }
  }
  function front() {
    if (foot) {
      rect(110, 256, 514, 7, plum);
      for (let x = 110; x < 629; x += 64) rect(x, 256, 6, 16, ink);
      rect(110, 255, 514, 2, gold);
    }
    for (const x of [-349, 349]) {
      post(x, 495, 323, 34);
      lamp(x, 133, .96);
      line(`M${x} 158Q${x * 1.5} 48 ${x * 2.5} 93`, ink, 3);
    }
  }
  return { back, front, draw: foot ? board : paint, bounds: () => foot ? [-317, 23, 325, 304] : [-339, 154, 339, 310], still: foot ? 9.55 : 10.8 };
}
