import { atlas } from './atlas.js';
export { atlas };

export default function launch(c, night, foot) {
  const { ink, plum, light, gold, teal, red, sea, paper, at, grad, path, line, rect, oval, star, lamp, harbor, deck, post, walk, person, ease, mix } = atlas(c, night, foot);
  const crew = [[teal, 'brim'], [red, 'bun'], ['#df903a', 'beret'], ['#765384', 'brim']];
  function lunch(x, y, z) {
    at(x, y, z, z, 0, () => {
      line('M-25 5Q-1-65 25 5', ink, 5);
      oval(-12, -3, 11, 11, red, ink);
      path('M-2-3Q-1-20 16-30Q34-34 30-20L17 2Z', gold, ink, 3);
      line('M12-24L19-19M5-16L11-12', paper, 4);
      path('M-33 0H33L24 37H-24Z', '#ae5b36', ink, 4);
      line('M-26 20H26M-24 28H24M-12 13L-9 34M0 12V34M12 13L9 34', gold, 2);
      path('M-34-4H34V6L15 8L-1 22L-19 6H-34Z', paper, ink, 2);
      line('M-20 3H16M-4-3V15M4-3V15', red, 3);
    });
  }
  function back() {
    harbor(415, foot ? 218 : -15, 103, foot ? 220 : 277);
    for (let side of [-1, 1]) at(side * 435, 297, side, 1, 0, () => {
      path('M-55 2L-18-193L0-241V3ZM12-199Q66-123 67-4H12Z', '#f4ba80', plum, 3);
      line('M5 9V-268M5-235L-87 10M5-228L100 2', ink, 3);
      path('M-125 0L113-10L82 25H-83Z', ink, gold, 3);
      path('M6-266L68-252L6-241Z', red, ink);
      line('M-103 7L84 1', sea, 6);
    });
    if (foot) {
      deck(352, -1300, 1103);
      deck(352, 197, 1103);
    } else {
      deck(313);
      line('M-200 313L-156 263M-156 313L-200 263M-48 313L-6 263M-6 313L-48 263', ink, 12);
      line('M-351 36Q-32 95 379 26', ink, 3);
      for (let i = -6; i < 7; i++) {
        const x = 50 * i, y = 63 - .00027 * x * x;
        path(`M${x - 13} ${y}l18 28l10-28Z`, [teal, gold, red][(i + 6) % 3], ink);
      }
    }
  }
  function build(t) {
    const place = ease(t, .5, 2.6), hit = Math.sin(3 * Math.PI * ease(t, 2.7, 5.4)) ** 2;
    const lift = 1 - ease(t, 5.5, 6.8);
    const x = -138 + 18 * place, y = 148 + 52 * place;
    person({ x: -202, y: 313 }, 1.35, teal, { cap: 'brim', nod: .23 * place - .33 * (1 - lift),
      hand: [-179 + 33 * lift, 202 - 36 * lift - 29 * hit], far: [x - 14, y] });
    at(-179 + 33 * lift, 202 - 36 * lift - 29 * hit, 1, 1, 1.98 - 1.08 * hit + 1.8 * (1 - lift), () => {
      line('M0 12V-43', ink, 9);
      line('M0 12V-43', gold, 4);
      path('M-16-54H18V-34H-16Z', plum, ink, 4);
    });
    path(`M${x - 24} ${y}h65v42h-65Z`, '#9d5435', ink, 3);
    rect(x - 28, y - 5, 73, 11, gold);
    path('M-256 183Q-179 243 49 181L5 278H-183Q-227 263-256 183Z', grad(192, 276, red, '#853034', ink), ink, 6);
    line('M-252 188Q-176 247 45 187M-230 228Q-147 269 30 219', gold, 6);
    star(-40, 241, 19);
    for (let i = 0; i < 3; i++) {
      const [coat, cap] = crew[i + 1];
      const p = walk(425 + 85 * i, 94 + i * 85, 313, (t - 4.35 - i * .68) / 5.4, 12);
      const wave = ease(t, 9.5, 10.65) - ease(t, 11, 12);
      person(p, i === 1 ? .9 : 1.03, coat, { dir: -1, cap, hand: [p.x - 39, p.y - 69 - (i === 1 ? 54 * wave : 0)] });
      if (i !== 1) lunch(p.x - 39, p.y - 47, .81);
    }
  }
  function push(t) {
    const sail = ease(t, 7.45, 12), tie = ease(t, 3.6, 6.6);
    at(-42 * sail, -54 * sail, 1 - .17 * sail, 1 - .17 * sail, -.025 * Math.sin(Math.PI * sail), () => {
      for (const side of [-1, 1]) at(side * 123, 350, side, 1, 0, () => {
        for (let j = 0; j < 5; j++) line(`M${-65 + j * 5} ${j * 9}q70 ${10 + j} ${137 + sail * 65} -2`, j % 2 ? '#ffd083' : '#5f415f', 3);
        path('M-35-175H35L49-65L0 8L-49-65Z', ink, gold, 4);
        path('M0-105L46-63L0 5Z', side > 0 ? teal : red, gold, 2);
        path('M0-105L-46-63L0 5Z', '#a95c43', ink, 2);
        star(17, -58, 14);
      });
      for (let row = 0; row <= 1; row++) {
        const lash = ease(t, row * 1.55 + .4, row * 1.55 + 2.4), y = 175 + row * 102;
        const by = y - 23 * (1 - lash);
        path(`M-167 ${by}h334v19h-334Z`, '#b9693f', ink, 4);
        rect(-165, by + 1, 330, 5, light);
        for (const side of [-1, 1]) {
          const i = row * 2 + (side > 0 ? 1 : 0), [coat, cap] = crew[i];
          const hand = [side * (118 + 11 * Math.sin(tie * Math.PI * 4)), by + 9 - 17 * ease(t, 6.6, 7.25)];
          const seat = ease(t, 6.6, 7.25);
          person({ x: side * (79 - 12 * seat), y: by + 37 }, .9, coat, { dir: side, cap, sit: true, nod: .35 * (1 - seat), hand });
          for (let j = 0; j < 4; j++) {
            const k = ease(tie * 4, j, j + 1), x = side * (113 + j * 7);
            if (k) line(`M${x} ${by - 2}l${side * 3} ${k * 25}`, light, 5);
          }
          if (row && seat) {
            const angle = (.6 - sail * .33) * side;
            at(...hand, 1, 1, -angle * seat, () => {
              line('M0-26V82', ink, 10);
              line('M0-26V82', gold, 5);
              path('M0 61Q-14 70-10 114H10Q14 70 0 61Z', sea, ink, 3);
            });
          }
        }
      }
      lunch(0, 250, .72);
    });
  }
  function front() {
    for (let side of [-1, 1]) {
      const x = (foot ? 247 : 363) * side;
      post(x, 502, foot ? 227 : 451, foot ? 47 : 60);
      line(`M${x} ${foot ? 302 : 244}q${side * 99} 95 ${side * 262} -28`, ink, 9);
      if (!foot) lamp(x, 18, .9);
    }
  }
  return { back, front, draw: foot ? push : build, bounds: () => foot ? [-282, 4, 244, 416] : [-305, 68, 705, 325], still: foot ? 8.7 : 10.5 };
}
