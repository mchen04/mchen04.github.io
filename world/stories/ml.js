import { atlas } from './atlas.js';
export { atlas };

export default function observatory(c, night, foot) {
  const { ink, plum, light, gold, teal, red, at, grad, path, line, rect, oval, glow, star, lamp, harbor, deck, post, person, ease, mix } = atlas(c, night, foot);
  const blue = '#52deff';
  function back() {
    harbor(998, foot ? -205 : 44, 81, 317);
    for (const side of [-1, 1]) at(side * 380, 350, side, 1, 0, () => {
      for (let i = 0; i < 3; i++) {
        line(`M${-416 - i * 20} 0a${416 + i * 20} ${366 + i * 20} 0 0 1 832 0`, ink, 11);
        line(`M${-411 - i * 20} 0a${411 + i * 20} ${361 + i * 20} 0 0 1 822 0`, gold, 1.8);
      }
      path('M-130-350H120V0H-130L-76-68V-286Z', plum, ink, 8);
      post(0, 0, 360, 92);
      line('M-48-237Q-50-291-119-252Q-109-223-94-252M-119-252V-200', ink, 6);
      lamp(-119, -189, .87);
    });
    deck(348);
    rect(-290, 235, 552, 14, ink);
    for (let x = -275; x <= 250; x += 27) rect(x, 245, 8, 101, plum);
    line('M-291 236H263M-290 253H262', gold, 3);
    for (let x of [-458, 458]) {
      line(`M${x} 0V64`, ink, 5);
      lamp(x, 77, 1.38);
    }
  }
  function telescope(tilt) {
    path('M126 312L181 200L225 312M176 219L177 312', null, ink, 14);
    line('M123 312L178 200L222 312M173 219L174 312', gold, 4);
    at(180, 192, -1, 1, .46 + tilt * .1, () => {
      const brass = grad(-32, 32, '#894634', gold, light, '#c37836', '#622f37');
      path('M-104-12H-48V-20H6V-26H84V26H6V20H-48V12H-104Z', brass, ink, 5);
      for (let [x, h] of [[-101, 17], [-46, 22], [5, 30], [60, 30]])
        path(`M${x} ${-h}h10v${2 * h}h-10Z`, brass, ink, 3);
      oval(84, 0, 14, 34, teal, ink, 6);
      oval(86, 0, 10, 29, '#2f4567', gold, 3);
      line('M88-22Q82-18 84-5', blue, 4);
      star(30, 0, 18, plum);
    });
    oval(180, 202, 18, 18, '#b96b31', ink, 4);
    oval(180, 202, 7, 7, light);
  }
  function chart(x, y, z, fold) {
    at(x, y, z, z, 0, () => {
      const field = grad(-126, 0, '#27315b', '#375a74');
      path('M-63 0V-126H36L113-48V0Z', field, ink, 8);
      line('M-57-7V-120H35L106-48V-7Z', gold, 2);
      oval(-6, -66, 39, 39, null, '#92c5ce', 1.6);
      line('M-53-66H32M-6-114V-18M-43-31L-21-55L-33-84L5-96L29-33L81-23', light, 1.5);
      for (let [u, v] of [[-43, -31], [-21, -55], [-33, -84], [5, -96], [29, -33], [81, -23]]) star(u, v, 8);
      // Project the corner across its diagonal crease. A zero-area fold
      // separates the printed sky from the copper backing.
      const u = 113 - 77 * fold, v = -126 + 78 * fold;
      path(`M36-126L${u} ${v}L113-48Z`, fold < .5 ? field : '#d68c4b', ink, 5);
      line('M36-126L113-48', light, 2);
      if (fold < .5) {
        const k = 1 - fold * 2;
        glow(u - 22, v + 22, 43 * k, '#24dbffcc');
        star(u - 22, v + 22, 22 * k, blue);
        star(u - 22, v + 22, 11 * k, '#fff');
      } else star(59, -72, 16 * (fold * 2 - 1), light);
    });
  }
  function draw(t) {
    const lean = ease(t, 1, 2.7) - ease(t, 9, 11.2);
    const fold = foot ? 1 - ease(t, 2.1, 5.25) : ease(t, 3.25, 6.7);
    const fit = foot ? 0 : ease(t, 7, 10.2);
    const z = 1.03 - .39 * fit, x = -75 + 87 * fit, y = 311 - 102 * fit;
    const reach = foot ? ease(t, 5.8, 7.3) : 0, draw = foot ? ease(t, 7.4, 10.8) : 0;
    const stroke = [[60, 66], [67, 88], [86, 94], [67, 101], [60, 122], [53, 101], [34, 94], [53, 88], [60, 66]];
    const i = Math.min(7, Math.floor(draw * 8));
    const [a, b] = stroke[i].map((q, k) => mix(q, stroke[i + 1][k], draw * 8 - i));
    const tx = mix(x + (106 - 75 * fold) * z, a, reach), ty = mix(y + (-119 + 76 * fold) * z, b, reach);
    const h = [tx - reach * 112, ty + reach * 82];
    person({ x: -164 + 22 * lean, y: 348, feet: [[-182, 348], [-151, 348]] }, foot ? 1.77 : 2.02, foot ? red : teal,
      { cap: foot ? 'bun' : 'brim', nod: .13 + .16 * lean - .37 * reach, far: [x - 57 * z, y - 34], hand: false });
    telescope(fit + draw);
    chart(x, y, z, fold);
    if (reach) {
      line(`M${stroke.slice(0, i + 1).map(p => p.join(' ')).join('L')}L${a} ${b}`, blue, 5);
      if (draw === 1) {
        glow(60, 94, 70, '#21cfff95');
        star(60, 94, 24, light);
        star(108, 148, 18 * ease(t, 10.85, 11.5), blue);
      }
    }
    // The gloved hand stays above the paper as it creases, then takes a pencil.
    const retreat = ease(t, 10.8, 11.75);
    const hx = mix(-133, h[0], ease(t, 0, 2)) - retreat * 60, hy = mix(215, h[1], ease(t, 0, 2)) + retreat * 56;
    const sleeve = `M${-178 + 22 * lean} ${foot ? 204 : 181}Q${(hx - 188) / 2} ${hy + 55} ${hx} ${hy}`;
    line(sleeve, ink, 33); line(sleeve, foot ? red : teal, 24);
    if (reach) {
      line(`M${hx - 12} ${hy + 12}l${124 * reach} ${-94 * reach}`, ink, 10);
      line(`M${hx - 12} ${hy + 12}l${124 * reach} ${-94 * reach}`, gold, 5);
    }
    oval(hx, hy, 13, 12, '#edaf77', ink, 4);
  }
  function front() {
    deck(312, -155, 459);
    post(-144, 413, 106, 24);
    for (let x of [-316, 316]) post(x, 510, 430, 46);
  }
  return { back, front, draw, bounds: () => [-326, 21, 318, 358], still: foot ? 11.9 : 8.4 };
}
