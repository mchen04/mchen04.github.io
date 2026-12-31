import { atlas } from './atlas.js';
export { atlas };

export default function home(c, night, foot) {
  const { ink, plum, light, gold, teal, red, paper, at, path, line, rect, oval, glow, star, lamp, harbor, deck, post, walk, person, mix, ease } = atlas(c, night, foot);
  function bridge(progress) {
    c.save();
    c.beginPath();
    c.rect(-45, 275, 250 * progress, 150);
    c.clip();
    const span = 'M-45 300H205M-45 383C-4 286 164 286 205 383';
    line(span, ink, 8);
    line(span, light, 4);
    for (let x = -37; x < 205; x += 19) {
      const y = 310 + .004 * (x - 80) ** 2;
      line(`M${x} 302V${y}`, ink, 4);
      line(`M${x} 302V${y}`, gold, 2);
    }
    c.restore();
  }
  function back() {
    if (foot) {
      harbor(41, 117, 129);
      for (const side of [-1, 1]) at(460 * side, 245, side, 1, 0, () => {
        path('M-59 58V-132H59V58ZM-72-132L-26-181L0-253L26-181L72-132Z', ink, gold);
        oval(0, -71, 43, 43, gold, plum, 7);
        line('M-20-89L0-71L20-76M-67-126H67M-67-16H67', plum, 5);
        line('M59-101Q205 20 900-84M59-110Q205 11 900-93', plum, 4);
      });
      deck(300, -1300, 1255);
      deck(300, 205, 1095);
      bridge(1);
    } else {
      for (let i = 0; i <= 5; i++) {
        const x = i ? -309 + 42 * i : -350, y = 400 - i * 20;
        const w = i === 0 ? 83 : i === 5 ? 54 : 42;
        rect(x, y, w, 420 - y, ink);
        rect(x, y + 8, w, 9, plum);
        rect(x, y, w, 4, gold);
        line(`M${x + 3} ${y + 19}V420`, '#765455');
      }
      deck(300, 205, 145);
      post(275, 300, 66, 26);
      lamp(275, 194, .86);
    }
  }
  function mapmaker(t) {
    const p = walk(-288, -78, 400, (t - .3) / 4, 5, 20);
    const open = ease(t, 4.4, 5.5), stop = ease(t, 5.7, 6.3), raise = ease(t, 6.7, 7.65);
    const reach = ease(t, 7.8, 10.4), settle = ease(t, 10.6, 11.8);
    const x = p.x + 31, y = p.y - 64 - open * 24 + stop * 16;
    const tip = [x + 13 + 17 * open - 32 * raise, y - 14 - 35 * raise + 42 * reach + 9 * settle];
    person(p, 1.11, teal, { nod: .32 * open - .43 * raise, far: [x + 4, y], hand: tip });
    at(x, y, .45 + .55 * open, 1, -.18 + stop * .3, () => {
      path('M0-17L27-24L50-16L76-24V24L50 31L27 23L0 29Z', paper, ink, 3);
      line('M27-23V23M50-15V30', '#c08954');
      line('M8 13L25 3L41 11L55-4L76-4', red, 3);
      star(14, -6, 10, teal);
    });
    at(...tip, 1, 1, .35 + reach * .86, () => {
      path('M-5 15V-37L0-50L5-37V15Z', gold, ink, 3);
      rect(-5, 5, 10, 6, red);
      oval(0, 0, 7, 7, '#efab70', ink);
    });
    if (raise) {
      const u = mix(tip[0] + 17, mix(-45, 205, reach), ease(t, 7.1, 7.85)), v = mix(tip[1] - 46, 300, ease(t, 7.1, 7.85));
      if (reach) bridge(reach);
      if (settle < 1) {
        glow(u, v, 64);
        star(u, v, (1 - settle) * 21);
        for (let i = 1; i <= 6; i++) star(u - i * 7, v - 14 * Math.sin(t * 4 + i), 6 * (1 - settle), gold);
      }
    }
  }
  function commuter(t) {
    const test = ease(t, .55, 1.8) - ease(t, 2.2, 3.1);
    const p = walk(-70, 216, 300, (t - 3.3) / 5, 10);
    p.feet[0][0] += 49 * test;
    p.feet[0][1] -= 13 * Math.sin(Math.PI * test);
    const bend = ease(t, 8.3, 9.7) - ease(t, 10.4, 11.65);
    const put = ease(t, 8.6, 9.85), release = ease(t, 10, 11.3);
    const x = mix(p.x - 34, 171, put), y = mix(p.y - 66, 290, put);
    person(p, 1.22, red, { cap: 'brim', bend, nod: .2 * test + .15 * bend, dir: t < 8.5 ? 1 : -1,
      hand: [x + 13 + 8 * release, y - 6 - 51 * release] });
    path(`M${x - 32} ${y - 12}h64v22h-64Z`, '#ab7460', ink, 3);
    rect(x - 30, y - 10, 60, 5, light);
    star(x, y, 10, gold);
    glow(x, y, 49 * put, '#ffc75869');
  }
  return { back, front() {
    if (foot) for (const x of [-354, 354]) {
      post(x, 417, 310, 59);
      lamp(x, 53, 1.2);
    }
  }, draw: foot ? commuter : mapmaker, bounds: () => foot ? [-178, 74, 318, 343] : [-372, 82, 292, 407], still: foot ? 10 : 10.55 };
}
