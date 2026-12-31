// The horizon and the two soles are in stage units. Only a figure's clothes,
// joints and face are in its own (possibly mirrored) coordinate system.
export function atlas(c, night, foot) {
  const ink = '#211c32', plum = '#493550', gold = '#f4b961', light = '#fff0bd',
    teal = '#287878', red = '#c04e34', sea = '#62beb2', paper = '#ffedc2';
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(t, a = 0, b = 1) {
    const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  }
  function at(x, y, sx, sy, angle, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
    draw();
    c.restore();
  }
  function grad(y, bottom, ...colors) {
    const g = c.createLinearGradient(0, y, 0, bottom);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function path(d, fill, stroke, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  const line = (d, color, width) => path(d, null, color, width);
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(x, y, rx, ry, fill, stroke, width = 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  function glow(x, y, r, color = '#ffbd55a6') {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    oval(x, y, r, r, g);
  }
  function star(x, y, size, color = light) {
    at(x, y, size, size, 0, () => path('M0-1Q.09-.1.85 0Q.09.1 0 1Q-.09.1-.85 0Q-.09-.1 0-1', color));
  }
  function lamp(x, y, z = 1) {
    at(x, y, z, z, 0, () => {
      glow(0, 8, 60);
      path('M-15 0L-7 34H7L15 0Z', grad(0, 32, light, gold), ink, 4);
      path('M-20 0L-7-10L0-23L7-10L20 0ZM-11 34H11L0 46Z', ink, gold, 1);
      line('M-6 0L-3 33M6 0L3 33M-10 27H10', plum);
      star(0, 10, 11, '#fff');
    });
  }
  // Leave the central skyline low. The wide view extends sideways; the phone
  // crops to the same 700-unit proscenium, including the source of the light.
  function harbor(seed, sunX, sunY, water = 287) {
    const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    const sky = night ? ['#10152f', '#273659', '#775379', '#f09a79'] : foot
      ? ['#483e69', '#946587', '#ef9067', '#ffdc99'] : ['#6bacae', '#bee0ca', '#ffe0ab', '#efa16d'];
    rect(-1300, -130, 2600, 700, grad(-24, water, ...sky));
    glow(sunX, sunY, 310, night ? '#ffdc8b4d' : '#fff2c6ed');
    for (let r of [60, 69, 74, 102, 157]) oval(sunX, sunY, r, r, null, '#fff5c275', 1);
    at(sunX, sunY, 1, 1, 0, () => {
      for (let i = 0; i < 96; i++) {
        c.rotate(Math.PI / 48);
        rect(-.7, 69, 1.4, i % 8 ? 5 : 14, '#fff4bbab');
      }
    });
    oval(sunX, sunY, 57, 57, grad(sunY - 57, sunY + 57, '#fffde0', night ? '#ffc182' : '#ffdc86'));
    if (night || foot) for (let i = 0; i < 208; i++) {
      const x = rand() * 2520 - 1260, y = rand() * 320 - 95;
      if (Math.hypot(x - sunX, y - sunY) > 68) star(x, y, 1 + 5 * rand() ** 6);
    }
    for (let i = 0; i < 20; i++) {
      const x = rand() * 2600 - 1300, y = 20 + 165 * rand();
      at(x, y, .35 + rand(), .35 + rand(), 0, () => {
        path('M-132 0Q-105-7-80-6Q-53-28-36-19C-23-51 14-48 23-21Q35-27 49-10L118-1Z', night ? '#ffcdaf1c' : '#fff6da60');
        line('M-90 5H-21M-35 10H84M5 4H113', '#fff3c87d', 1);
      });
    }
    for (let j = 0; j < 3; j++) {
      const colors = night ? ['#705578', '#493f64', '#282845'] : foot ? ['#b66772', '#835878', '#463952'] : ['#d99573', '#ae7170', '#805769'];
      for (let x = -1300; x < 1300;) {
        const w = 12 + rand() * (14 + j * 13), h = 11 + rand() * 38 + (2 - j) * 21 + Math.min(95, Math.abs(x) / 6) * rand();
        const y = water - h, roof = rand() < .33 ? 1.2 : .4;
        path(`M${x} ${water}v${-h}l${w / 2} ${-w * roof}l${w / 2} ${w * roof}v${h}Z`, colors[j]);
        rect(x, y, w, 2, '#ffdd9b60');
        if (roof > 1) rect(x + w / 2, y - w * roof - 22, 1.6, 24, colors[j]);
        if (j) for (let u = 4; u < w - 3; u += 7) for (let v = 7; v < h; v += 12)
          if (rand() < .5) rect(x + u, y + v, 2.5, 5, night || foot ? gold : '#ffdd9b99');
        x += w - 1;
      }
    }
    rect(-1300, water, 2600, 560 - water, grad(water, 468, sky[2], night ? '#352c50' : '#956373', ink));
    for (let i = 0; i < 580; i++) {
      const glint = i % 4 === 0;
      rect(glint ? sunX + rand() * 116 - 73 : rand() * 2600 - 1300, water + rand() * 181, rand() * 52 + 3, 1 + rand(), glint ? '#fff2acb0' : '#261b433b');
    }
    for (let x of [-635, -370, 416, 745]) {
      at(x, water + 12 + rand() * 26, .6, .6, 0, () => {
        path('M-58 0H48L29 14H-39ZM-40-6L0-94V-6ZM6-6V-78Q48-40 35-9Z', plum, gold, 1);
        line('M-41 17H24M-24 24H43M-8 31H15', '#391f4659', 4);
      });
    }
  }
  function deck(y, x = -1300, w = 2600) {
    rect(x, y, w, 555 - y, grad(y, y + 116, '#8b5755', plum, ink));
    rect(x, y, w, 11, gold);
    rect(x, y + 2, w, 3, light);
    rect(x, y + 12, w, 7, ink);
    rect(x, y + 34, w, 2, '#ffc97d88');
    for (let i = x + 13; i < x + w - 45; i += 66) {
      oval(i + 19, y + 27, 4, 4, gold, ink, 1);
      path(`M${i} ${y + 140}v-76q0-19 21-23q21 4 21 23v76`, ink, '#db955e', 1.5);
    }
  }
  function post(x, y, height, w = 42) {
    rect(x - w / 2, y - height, w, height, ink);
    rect(x - .28 * w, y - height, .45 * w, height, plum);
    for (let h of [0, 10, height - 14, height - 6]) {
      rect(x - w / 2 - 5, y - h - 6, w + 10, 8, ink);
      rect(x - w / 2 - 5, y - h - 6, w + 10, 2, gold);
    }
    line(`M${x - w / 2 + 4} ${y - height + 17}v${height - 36}`, gold, 1.5);
    star(x, y - height / 2, w * .36, gold);
  }
  function walk(a, b, y, phase, steps = 1, rise = 0) {
    const u = Math.max(0, Math.min(steps + 1, phase * (steps + 1)));
    const i = Math.min(steps, Math.floor(u)), f = u - i, dx = (b - a) / steps;
    const support = [a + dx * i, y - rise * i];
    // Lift before travelling across a riser. The other sole stays in world
    // coordinates until touchdown, including the gathering step at the end.
    const z = Math.sign(dx) || 1;
    const swing = [mix(i ? support[0] - dx : a - 14 * z, i === steps ? b + 14 * z : support[0] + dx, ease(f, .16, .84)),
      support[1] + (i ? rise : 0) * (1 - ease(f, 0, .16)) - (i === steps ? 0 : rise) * ease(f, 0, .84) - 15 * Math.sin(Math.PI * f)];
    const d = i + f - .5;
    return { x: a + dx * Math.max(0, Math.min(steps, d)) + 7 * z * (ease(u, 0, .5) + ease(u, steps + .5, steps + 1) - 1),
      y: y - rise * Math.max(0, Math.min(steps, d)) - 3 * Math.sin(Math.PI * f) ** 2,
      feet: i % 2 ? [swing, support] : [support, swing] };
  }
  function person(p, size, coat, { dir = 1, cap = 'beret', hand, far, bend = 0, nod = 0, sit = false, skin = '#ecaa72' } = {}) {
    const { x, y, feet } = p;
    at(x, y, size * dir, size, 0, () => {
      const hip = -48 + bend * 21, dx = bend * 15;
      function local([a, b]) { return [(a - x) * dir / size, (b - y) / size]; }
      if (!sit) for (const i of [0, 1]) {
        const [u, v] = feet ? local(feet[i]) : [i ? -11 : 11, 0];
        const leg = `M${i ? -6 : 6} ${hip}L${u * .52 + 5 + bend * 12} ${(hip + v) * .5}L${u} ${v - 6}`;
        if (Math.abs(v) < 4) oval(u + 2, v, 14, 2.8, '#1f102944');
        line(leg, ink, 13);
        line(leg, i ? '#58435b' : '#37314b', 7);
        path(`M${u - 7} ${v}v-14h13v6q10 1 10 8Z`, ink);
        rect(u - 6, v - 13, 12, 2, gold);
      }
      else path('M-19-47H16L27-29L16 0H0L6-25H-4L-15 0H-30Z', ink);
      const shoulder = hip - 34;
      function arm(dest, front) {
        const [u, v] = dest ? local(dest) : [front ? -21 : 24, shoulder + 40];
        const sx = dx + (front ? -10 : 11);
        const d = `M${sx} ${shoulder}Q${(u + sx) / 2 - 9} ${(v + shoulder) / 2 + 17} ${u} ${v}`;
        line(d, ink, 19);
        line(d, front ? coat : plum, 13);
        oval(u, v, 7.8, 7.8, skin, ink, 2.5);
      }
      arm(far, false);
      at(dx, hip, 1, 1, bend * .31, () => {
        path('M-23 10L-17-32Q-13-49 13-44L22 8Q7 15-23 10Z', coat, ink, 4);
        path('M-20 7L-15-31L-3-19L-7 6Z', '#22183756');
        line('M-19 5Q4 9 19 3M9-35L14 1', gold, 2);
        at(1, -48, 1, 1, nod, () => {
          oval(-3, -17, 23, 23, ink);
          path('M-14-26Q5-37 17-24L23-12L18-11Q18 3 0 1L-13-4Z', skin, ink, 2.5);
          path('M-18-4Q-37-20-20-36Q-7-49 12-36L19-27L3-23L-8-12L-12-3Z', ink);
          oval(-10, -11, 5, 6, skin);
          oval(11, -16, 2.6, 3.4, ink);
          line('M6-22L12-23M10-6L15-7', ink, 1.7);
          if (cap === 'bun') {
            oval(-21, -32, 14, 15, ink, gold, 1.5);
            line('M-19-22L-10-32', gold, 3);
          } else if (cap === 'brim') {
            path('M-22-29L-14-49H12L19-28Z', plum, ink, 3);
            rect(-19, -35, 36, 6, gold);
            oval(0, -27, 34, 5, ink, gold, 1.5);
          } else {
            path('M-23-21Q-39-46-7-46Q12-46 19-33L29-30L23-26L-13-22Z', coat, ink, 3);
            line('M-19-24L18-30', gold, 3);
            star(-6, -35, 8);
          }
        });
        path('M-13-44Q-34-34-51-45L-45-36L-55-30Q-32-22-8-36L16-39L14-48Q3-43-13-48Z', coat === red ? sea : red, ink, 2);
      });
      if (hand !== false) arm(hand, true);
    });
  }
  return { ink, plum, gold, light, teal, red, sea, paper, mix, ease, at, grad, path, line, rect, oval, glow, star, lamp, harbor, deck, post, walk, person };
}
