// The same engravings are used for the moving layers and for the script-free prints.
export function atelier(ctx, night, foot, district, room = 'terrace') {
  const { sin, cos, PI, min, max } = Math,
    tau = 2 * PI;
  const ink = '#201b35',
    plum = '#49334b',
    rust = '#ad5140',
    red = '#ed6244',
    teal = '#197777',
    blue = '#66c7bd',
    brass = '#c47a39',
    gold = '#ffd17c',
    cream = '#fff1be',
    paper = '#ffdf9c';
  const mix = (a, b, u) => a + (b - a) * u;
  function ease(t, a, b) {
    const k = min(1, max(0, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }
  function pose(t, ...keys) {
    for (let i = 2; i < keys.length; i += 2) if (t <= keys[i]) return mix(keys[i - 1], keys[i + 1], ease(t, keys[i - 2], keys[i]));
    return keys.at(-1);
  }
  function at(x, y, scale, angle, draw, sy = Math.abs(scale)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, sy);
    draw();
    ctx.restore();
  }
  function fade(alpha, draw) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= min(1, alpha);
    draw();
    ctx.restore();
  }
  function gradient(y, end, ...colors) {
    const g = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  function paint(shape, fill, stroke, w) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke(shape);
    }
  }
  function path(d, fill, stroke, w = 2) {
    paint(new Path2D(d), fill, stroke, w);
  }
  function line(x, y, u, v, c = ink, w = 3) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  function box(x, y, w, h, fill, stroke, r = 0, weight = 3) {
    if (!stroke && !r) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      return;
    }
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, fill, stroke, weight);
  }
  function dot(x, y, r, fill, stroke, w = 2, ry = r) {
    const p = new Path2D();
    p.ellipse(x, y, r, ry, 0, 0, tau);
    paint(p, fill, stroke, w);
  }
  function star(x, y, r, c = cream) {
    at(x, y, r / 12, 0, () => path('M0-14L3-3L12 0L3 3L0 14L-3 3L-12 0L-3-3Z', c));
  }
  function seal(x, y, r = 12, c = rust) {
    dot(x, y, r, c, brass, 2);
    star(x, y, r * 0.86);
    dot(x, y, r / 6, c);
  }
  function glow(x, y, r) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#fff8b8ce');
    g.addColorStop(0.32, '#ffae5166');
    g.addColorStop(1, '#ff8d3600');
    dot(x, y, r, g);
  }
  function glint(x, y, u, r = 20) {
    if (u <= 0 || u >= 1) return;
    const size = r * sin(PI * u);
    glow(x, y, size * 2);
    star(x, y, size);
  }
  function shade(x, y, r) {
    dot(x, y, r, '#150f29a8', null, 0, min(5, r * 0.085));
  }
  function wheel(x, y, r, angle, spokes = 10) {
    dot(x, y, r - 3, null, ink, 6);
    dot(x, y, r - 6, null, gold, 1.6);
    for (let i = 0; i < spokes; i++) {
      const a = angle + (i * tau) / spokes;
      line(x, y, x + (r - 7) * cos(a), y + (r - 7) * sin(a), plum, 2);
    }
    dot(x, y, 6, brass, ink, 3);
    dot(x, y, 2, cream);
  }
  function bench(x, y, width, bottom = 337) {
    for (const i of [x + 8, x + width - 24]) {
      box(i, y, 16, bottom - y, ink);
      box(i + 3, y, 3, bottom - y - 6, brass);
      box(i - 5, bottom - 8, 26, 8, plum);
      box(i - 5, bottom - 8, 26, 2, brass);
    }
    box(x, y, width, 19, ink);
    box(x + 3, y + 2, width - 6, 5, brass);
    box(x, y, width, 2, cream);
    for (let i = x + 12; i < x + width; i += 24) dot(i, y + 12, 1.7, gold);
  }
  function arm(x, y, hx, hy, coat, bend = 16, size = 1) {
    const a = (x + hx) / 2,
      b = (y + hy) / 2 + bend;
    for (const [color, w] of [
      [ink, 21 * size],
      [coat, 15 * size],
    ]) {
      line(x, y, a, b, color, w);
      line(a, b, hx, hy, color, w);
    }
    line(mix(a, hx, 0.68), mix(b, hy, 0.68), mix(a, hx, 0.75), mix(b, hy, 0.75), gold, 15 * size);
    dot(hx, hy, 8 * size, '#ffb374', ink, 2.5);
  }
  function head(hat, coat, tilt) {
    at(0, -136, 1, tilt, () => {
      dot(-4, -24, 26, ink);
      dot(-19, -10, 13, ink);
      path('M-5-36Q18-44 20-23L26-14L20-12Q18 3 5 1L4 7H-9V-10Q-22-22-7-21Z', '#f7aa71', ink, 3);
      path('M-18-30Q-7-45 18-32Q6-21-3-24L-5-12Z', ink);
      dot(13, -21, 2.6, ink);
      dot(8, -12, 3, '#e17a5a');
      line(16, -6, 19, -7, ink, 1.6);
      if (hat === 'bun') {
        dot(-24, -44, 14, ink);
        line(-35, -31, -12, -44, gold);
      } else if (hat === 'cap') {
        path('M-31-29Q-29-61-4-57Q15-56 21-38L34-34Q9-26-31-29Z', coat, ink, 4);
        path('M-25-34Q-6-39 18-38', null, gold, 3);
        dot(-7, -57, 4, brass);
      } else if (hat === 'goggles') {
        path('M-28-27Q-33-55-5-53Q22-52 24-30Z', brass, ink, 4);
        line(-26, -23, 16, -22, plum, 7);
        dot(15, -22, 9, blue, ink, 4);
        dot(18, -25, 3, cream);
      } else {
        path('M-26-37L-24-61Q-4-69 17-60L20-36Z', coat, ink, 4);
        box(-26, -45, 46, 7, gold);
        dot(-2, -36, 39, ink, null, 0, 5);
        star(11, -47, 7);
      }
    });
  }
  // Signed scale turns a figure without moving its soles. Hands use stage coordinates
  // so that a sheet, tool or lever can share its grip with the sleeve.
  function person(x, y, z, coat = teal, hat = 'cap', tilt = 0, hand, seated = false) {
    const size = Math.abs(z);
    if (!seated) shade(x, y, size * 42);
    at(x, y, z, 0, () => {
      if (!seated)
        for (const dx of [-16, 11]) {
          box(dx - 7, -63, 14, 58, ink);
          box(dx - 8, -10, 26, 10, ink, null, 4);
          box(dx - 5, -31, 2, 16, '#614756');
          box(dx - 6, -15, 13, 2, brass);
        }
      path('M-26-52L-19-120Q-12-142 9-132Q25-123 22-83L29-54Q5-42-26-52Z', coat, ink, 4);
      path('M-24-55L-13-115L0-81L16-55Z', '#201b3559');
      path('M9-126L15-54M-20-58Q2-52 23-59', null, gold, 1.8);
      for (let i = 0; i < 3; i++) dot(6, -107 + i * 13, 2.5, gold);
      head(hat, coat, tilt);
      path('M-20-134L14-138L16-127L-6-122L-35-94L-30-110L-47-111L-19-125Z', coat === red ? teal : red, ink, 2);
      seal(-7, -129, 6, ink);
      if (!hand) arm(-9, -109, -13, -65, coat, 4);
    });
    if (hand) arm(x - 9 * z, y - 109 * size, hand[0], hand[1], coat, hand[2], size);
  }
  function bird(x, y, z, flap, color = teal, tilt = 0) {
    at(x, y, z, tilt, () => {
      path('M-9-5L-47-17L-33 1L-43 6L-6 7Z', ink, gold);
      path('M-25-6Q-9-21 4-16Q25-39 32-10Q30 12 7 18Q-14 17-25-6Z', color, ink, 3);
      path('M-14 4Q12 4 23-7Q27 8 9 15Q-3 18-14 4Z', paper);
      path('M29-15L45-9L29-6Z', gold, ink);
      dot(21, -15, 5, ink, cream);
      dot(22, -16, 1.5, cream);
      at(0, -3, 1, flap, () => {
        path('M0 0Q-19-18-45-10L-35-4L-43 0L-29 3L-34 7Q-13 18 0 0Z', color, ink, 3);
        path('M-34-5L-15 1M-25 5L-16 6', null, gold);
      });
      seal(-1, -2, 6, ink);
    });
  }
  function note(x, y, z, c = ink) {
    at(x, y, z, -0.16, () => path('M6 0V-34Q9-26 23-23L23-13L11-20V0C9 14-16 14-11 2Q-7-6 6 0Z', c, cream, 2));
  }
  function flag(x, y, color, angle, z = 1) {
    at(x, y, z, angle, () => {
      line(0, 4, 0, -80, ink, 6);
      line(0, 0, 0, -78, gold, 2);
      dot(0, -81, 4, gold, ink);
      path('M2-76C20-87 34-59 60-71L49-55L57-38C35-31 23-53 2-41Z', color, ink, 3);
      star(23, -58, 11);
    });
  }
  function city() {
    let seed = district * 743 + (foot ? 221 : 0);
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const hill = district > 8,
      sun = (district % 2 ? 1 : -1) * (foot ? -1 : 1) * (173 + (district % 4) * 27);
    const sky = night
      ? foot
        ? ['#15122c', '#393464', '#aa657b', '#fd996a']
        : ['#101933', '#294568', '#77668e', '#ffac83']
      : foot
        ? ['#60486e', '#c87777', '#ffc184', '#ffe8ae']
        : [hill ? '#598aa1' : '#4a999f', '#acd2c5', '#fff0c4', '#f3ac78'];
    box(-1600, -150, 3200, 720, gradient(-18, 296, ...sky));
    glow(sun, 104, 304);
    dot(sun, 104, 53, gradient(47, 160, '#fffde1', gold));
    for (const r of [63, 70, 95, 97, 143]) dot(sun, 104, r, null, '#ffe8a973', 1.2);
    for (let i = 0; i < 80; i++) {
      const a = (tau * i) / 80,
        d = i % 5 ? 68 : 75;
      line(sun + 63 * cos(a), 104 + 63 * sin(a), sun + d * cos(a), 104 + d * sin(a), cream, 1.4);
    }
    if (night || foot)
      for (let i = 0; i < 380; i++) {
        const x = rand() * 2200 - 1100,
          y = rand() * 308 - 110;
        if (i % 19) dot(x, y, rand() * 1.3, '#ffe7b9b3');
        else star(x, y, 3 + rand() * 4);
      }
    for (let i = 0; i < 23; i++)
      at(rand() * 2200 - 1100, rand() * 180 + 12, 0.5 + rand(), 0, () => {
        path('M-139 1Q-95-8-69-6Q-48-28-27-20Q-3-67 27-28Q46-30 61-12Q96-10 136-2L75 1L32-1L-39 4Z', night ? '#e7a89f28' : '#fff7d650');
        box(-72, 7, 105, 1.4, '#fff6c858');
      });
    for (let i = 0; i < 3; i++) {
      let ridge = 'M-1400 340';
      for (let x = -1400; x <= 1400; x += 37) ridge += `L${x} ${197 + i * 31 + sin(x / 96 + district + i) * 21 - rand() * (hill ? 65 : 23)}`;
      path(
        ridge + 'V340Z',
        (night ? ['#74628a', '#554e76', '#393953'] : foot ? ['#d58875', '#ab6372', '#794d69'] : ['#ebbb8d', '#d89775', '#bc7663'])[i],
      );
    }
    function tower(x, y, z, c, roof) {
      at(x, y, z, 0, () => {
        box(-33, 0, 66, 250, c);
        box(6, 0, 27, 250, '#25133135');
        if (roof) {
          path('M-37-2Q-37-37-9-52L0-77L9-52Q37-37 37-2Z', c, brass, 2);
          path('M-20-3Q-21-34-4-51M0-3V-90M20-3Q21-34 4-51', null, gold, 1.5);
          dot(0, -86, 3, gold);
        } else path('M-41 0L-24-26H21L40 0Z', c);
        box(-39, -4, 78, 9, c);
        box(-39, -4, 78, 2, gold);
        for (let j = 0; j < 4; j++) for (let k = -2; k <= 2; k++) box(k * 11 - 3, 9 + j * 24, 6, 15, rand() > 0.55 ? gold : '#180e2d56', null, 3);
      });
    }
    for (let x = -1300; x < 1300; x += 38 + rand() * 22)
      tower(x, 233 + rand() * 49, 0.6 + rand() * 0.45, night ? '#40395d' : foot ? '#925667' : '#b47362', rand() > 0.74);
    for (const sign of [-1, 1])
      at(0, 0, sign, 0, () => {
        const c = night ? '#2a2547' : foot ? '#5b3c58' : '#734654';
        for (let x = 345; x < 1300; x += 80) tower(x, 130 + rand() * 125, 1.32, c, rand() > 0.46);
        const x = 457 + (district % 3) * 38;
        tower(x, 127, 1.6, plum, true);
        if (hill && sign > 0)
          at(x, 84, 1, 0.46, () => {
            box(-101, -9, 141, 18, brass, ink);
            box(-116, -15, 24, 30, teal, ink);
            for (let i = -90; i < 40; i += 30) box(i, -10, 4, 20, gold);
          });
        else {
          dot(x, 168, 31, ink, brass, 4);
          dot(x, 168, 25, cream);
          for (let i = 0; i < 12; i++) dot(x + cos((i * PI) / 6) * 21, 168 + sin((i * PI) / 6) * 21, 1.7, ink);
          line(x, 168, x + 9, 157);
          line(x, 168, x - 12, 159);
        }
        path('M294-20Q475 183 748-6', null, ink, 2);
        for (let i = 1; i < 16; i++) {
          const u = i / 16,
            a = 294 + u * (362 + 92 * u),
            b = -20 + u * (406 - 392 * u);
          if (foot || night) {
            glow(a, b + 4, 21);
            dot(a, b + 4, 4, cream);
          } else path(`M${a - 9} ${b - 1}l18 2-8 26Z`, i % 2 ? red : teal, gold, 1);
        }
      });
    box(-1400, 269, 2800, 72, gradient(269, 341, night ? '#56496e' : '#6c8184', night ? '#332844' : '#cd9071'));
    for (let i = 0; i < 610; i++) box(rand() * 2130 - 1065, 271 + rand() * 62, rand() * 36, rand() * 2, '#ffdf9773');
    if (room !== 'canal') {
      for (let i = -1250; i < 1250; i += 25) box(i, 277, 4, 48, plum);
      for (const y of [274, 313]) {
        box(-1300, y, 2600, 7, ink);
        box(-1300, y, 2600, 2, gold);
      }
    }
    box(-1500, 320, 3000, 245, gradient(320, 404, brass, plum, ink));
    for (let x = -1400; x < 1400; x += 52) line(x, 320, x * 1.17, 355, '#49203d70', 2);
    box(-1500, 337, 3000, 3, '#ffe0a5');
    if (room === 'canal') {
      box(-119, 311, 238, 26, night ? '#393a57' : '#777684');
      for (let i = 0; i < 38; i++) box(rand() * 208 - 114, 311 + rand() * 24, 16, 1.6, '#ffd891a1');
    }
  }
  function foreground() {
    box(-1500, 348, 3000, 190, ink);
    box(-1500, 349, 3000, 5, brass);
    for (let x = -1240; x < 1280; x += 80) {
      path(`M${x} 355l40 31 40-31m-80 33 40-31 40 31`, null, '#714149', 3);
      star(x + 40, 372, 7, brass);
    }
    box(-1400, 391, 2800, 2, '#7a4752');
    for (const side of [-1, 1])
      at(0, 0, side, 0, () => {
        const x = room === 'hall' ? 326 : 395 + 26 * (district % 3);
        if (room === 'hall') {
          path(`M132-4Q${x} 18 ${x} 235H${x + 32}V-128H132Z`, ink, brass, 4);
          box(x + 12, -120, 1100, 472, '#180f26da');
          for (let i = x + 66; i < 1180; i += 126)
            for (let y = 20; y < 324; y += 60) {
              box(i, y + 41, 126, 5, brass);
              for (let n = 0; n < 9; n++) {
                const h = 19 + ((i * n + y) % 21);
                box(i + n * 14, y + 41 - h, 11, h, [plum, rust, '#29434e'][n % 3]);
                box(i + n * 14, y + 32, 11, 2, gold);
              }
            }
          box(x - 5, -120, 43, 473, ink);
          box(x + 5, -120, 4, 463, brass);
        }
        for (const a of [x, x + 340, x + 675]) {
          const y = 169 + (district % 3) * 20;
          box(a - 5, y, 10, 351 - y, ink);
          box(a - 3, y, 2, 346 - y, brass);
          box(a - 14, 312, 28, 43, ink);
          path(`M${a - 14} ${y}l-9-53h46l-9 53Z`, gradient(y - 53, y, cream, gold, brass), ink, 6);
          path(`M${a - 28} ${y - 55}l28-27 28 27Z`, ink, brass, 2);
          star(a, y - 83, 9, gold);
          line(a, y - 50, a, y, ink, 3);
          glow(a, y - 25, 60);
          for (const dy of [0, 9, 104]) box(a - 16, y + dy, 32, 4, brass);
        }
      });
  }
  function stage(draw, still, set, bounds = [-320, 5, 320, 347]) {
    return {
      back() {
        city();
        set?.();
      },
      front: foreground,
      draw,
      still,
      bounds: () => bounds,
    };
  }
  return {
    ink,
    plum,
    rust,
    red,
    teal,
    blue,
    brass,
    gold,
    cream,
    paper,
    mix,
    ease,
    pose,
    at,
    fade,
    gradient,
    path,
    line,
    box,
    dot,
    star,
    seal,
    glow,
    glint,
    shade,
    wheel,
    bench,
    arm,
    person,
    bird,
    note,
    flag,
    stage,
  };
}
