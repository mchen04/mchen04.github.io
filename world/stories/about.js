import { atlas } from './atlas.js';
export { atlas };

export default function hall(c, night, foot) {
  const { ink, plum, light, gold, teal, red, paper, at, grad, path, line, rect, oval, glow, star, lamp, harbor, deck, post, walk, person, ease, mix } = atlas(c, night, foot);
  function doorway(open) {
    at(-196, 320, 1, 1, 0, () => {
      path('M-76 0V-177A76 76 0 0 1 76-177V0Z', '#382540', ink, 7);
      path('M-60-172A60 60 0 0 1 60-172ZM-60 0V-162H60V0Z', grad(-160, 0, '#ef9254', paper), gold, 4);
      line('M-59-171H59M0-171V-231M0-171L-37-213M0-171L37-213', plum, 4);
      if (open) glow(0, -39, 137 * open);
      at(-60, 0, 1 - .91 * open, 1, 0, () => {
        path('M0 0V-162H120V0Z', '#86453a', ink, 4);
        path('M10-94V-150H110V-94ZM10-10V-69H110V-10Z', '#693348', gold);
        oval(98, -80, 12, 12, gold, ink, 3);
        rect(96, -85, 4, 11, ink);
        oval(60, -120, 13, 13, null, gold, 5);
        star(60, -135, 11);
      });
    });
  }
  function back() {
    harbor(261, 149, 122);
    for (let i = -4; i <= 4; i++) at(i * 308 + 135, 320, 1, 1, 0, () => {
      path('M-155-460H155V0H119V-142A119 119 0 0 0-119-142V0H-155Z', night ? '#2a2037' : '#723c42', ink, 5);
      line('M-127 0V-142A127 127 0 0 1 127-142V0M-114-142H114M0-142V-258M-91-209L0-142L91-209', plum, 4);
      for (let x of [-79, 0, 79]) rect(x - 3, -140, 6, 140, ink);
      rect(-136, -73, 272, 73, plum);
      line('M-133-74H133M-133-62H133', gold, 3);
      post(150, 0, 460, 59);
      line('M-94-360V-212', ink, 4);
      lamp(-94, -210);
      star(0, -293, 18, gold);
    });
    deck(320);
    if (foot) {
      doorway(1);
      for (let i = 0; i < 7; i++) {
        const x = i * 83 - 78;
        person({ x, y: 230 }, .89, [red, teal, '#be7b42'][i % 3], { cap: i % 2 ? 'bun' : 'brim', sit: true, dir: -1 });
      }
      rect(-111, 208, 645, 77, ink);
      rect(-111, 210, 645, 5, gold);
      for (let x of [111, 290]) post(x, 320, 47, 28);
      rect(67, 265, 365, 19, '#a9583b');
      rect(67, 265, 365, 4, gold);
      person({ x: 289, y: 320 }, 1.13, '#935473', { dir: -1, cap: 'brim', sit: true });
    } else {
      path('M222 320V199H308V320Z', '#884b40', ink, 5);
      rect(206, 189, 120, 16, ink);
      line('M209 194H322M238 224V291H292V224Z', gold, 3);
      star(265, 256, 23, light);
      path('M214 170Q245 165 259 181Q281 162 306 170V189H214Z', paper, ink, 3);
    }
  }
  function unlock(t) {
    const turn = ease(t, .6, 1.85), open = ease(t, 1.9, 3.5) - ease(t, 7, 8.65);
    doorway(open);
    const place = ease(t, 6.4, 8.4), knock = ease(t, 8.8, 10.35);
    const p = walk(-111, 24, 320, (t - 3.1) / 3.4, 5);
    const reach = 1 - ease(t, 1.9, 2.9), release = ease(t, 8.35, 9.25);
    const x = p.x + 58, y = p.y - 22 + 22 * place;
    const hand = [mix(p.x + 36, -132, reach), mix(251, 240, reach)];
    person(p, 1.14, teal, { dir: t < 3 || t > 9.35 ? -1 : 1, nod: .21 * place - .37 * knock,
      hand, far: [x - 19 - 55 * release, y - 77 + 24 * release] });
    if (reach) at(...hand, reach, reach, 0, () => {
      line('M-26 0H6', gold, 7);
      oval(7, 0, 11, 10 - turn * 5, ink, gold, 3);
      star(7, 0, 9);
    });
    at(x, y, 1, 1, 0, () => {
      path('M-31 0L-36-108H-22L-17-50H31V-41H-20L-21 0ZM14-41H26V0H17Z', '#a45135', ink, 4);
      path('M-35-100L-7-110L-5-68L-30-65Z', red, ink, 4);
      line('M-32-52H32M-26-19H18', gold, 4);
      star(-21, -87, 12);
    });
    if (knock > 0 && knock < 1) {
      const n = knock * 3 % 1;
      oval(-187, 200, 15 + 25 * n, 15 + 25 * n, null, light, 5 * (1 - n));
      line(`M-175 186l${22 * n} ${-24 * n}M-169 200h${29 * n}M-176 211l${20 * n} ${15 * n}`, gold, 4);
    }
  }
  function welcome(t) {
    const p = walk(-201, 33, 320, (t - .2) / 4.35, 10);
    const slide = ease(t, 4.9, 6.8), offer = ease(t, 6.4, 7.9) - ease(t, 8.3, 9.6);
    const sit = ease(t, 8.1, 10.7), nod = Math.sin(Math.PI * ease(t, 10.6, 12));
    const x = 125 + 73 * slide;
    person({ x, y: 320 }, 1.18, teal, { dir: -1, sit: true, nod: -.16 * slide + .25 * nod,
      hand: [x - 28 - 48 * offer, 263 - 17 * offer] });
    const arrival = walk(40, 116, 320, (t - 7.9) / 1.5, 2);
    person(t < 7.9 ? p : arrival, 1.14, red, { cap: 'bun', sit: sit > .52, bend: .87 * Math.sin(Math.PI * sit), nod: .17 * nod,
      hand: [t < 7.9 ? p.x + 22 : arrival.x + 22, 262 - 44 * offer] });
  }
  function front() {
    for (const x of foot ? [-128, 361] : [-306, 373]) post(x, 425, 505, foot ? 37 : 65);
    if (foot) {
      for (const x of [-268, -174, -80, 14, 321]) person({ x, y: 455 }, 1.32, x < -100 ? teal : plum, { cap: x < -200 ? 'brim' : 'bun', sit: true });
      rect(-1300, 402, 2600, 135, ink);
      rect(-1300, 398, 2600, 4, gold);
    }
  }
  return { back, front, draw: foot ? welcome : unlock, bounds: () => foot ? [-299, 126, 281, 330] : [-337, 30, 158, 422], still: foot ? 7.72 : 9.6 };
}
