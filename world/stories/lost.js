import { atlas } from './atlas.js';
export { atlas };

export default function signpost(c, night, foot) {
  const { ink, plum, light, gold, teal, red, paper, at, path, line, rect, oval, glow, star, lamp, harbor, deck, post, walk, person, ease, mix } = atlas(c, night, foot);
  function back() {
    harbor(806, foot ? 74 : 175, 120);
    deck(329);
    for (const side of [-1, 1]) at(484 * side, 329, side, 1, 0, () => {
      path('M-157 0V-222L-31-310L123-227V0Z', plum, ink, 6);
      line('M-166-221L-31-318L139-224M-135-216H115', ink, 12);
      for (let x = -107; x < 103; x += 68) {
        rect(x, -192, 42, 63, light);
        line(`M${x} -158h42m-21-34v63`, ink, 5);
      }
      path('M-214-125H89L155-69H-166Z', red, ink, 4);
      for (let i = 0; i < 5; i++) path(`M${i * 60 - 207}-125l45 56h27l-43-56Z`, paper);
      post(-158, 0, 86, 23);
    });
    if (foot) {
      post(-99, 329, 237, 26);
      lamp(-99, 53, .9);
      oval(-99, 143, 22, 22, ink, gold, 4);
    } else {
      rect(-319, 102, 247, 227, '#ac674e');
      for (let i = 0; i < 8; i++) {
        rect(-319, 111 + 26 * i, 247, 3, '#733b44');
        for (let x = -307 + 34 * (i % 2); x < -77; x += 72) rect(x, 111 + 26 * i, 4, 26, '#733b44');
      }
      rect(-329, 85, 267, 24, ink);
      rect(-329, 87, 267, 6, gold);
      path('M-287 113H-90V206H-287Z', paper, ink, 5);
      line('M-264 135H-169C-115 135-119 184-162 184H-204', ink, 16);
      path('M-194 160L-231 184L-194 204Z', red, ink, 3);
      star(-261, 182, 14, teal);
    }
  }
  function turn(t) {
    const out = t < 5.5;
    const p = out ? walk(-56, 199, 329, (t - .85) / 4.22, 9) : walk(213, -49, 329, (t - 5.72) / 4.3, 9);
    const dir = out ? 1 : -1, notice = ease(t, 9.4, 10.9);
    const x = p.x + dir * (29 + 15 * notice), y = p.y - 75 - 32 * notice;
    person(p, 1.3, teal, { dir, nod: .1 - .42 * notice, hand: [x, y] });
    at(x, y, dir, 1, .19 - notice * .78, () => {
      line('M-10 13L21-31', ink, 9);
      line('M-10 13L21-31', gold, 4);
      path('M9-32L23-53L43-39L28-18Z', paper, ink, 4);
      path('M17-42L23-53L43-39L37-29Z', red);
    });
    if (notice) {
      glow(-214, 181, 56 * notice);
      line('M-238 162L-247 153M-241 177H-255M-234 193L-244 201', red, 4 * notice);
    }
  }
  function dog(p, dir, wag) {
    at(p.x, p.y, dir, 1, 0, () => {
      line(`M-31-32Q-60 ${-26 - wag} -49 ${-57 - wag}`, ink, 12);
      line(`M-31-32Q-60 ${-26 - wag} -49 ${-57 - wag}`, gold, 7);
      for (const u of [-26, 17]) for (const [x, y] of p.feet) {
        const dx = (x - p.x) * dir + u, dy = y - p.y;
        line(`M${u}-26L${dx} ${dy - 5}h5`, ink, 10);
        line(`M${u}-26L${dx} ${dy - 5}h5`, gold, 5);
      }
      oval(-4, -34, 37, 18, '#d27c3e', ink, 4);
      path('M-11-49Q9-40 21-64L36-45Q34-15 9-17Z', light, ink, 3);
      path('M10-56L11-90L27-78L45-88L46-62L61-59Q60-37 28-45Z', gold, ink, 4);
      oval(57, -59, 7, 5, ink);
      oval(37, -66, 3, 4, ink);
      line('M11-48L31-39', red, 7);
      star(25, -34, 8);
    });
  }
  function homeward(t) {
    const fetch = t < 5.85, raise = ease(t, 3.2, 5.85), point = ease(t, 5.85, 7.1);
    const pup = fetch ? walk(300, 131, 329, t / 3.1, 13) : walk(117, 266, 329, (t - 7.35) / 4.45, 13);
    const p = walk(0, 140, 329, (t - 8.05) / 3.92, 7);
    const x = mix(pup.x - 108, -99, raise), y = mix(pup.y - 43, 143, raise);
    const letGo = ease(t, 7.1, 7.95);
    person(p, 1.3, teal, { dir: t < 3.95 || t > 7.85 ? 1 : -1,
      bend: ease(t, 2, 3.2) - ease(t, 3.2, 4.6), nod: .32 - .5 * raise + .26 * point,
      hand: [mix(mix(13, x + 49, ease(t, 2, 3.2)), p.x + 23, letGo), mix(mix(250, y + 19, ease(t, 2, 3.2)), p.y - 62, letGo)] });
    dog(pup, fetch ? -1 : 1, Math.sin(t * 8) * 7);
    at(x, y, 1, 1, -.08 - .48 * raise + .56 * point, () => {
      path('M-61-21H29V-36L72 0L29 36V21H-61Z', red, ink, 5);
      line('M-55-15H30M-56 15H32', gold, 2);
      path('M-16-1L0-15L16-1H11V12H-11V-1Z', light);
      star(-37, 0, 11);
    });
  }
  function front() {
    const x = foot ? -288 : 82;
    post(x, 395, 294, 39);
    lamp(x, 46, 1.23);
    line(`M${x} 82Q${x + 185} -26 1340 -24`, ink, 4);
    if (!foot) {
      path('M43 133H148L180 154L148 176H43Z', teal, ink, 5);
      line('M91 154H155M143 143L156 154L143 165', light, 5);
    }
  }
  return { back, front, draw: foot ? homeward : turn, bounds: () => foot ? [-191, 79, 407, 346] : [-275, 111, 318, 337], still: foot ? 9.95 : 11.7 };
}
