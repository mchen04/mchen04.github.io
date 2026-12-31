// Origin is the middle of the skyline at the top. Both scenes share a 420-unit stage.
export default function writing(ctx, night, foot) {
  const PI = Math.PI,
    TAU = PI * 2,
    { sin, cos, min, max, abs, floor, pow } = Math;
  let seed;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    r = (a, b) => a + (b - a) * rand(),
    pick = (a) => a[floor(rand() * a.length)],
    cap = (v) => min(1, max(0, v)),
    p = (v, a, b) => cap((v - a) / (b - a)),
    ease = (t) => t * t * (3 - 2 * t),
    s = (v, a, b) => ease(p(v, a, b)),
    mix = (a, b, t) => a + (b - a) * t;
  function pose(t, L) {
    for (let i = 1; i < L.length; i++) {
      let [a, x] = L[i - 1],
        [b, y] = L[i];
      if (t <= b) return mix(x, y, s(t, a, b));
    }
    return L[L.length - 1][1];
  }
  function at(x, y, scale, angle, fn, ys = scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, ys);
    fn();
    ctx.restore();
  }
  function fade(a, fn) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= min(1, a);
    fn();
    ctx.restore();
  }
  function stops(g, C) {
    C.forEach((c, i) => g.addColorStop(i / (C.length - 1), c));
    return g;
  }
  const grad = (a, b, ...c) => stops(ctx.createLinearGradient(0, a, 0, b), c),
    glow = (x, y, b, c) => stops(ctx.createRadialGradient(x, y, 0, x, y, b), c),
    gold = '#ffcf7c',
    lite = '#fff0bf',
    dark = '#181630';
  function box(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  function oval(x, y, w, h, c) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, TAU);
    ctx.fillStyle = c;
    ctx.fill();
  }
  function dot(x, y, w, c) {
    oval(x, y, w, w, c);
  }
  function path(d, c, b, w = 1) {
    const a = new Path2D(d);
    if (c) {
      ctx.fillStyle = c;
      ctx.fill(a);
    }
    if (b) {
      ctx.strokeStyle = b;
      ctx.lineWidth = w;
      ctx.stroke(a);
    }
  }
  function line(d, c, w = 1) {
    path(d, null, c, w);
  }
  function lin(x, y, a, b, c, w = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  function ring(x, y, rad, c, w = 1) {
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, TAU);
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  function flare(x, y, z, c = lite) {
    at(x, y, z, 0, () => path('M0-1Q.04-.07 .72 0Q.04 .04 0 1Q-.04 .04-.72 0Q-.04-.07 0-1', c));
  }
  function halo(x, y, R, col = '#ffd57785') {
    dot(x, y, R, glow(x, y, R, [col, '#ffac3e00']));
  }
  function inkGrain() {
    let tile = document.createElement('canvas');
    tile.width = tile.height = 157;
    let a = tile.getContext('2d'),
      g = a.createImageData(157, 157);
    for (let j = 0; j < g.data.length; j += 4) {
      let k = rand() - 0.5;
      g.data[j] = g.data[j + 1] = g.data[j + 2] = k > 0 ? 255 : 0;
      g.data[j + 3] = abs(k) * (night ? 19 : 24);
    }
    a.putImageData(g, 0, 0);
    ctx.save();
    ctx.resetTransform();
    box(0, 0, ctx.canvas.width, ctx.canvas.height, ctx.createPattern(tile, 'repeat'));
    ctx.restore();
  }
  function clouds(x, y, z, c) {
    at(x, y, z, 0, () => {
      path(
        'M-151 0Q-134-5-97-4Q-86-14-67-11Q-54-25-41-21C-35-48-14-63 6-53Q29-49 31-31Q48-36 58-17Q85-21 91-9Q136-9 151-4Q88-.5 4-2L-33-1Z',
        c,
      );
      box(-111, 4, 82, 1, c);
      box(12, 3, 119, 1.5, c);
      box(-25, 10, 114, 0.9, c);
    });
  }
  function sky() {
    let low = foot ? 296 : 309;
    let sunX = foot ? -65 : 57,
      sunY = foot ? 136 : 130;
    const tones = night
      ? foot
        ? ['#0e142d', '#252345', '#62476b', '#d57a69']
        : ['#101f3b', '#234566', '#59618a', '#d48779']
      : foot
        ? ['#525279', '#ae6d7e', '#f6a470', '#ffe9ae']
        : ['#659fa9', '#acd0c5', '#ffe3ad', '#f3a679'];
    box(-1260, -105, 2520, 630, grad(0, low + 5, ...tones));
    dot(sunX, sunY, 410, glow(sunX, sunY, 410, night ? ['#fff6d064', '#eda7d612', '#e3ffff00'] : ['#fffbd3ed', '#ffedb45e', '#fff0c600']));
    for (let j = 0; j < 6; j++) {
      let y = r(35, 207),
        x = r(-740, 360);
      fade(0.1, () => path(`M${x} ${y}l420 -43 -160 22 -110 9 -100 11Z`, lite));
    }
    if (night || foot)
      for (let i = 0; i < 224; i++) {
        let x = r(-720, 720),
          y = r(0, 220),
          rad = rand();
        if (Math.hypot(x - sunX, y - sunY) > 85)
          fade(r(0.3, 0.94), () => (rad > 0.95 ? flare(x, y, r(2.8, 5.2)) : dot(x, y, rad + 0.2, lite)));
      }
    for (let i of [84, 89, 115, 117, 163]) ring(sunX, sunY, i, night ? '#ffdc9141' : '#fffdcd78', i === 89 ? 1.4 : 0.7);
    for (let i = 0; i < 144; i++) {
      let t = (i * TAU) / 144,
        a = i % 12 ? 90 : 86,
        b = i % 12 ? 93 : 101;
      lin(sunX + cos(t) * a, sunY + sin(t) * a, sunX + cos(t) * b, sunY + sin(t) * b, '#fff6c68c', i % 12 ? 0.6 : 1.6);
    }
    dot(sunX, sunY, 77, grad(sunY - 76, sunY + 77, night ? '#ffedbc' : '#ffffdd', night ? '#e9ac87' : '#ffe89d'));
    if (night)
      for (let i = 0; i < 36; i++) {
        let t = r(0, TAU),
          b = r(0, 65);
        dot(sunX + cos(t) * b, sunY + sin(t) * b, r(1, 8), '#d36f4918');
      }
    for (let i = 0; i < 17; i++) {
      let x = r(-754, 740),
        y = r(abs(x) < 200 ? 144 : 65, 235);
      fade(r(0.12, 0.49), () => clouds(x, y, r(0.36, 1.45), night ? '#ba94ac' : foot ? '#ffdc96' : '#fff9d8'));
    }
    for (let i = 0; i < 3; i++) {
      let d = 'M-820 330';
      for (let x = -820; x <= 824; x += 14) {
        let y = 194 + i * 26 + sin(x / 51 + 3 * i) * 13 + cos(x / 99) * 15 + r(-6, 6);
        d += `L${x} ${y}`;
      }
      path(
        d + 'V350H-820Z',
        (night ? ['#756288', '#554e74', '#373859'] : foot ? ['#d58c7d', '#aa6a76', '#704e69'] : ['#e6b288', '#d09076', '#ae7270'])[i],
      );
    }
  }
  function skyline(base, near) {
    let pal = night
      ? near
        ? ['#24223f', '#29253e', '#302847', '#353053']
        : ['#514769', '#534660', '#58496b']
      : foot
        ? near
          ? ['#433955', '#483a57', '#523c58', '#65465d']
          : ['#9c6172', '#975d71', '#865770']
        : near
          ? ['#a05b4d', '#b7634d', '#c87955', '#835765']
          : ['#cc8064', '#d6906a', '#be7d63'];
    let x = -810;
    while (x < 802) {
      let w = r(near ? 12 : 6, near ? 39 : 19),
        h = r(7, near ? 64 : 38) + min(36, abs(x) / 10),
        y = base - h,
        col = pick(pal);
      box(x, y, w, h, col);
      box(x, y, w * 0.21, h, '#23182e33');
      box(x, y, w, 0.8, '#ffce8496');
      if (rand() < 0.4) path(`M${x - 3} ${y + 1}l${w * 0.6} ${-w * r(0.27, 1.26)}L${x + w + 2} ${y + 1}Z`, col);
      else if (rand() < 0.43) box(x + w * 0.8, y - 7, 3, 9, col);
      if (rand() < 0.12) {
        let a = x + w * 0.48;
        box(a - 5, y - 28, 10, 29, col);
        path(`M${a - 8} ${y - 28}l8 -19 8 19Z`, col);
        box(a, y - 56, 1, 29, col);
        dot(a + 0.5, y - 56, 1.5, gold);
      }
      for (let j = x + 4; j < x + w - 2; j += near ? 7 : 5)
        for (let k = y + 5; k < base - 3; k += 9)
          if (rand() < 0.68)
            box(
              j,
              k,
              near ? 2.6 : 1.5,
              near ? 4.4 : 2.4,
              pick(night || foot ? ['#ffce7a', '#ffeb9b', '#fff0c457', '#17162f99', '#10182c88'] : ['#ffdf98', '#68394e88', '#814855ba']),
            );
      x += w - 0.24;
    }
  }
  function dome(x, y, z, c, brass) {
    at(x, y, z, 0, () => {
      box(-41, -8, 82, 200, c);
      box(-29, -25, 58, 27, c);
      path('M-34-25C-34-65-8-60 0-86C8-60 34-65 34-25Z', c);
      line('M0-85C7-60 33-65 34-25M0-85Q18-55 18-25M0-85V-26M-9-61Q-21-50-20-25', brass, 1.4);
      box(-36, -27, 72, 3, brass);
      box(-43, -5, 86, 2, brass);
      box(-1, -106, 2, 26, c);
      dot(0, -94, 4, brass);
      for (let j = -24; j <= 24; j += 8) {
        box(j - 1, -19, 3, 9, brass);
        dot(j + 0.5, -19, 1.5, brass);
      }
      for (let j = -32; j <= 32; j += 13) {
        box(j - 2, 10, 4, 33, brass);
        dot(j, 10, 2, brass);
      }
    });
  }
  function tower(x, y, z, face = true) {
    let c = night || foot ? '#251f39' : '#573945',
      b = night || foot ? '#403652' : '#986047',
      l = night ? '#eea560' : '#ffc477';
    at(x, y, z, 0, () => {
      path('M-34 270V-13H-27V-72H-20V-105H20V-72H27V-13H34V270Z', c);
      box(0, -11, 30, 212, b);
      box(-4, -110, 8, 10, c);
      path('M-36-72Q-11-100 0-170Q11-100 36-72Z', grad(-158, -72, night ? '#211e3a' : '#274252', c));
      line('M0-170Q7-110 20-72M0-170Q2-106 4-72M0-170Q-3-116-13-72M0-170Q11-100 36-72', l, 1.35);
      box(-1, -201, 2, 45, c);
      dot(0, -178, 4, l);
      path('M1-198Q19-204 40-193Q18-195 1-186Z', '#c64d36');
      for (let a = -19; a < 21; a += 13) {
        box(a, -55, 5, 27, l);
        dot(a + 2.5, -55, 2.5, l);
      }
      for (let a of [-72, -67, -23, -13, -9, 48, 54, 115, 119, 173, 178]) {
        box(-39, a, 78, 4, c);
        box(-38, a, 76, 1.4, l);
      }
      for (let a = -26; a < 29; a += 13)
        for (let v of [66, 129, 192]) {
          box(a - 3, v, 6, 26, c);
          box(a - 2, v + 2, 3, 19, l);
          box(a - 3, v + 13, 5, 2, c);
          dot(a - 0.5, v + 2, 2, l);
        }
      if (face) {
        dot(0, 19, 26, c);
        ring(0, 19, 24, l, 2);
        dot(0, 19, 20, lite);
        for (let i = 0; i < 12; i++) {
          let a = (i * PI) / 6;
          lin(cos(a) * 16, 19 + sin(a) * 16, cos(a) * 20, 19 + sin(a) * 20, c, 1.3);
        }
        line('M-11 11L0 19L7 5', c, 2.2);
        dot(0, 19, 2, c);
      }
    });
  }
  function cables(x, y, X, Y, depth, flags) {
    line(`M${x} ${y}Q${(x + X) / 2} ${(y + Y) / 2 + depth} ${X} ${Y}`, dark, 1.2);
    for (let i = 0.09; i < 0.98; i += 0.092) {
      let a = mix(x, X, i),
        b = mix(y, Y, i) + 2 * depth * (1 - i) * i;
      if (flags) path(`M${a} ${b}l12 -1 -4 ${r(13, 24)}Z`, pick(['#df6b41', '#fcd182', '#286976', '#9f3a34']));
      else {
        box(a, b, 1, 6, dark);
        dot(a, b + 8, 2.6, lite);
        halo(a, b + 8, 11);
      }
    }
  }
  function lamp(x, y, z) {
    at(x, y, z, 0, () => {
      box(-2, -20, 4, 27, dark);
      path('M-16 7L-5-4V-9H5V-4L16 7L10 12L7 35L0 45L-7 35L-10 12Z', dark);
      path('M-8 11H8L5 32H-5Z', grad(11, 32, '#ffdd7c', '#fff9bb', '#fa9939'));
      box(-1, 9, 2, 25, '#975237');
      line('M-16 7H16M-8 35H8M0 44V55', gold, 1.1);
      halo(0, 23, 39);
      dot(0, 52, 2, gold);
    });
  }
  function bough(x, y, z, flip) {
    at(x, y, z, 0, () => {
      for (let j = 0; j < 20; j++) {
        const X = r(0, 160) * flip,
          Y = r(8, 94);
        line(`M0 0Q${X * 0.8} -5 ${X} ${Y}`, dark, 1.8);
        for (let k = 1; k < 9; k++) {
          let t = k / 9,
            a = X * (t * t + 1.6 * t * (1 - t)),
            b = Y * t * t - 10 * t * (1 - t);
          at(a, b, r(0.5, 1.4), r(0.15, 2.95), () =>
            path(
              'M0 0Q-8-10 0-19Q7-9 0 0',
              pick(night || foot ? ['#27223b', '#17162e', '#34435a', '#514057'] : ['#314149', '#41605b', '#1e343a', '#68504b']),
            ),
          );
          if (rand() < 0.2) dot(a, b, 2, pick([gold, '#da5937']));
        }
      }
    });
  }
  function shelf(x, y, count) {
    for (let j = 0; j < count; j++) {
      const h = r(24, 49),
        u = x + j * 9;
      box(u, y - h, 8, h, pick(['#733d38', '#71454d', '#3c4f51', '#51374a', '#826245']));
      box(u, y - h + 5, 8, 2, '#d59760');
      box(u, y - 7, 8, 1, '#d59760');
    }
    box(x, y, count * 9, 9, '#100f20');
    box(x, y, count * 9, 2, '#bf8151');
  }
  function library() {
    for (const x of [-771, 504]) {
      box(x, 0, 268, 338, '#20172a');
      for (let y = 0; y < 339; y += 59) shelf(x, y, 31);
    }
  }
  function col(x, z, light) {
    at(x, 338, z, 0, () => {
      const a = light ? '#3e2b39' : '#211c2c',
        b = light ? '#795042' : '#40324a';
      box(-30, -392, 60, 392, a);
      box(-23, -390, 31, 385, b);
      box(22, -382, 8, 382, '#171526');
      box(27, -383, 3, 345, '#d48c53');
      for (let j of [-22, -15, -8, 0, 7, 14, 21]) {
        box(j, -304, 1.5, 256, '#e4a36775');
        box(j + 2, -304, 2, 256, '#160f2455');
      }
      for (let [h, w, d] of [
        [336, 47, 19],
        [321, 40, 9],
        [306, 34, 8],
        [53, 34, 8],
        [43, 37, 7],
        [32, 42, 17],
        [17, 49, 20],
      ]) {
        box(-w, -h, w * 2, d, a);
        box(-w, -h, w * 2, 2, '#d49a5f');
        box(-w, -h + 4, w * 2, 2, b);
      }
      for (let i of [-18, 0, 18]) path(`M${i} -328l4 6 -4 6 -4 -6Z`, gold);
      ring(0, -222, 20, '#daa466', 1.5);
      dot(0, -222, 15, a);
      ring(0, -222, 13, gold);
      flare(0, -222, 12, gold);
    });
  }
  function bridge(front) {
    if (!front) {
      box(-800, 312, 1600, 26, night ? '#6f5261' : '#f3a266');
      for (let x = -800; x < 800; x += 26) {
        box(x, 283, 4, 31, '#3d2c40');
        box(x - 2, 287, 8, 5, '#4d3450');
        oval(x + 2, 299, 4.6, 6, '#443244');
        box(x - 2, 306, 8, 7, '#382740');
        lin(x + 13, 314, x - 14, 337, '#a8655f', 1);
      }
      box(-800, 280, 1600, 6, '#39283d');
      box(-800, 280, 1600, 1.8, gold);
      box(-800, 311, 1600, 5, '#443242');
      box(-800, 324, 1600, 2, '#f5b474');
      return;
    }
    const stone = foot || night ? '#19172e' : '#352838';
    box(-800, 337, 1600, 13, stone);
    box(-800, 337, 1600, 2, '#ffcf76');
    for (let i = -4; i < 4; i++) {
      let x = 200 * i;
      at(x, 350, 1, 0, () => {
        path('M0 0H201V80H193C166-7 34-7 7 80H0Z', stone);
        line('M0 70C29-11 171-11 200 70M0 61C35-11 165-11 200 61M0 4H200', '#98634c', 1.5);
        for (let j = 0; j <= 200; j += 21) {
          let h = 10 + pow((100 - j) / 100, 2) * 45;
          lin(j, 5, j + 2, h, '#e2a35959');
        }
        box(-10, 0, 20, 27, stone);
        path('M-9 2H9V23L0 30L-9 23Z', stone, '#d79056');
        flare(0, 15, 9, gold);
      });
    }
    col(-166, 1, !night);
    col(-519, 1.1, false);
    col(514, 1.12, false);
    path('M-785 0H-129V14H-196V336H-209V150C-209-22-483-23-483 150V337H-490V20H-785ZM769 0H464V15Q484 30 484 94H490V20H769Z', '#171425');
    line('M-201 335V150C-201-35-489-35-489 150V334M-198 152C-198-44-491-44-491 150', '#b77b4f', 2);
    lin(-303, 0, -303, 50, dark, 2);
    lamp(-303, 64, 1.03);
    lin(432, 0, 432, 51, dark, 2);
    lamp(432, 61, 1.27);
    for (let side of [-1, 1])
      at(
        604 * side,
        0,
        side,
        0,
        () => {
          box(-74, 0, 190, 338, '#100d2166');
          box(-67, 27, 175, 6, '#503242');
          box(-67, 27, 175, 1, gold);
          box(-65, 147, 170, 5, '#332036');
          box(-65, 147, 170, 1.4, '#ce9553');
          line('M-37 155L18 125L75 155', gold, 1.2);
          halo(19, 134, 86, '#ffad3d52');
          box(-38, 153, 114, 5, dark);
          box(-38, 153, 114, 1.3, gold);
          path('M-33 158H71V271L19 312L-33 271Z', '#902f2c');
          path('M-25 158H63V267L19 301L-25 267Z', null, gold, 1.7);
          ring(19, 214, 31, gold);
          ring(19, 214, 28, gold);
          flare(19, 214, 34, gold);
          line('M19 247V288M9 250V269M29 250V269', gold, 1.4);
          lamp(19, 41, 1.56);
          line('M-37 29H76', gold, 2);
        },
        1,
      );
    bough(-210, -4, 0.88, 1);
    bough(504, -3, 1.06, -1);
    bough(-433, -4, 1.13, 1);
  }
  function sea() {
    box(-1260, 296, 2520, 229, grad(296, 430, night ? '#67517a' : '#a45d6c', '#353856', '#15172b'));
    for (let i = 0; i < 3100; i++) {
      let y = r(297, 425),
        x = r(-770, 765);
      let lit = abs(x + 65) < r(4, 20) + (y - 295) * 0.77 || abs(x - 222) < r(6, 23) || abs(x + 294) < r(2, 11);
      box(
        x,
        y,
        r(1, 31),
        r(0.35, 1.65),
        lit ? pick(['#fee6aa', '#f9a361', '#fec57d80', '#e79da4cc']) : pick(['#322d4d98', '#f0a08c45', '#a993b360', '#512e4950']),
      );
    }
    for (let x of [-423, -275, 165, 310, 474]) {
      let y = r(310, 354);
      at(x, y, r(0.39, 0.73), 0, () => {
        path('M-57-14Q-30 13 33 0L61-15Z', dark);
        box(-6, -106, 2, 97, dark);
        path('M-10-98Q-35-56-47-24L-10-27ZM-1-86L38-21L-1-26Z', night ? '#a593ae' : '#ffb883');
        line('M-57-14L-5-102L61-15', dark, 1.7);
        dot(-5, -105, 3, gold);
        lin(-48, 5, 29, 5, gold, 2);
      });
    }
  }
  function shore() {
    tower(-455, 173, 1.08);
    tower(461, 187, 0.79, false);
    dome(-595, 191, 1.64, '#27213c', '#d99254');
    dome(649, 189, 1.75, '#28213b', '#e39357');
    cables(-752, 27, -450, 78, 93);
    cables(462, 110, 781, 1, 95);
    for (let a of [-1, 1]) {
      at(
        715 * a,
        0,
        a,
        0,
        () => {
          path('M-427 426Q-392 398-346 393L-293 387L-277 371L-224 369L-168 328L-110 300L77 271V435Z', '#171529');
          for (let j = 0; j < 32; j++) {
            let x = r(-381, 0),
              h = -x * 0.304 + 272;
            box(x, h - 25, 5, 59, dark);
            dot(x + 2.5, h - 25, 3, gold);
            halo(x, h - 25, 18);
          }
        },
        1,
      );
    }
    bough(-717, 0, 1.69, 1);
    bough(720, -2, 2, -1);
    at(-196, 391, 0.86, 0, () => {
      path('M-104-23Q-63-8 89-22L116-39Q102-5 67 1H-52Q-86 3-104-23Z', '#111326');
      line('M-94-17Q-19-3 93-21L113-36M-65 4H62', '#ecaf6d', 2);
      path('M-64-18V-47H-22V-17Z', '#211d34');
      box(-58, -43, 29, 19, gold);
      box(-49, -43, 4, 20, dark);
      box(-36, -43, 3, 19, dark);
      box(-67, -49, 49, 6, dark);
      halo(-40, -36, 38);
      box(1, -128, 3, 111, dark);
      line('M-87-19L2-125L107-33M2-109L-34-49', dark, 1.5);
      path('M4-116L70-43L8-32Z', grad(-112, -23, '#e6784e', '#863949'));
      line('M6-112L10-36L64-44', gold, 1.6);
      path('M2-115L-33-108L-20-120L-44-126L2-127Z', '#d45536');
      dot(2, -128, 3, lite);
      lamp(-77, -54, 0.54);
      path('M67-18L74-45Q79-56 87-45L91-22Z', dark);
      dot(80, -54, 6, dark);
      line('M74-38L62-48L60-63', dark, 4);
      path('M73-48L88-48L97-42L79-43Z', '#ffa24b');
    });
    for (let i = 0; i < 40; i++) {
      const x = r(-283, -130);
      box(x, r(398, 419), r(4, 18), r(0.5, 1.3), pick(['#2a1935', '#ffb75f8c', '#ffce9180']));
    }
  }
  // Extending the wings separately preserves the seeded city in the central phone crop.
  function wings() {
    for (const side of [-1, 1])
      at(
        710 * side,
        0,
        side,
        0,
        () => {
          if (foot) {
            path('M0 307L77 281L107 227L130 230L165 174L250 123L326 104L365 69L554 0V525H0Z', dark);
            for (let i = 0; i < 6; i++) dome(110 + i * 77, 240 - i * 28, 1.7, '#19162b', '#a66758');
            bough(89, 0, 1.8, 1);
          } else {
            box(0, 0, 550, 420, '#191425');
            for (let x = 0; x < 550; x += 184) {
              for (let y = 38; y < 339; y += 59) shelf(x, y, 20);
              box(x, 0, 12, 351, dark);
              box(x + 2, 0, 1.5, 340, '#ae794f');
            }
            box(0, 0, 550, 420, stops(ctx.createLinearGradient(0, 0, 280, 0), ['#130e235e', '#130e23ef']));
          }
        },
        1,
      );
  }
  function landscape(isFront) {
    seed = foot ? 426 : 50;
    if (isFront) {
      if (foot) shore();
      else bridge(true);
      wings();
      return;
    }
    sky();
    skyline(292, false);
    dome(-241, 259, 0.81, night ? '#4a4165' : '#ad7160', night ? '#efa575' : '#ffd288');
    dome(216, 269, 0.69, night ? '#594065' : '#cd7c58', gold);
    if (foot) {
      tower(-387, 235, 0.44, false);
      dome(418, 233, 0.84, '#594164', '#c18674');
    }
    skyline(305, true);
    if (!foot) {
      let c = night ? '#2b2842' : '#6f4950';
      dome(450, 225, 1.43, c, '#d88959');
      tower(294, 173, 1.02);
      dome(-392, 233, 1.13, c, '#f5b46b');
      cables(285, 74, 527, 3, 100, true);
      cables(-486, 106, -207, 134, 61, true);
      box(-800, 305, 1600, 122, grad(305, 430, '#7f5360', '#513552', '#261e35'));
      for (let i = 0; i < 800; i++) box(r(-800, 800), r(376, 421), r(2, 32), r(0.3, 1.4), pick(['#863c5066', '#ffb07966', '#35283d']));
      bridge(false);
      library();
    } else sea();
    if (foot) {
      for (let i = 0; i < 650; i++) {
        const x = r(-380, 380),
          y = r(425, 525);
        box(x, y, r(2, 28), r(0.3, 1.4), abs(x + 65) < 80 ? '#fec57d55' : '#a993b333');
      }
    }
    inkGrain();
  }
  // Strides are indexed by distance, not time. The support boot stays in world
  // coordinates even as the writer eases into the first and out of the last step.
  function writer(t) {
    const d = pose(t, [
        [0, 0],
        [0.25, 0],
        [4.12, 204],
        [12, 204],
      ]),
      x = -259 + d;
    const lift = pose(t, [
        [0, 0],
        [3.85, 0],
        [4.6, 12],
        [5.85, 3],
        [6.4, 0],
        [6.94, 24],
        [7.5, 14],
        [8.6, 5],
        [9, 0],
      ]),
      step = min(5, floor(d / 34)),
      phase = (d - step * 34) / 34,
      sway = 3.1 * pow(sin(phase * PI), 2),
      tilt = pose(t, [
        [0, 0.06],
        [3.5, 0.06],
        [4.26, 0.19],
        [4.93, -0.28],
        [6.3, 0.14],
        [6.95, -0.49],
        [8.4, -0.34],
        [9.65, -0.26],
        [10.56, 0.14],
        [12, 0.22],
      ]),
      tuck = 5 * s(t, 6, 6.36) * (1 - s(t, 6.36, 6.88));
    oval(x, 338, 32, 3.5, '#190f2677');
    at(
      x,
      337,
      1,
      0,
      () => {
        for (let a = 0; a < 2; a++) {
          let swing = a === step % 2,
            u = swing ? phase : 0,
            near = step === 0 ? 7 : step === 5 ? 197 : step * 34 + 17,
            back = step === 0 ? -7 : step === 1 ? 7 : step * 34 - 17,
            front = step === 5 ? 211 : step === 4 ? 197 : step * 34 + 51,
            xx = (swing ? mix(back, front, ease(u)) : near) - d,
            yy = -10 * sin(PI * u);
          let shade = a ? '#1b1930' : '#352439';
          let kx = xx / 2 + 5 + -yy * 0.68,
            ky = -20 + yy * 0.55;
          line(`M0 ${-42 - sway + tuck}L${kx} ${ky}L${xx} ${yy - 6}`, shade, 10);
          at(xx, yy, 1, 0, () => {
            path('M-5-15H5L6-7Q15-5 14 0H-6Z', '#1e1826');
            box(-5, -13, 10, 2, '#a06742');
            box(-6, -2, 20, 2, '#41212a');
          });
        }
        at(0, tuck - sway, 1, 0, () => {
          const trail = sin(t * 6) * 5;
          path(
            `M-5-88Q-28-90 -43 ${-80 + trail}Q-54 ${-74 + trail} -72 ${-86 + trail}L-65 ${-75 + trail}L-73 ${-71 + trail}Q-52 ${-64 + trail} -30 ${-77 + trail}L-5-77Z`,
            '#c3402d',
          );
          line(`M-8-85Q-33-87-47 ${-76 + trail}Q-56 ${-71 + trail} -69 ${-78 + trail}`, '#ff924a', 2);
          path('M-7-83Q-22-75-22-53L-34-34Q-12-25 14-36L11-77Z', '#252439');
          path('M-8-83Q-19-60-23-39L11-42L10-80Z', '#325061');
          line('M9-73L15-38L-19-33', '#ffc579', 2);
          path('M-9-85Q-13-68-37-48Q-23-39 6-46L11-81Z', grad(-86, -39, '#ef5632', '#c03926', '#842330'));
          line('M-9-82Q-18-57-36-48Q-17-43 0-46', '#ff964c', 2.1);
          line('M5-77L-20-46', '#412332', 4);
          path('M-31-54L-8-49L-11-33L-34-37Z', '#8c4430', dark, 1.6);
          line('M-30-53L-23-42L-9-49', gold);
          flare(-22, -42, 5, lite);
          at(0, -90, 1, tilt, () => {
            path('M-15-11Q7-28 15-10L18-4L21-2L17 1Q17 9 8 10L0 15L-11 7Z', '#f3ae75', dark, 1.2);
            path('M-19-10Q-20-20-2-20Q12-21 16-13L7-9L1 0Q-3-5-5 1L-1 10L-17 10L-13 6L-25 7Q-14-1-19-10Z', '#221925');
            dot(12, -4, 1.8, '#2c1d2b');
            dot(12, -4.6, 0.56, lite);
            oval(9, 0, 3, 1.7, '#dd7751');
            dot(-3, 2, 2, gold);
            path('M-23-8Q-28-20-11-26Q9-36 21-16L31-13L14-10Q-11-14-23-8Z', '#ba342a', dark, 1);
            path('M-24-15Q-14-29 5-27L16-18Q1-23-24-15Z', '#f56532');
            line('M-21-10Q-4-16 20-12', gold, 1.7);
            dot(-4, -28, 3, dark);
            path('M-10-16Q-26-28-22-38Q-11-35-10-16', lite);
            line('M-8-13L-20-34', '#6a4741');
          });
          path('M-15-85Q-4-79 12-85L15-76Q-4-70-18-79Z', '#e74825');
          line('M-13-83Q0-78 12-82', '#ffac52', 2);
          const by = -61 - lift;
          line(`M-1-70L10 ${by + 10}L29 ${by + 2}`, '#1e2034', 12);
          line(`M-1-70L10 ${by + 10}L27 ${by + 2}`, '#375666', 8);
          dot(29, by + 2, 4.7, '#ffcb8b');
          at(35, by, 1, 0.06, () => {
            halo(2, -6, 22 + lift * 1.2);
            path('M-23-12L-3-6L20-15L15-3L-2 4L-20-2Z', '#94382a', dark, 1.4);
            path('M-22-14Q-7-16-2-8Q6-17 20-16L14-6L-2 0L-18-5Z', '#fff3be', gold);
            line('M-2-8V0M3-7L14-12M-15-11L-7-8', '#bc7d45', 1.4);
          });
        });
      },
      1,
    );
    return [x + 34, 337 - 72 - lift + tuck - sway];
  }
  function beacon(t) {
    at(122, -43, 0.84, -0.04, () => {
      let a = sin(t * 0.85) * 0.2;
      fade(0.42, () =>
        at(0, -60, 1, a, () => path('M0 0L-121-14L-121 15Z', stops(ctx.createLinearGradient(0, 0, -121, 0), ['#ffe8a3', '#ffdf9000']))),
      );
      path('M-18 1L-9-52H9L18 1Z', '#ffdfa1', dark, 1.6);
      path('M2 1L1-52H9L18 1Z', '#c5784e');
      path('M-11-42H11L13-30H-13ZM-15-16H15L17-6H-17Z', '#c14c35');
      box(-14, -54, 28, 5, dark);
      box(-10, -67, 20, 14, gold);
      box(-5, -65, 10, 10, lite);
      path('M-16-67L0-83L16-67Z', '#492838');
      box(-1, -91, 2, 11, gold);
      dot(0, -90, 3, gold);
      halo(0, -61, 28);
      flare(0, -60, 9);
      for (let x of [-9, 0, 9]) box(x - 1, -67, 1.5, 14, dark);
      line('M-22-49H22V-59H-22V-49', dark, 1.3);
      path('M-42 1Q-8-6 36-5L47 6L-45 8Z', '#29233f');
      for (let x = -34; x <= 34; x += 12) box(x, 1, 5, 4, gold);
    });
  }
  // Both whales carry the same star map. Clip it to the bending tail instead
  // of recalculating hundreds of individual flecks on every frame.
  let flecks;
  function stipple() {
    const blue = new Path2D(),
      gold = new Path2D();
    for (let j = 0; j < 164; j++) {
      const k = j * 143.745,
        u = (j * 73) % 258,
        v = sin(k) * 43 - 8;
      const radius = 1.03 + 0.7 * sin(k * 5),
        dots = j % 4 === 0 ? gold : blue;
      dots.moveTo(u + radius, v);
      dots.arc(u, v, radius, 0, TAU);
    }
    return { blue, gold };
  }
  function whale(x, y, z, flip, a, t, big, shut = 0) {
    at(
      x,
      y,
      z * flip,
      a,
      () => {
        let flap = sin(t * 3.4) * 12,
          fin = sin(t * 3.4 + 1.1) * 0.21;
        if (big) beacon(t);
        at(83, 26, 0.84, fin - 0.5, () => path('M0 0Q52 82 131 68Q80 63 42-6Z', '#19253d', '#e4ae72', 1.6));
        at(237, -14, 1, 0.025 * flap, () => {
          path(
            'M-21 14Q16-1 19-23Q3-50-21-50Q16-61 31-35Q68-58 90-43Q51-42 37-15Q25 7-16 20Z',
            grad(-50, 19, '#357585', '#162843', '#273658'),
            '#ffce80',
            1.6,
          );
          line('M-12-49Q12-49 29-29Q49-42 77-44M31-26Q20-4 2 3', '#dfb676', 1.25);
        });
        const body = `M0 0C2-45 55-58 111-52C156-48 186-22 210-16Q228-12 244 ${-20 + flap * 0.16}L254 ${-8 + flap * 0.27}C210 30 118 77 46 49Q-2 33 0 0Z`;
        path(body, grad(-53, 55, big ? '#347487' : '#366678', '#1b3c57', '#151e3c', '#4d4968'), '#ffde94', 2.3);
        ctx.save();
        ctx.clip(new Path2D(body));
        flecks ??= stipple();
        ctx.fillStyle = '#8fd6db87';
        ctx.fill(flecks.blue);
        ctx.fillStyle = '#ffe690';
        ctx.fill(flecks.gold);
        for (let j = 0; j < 4; j++) line(`M-2 ${-19 + j * 7}Q53 ${-77 + j * 7} 167 ${-33 + j * 6}T256 -17`, '#97c2bd50', 1.1);
        path('M-1 11C45 24 67 7 90 15Q164 42 252-10Q110 116-2 35Z', grad(11, 60, '#ffe6ae', '#e2a16d', '#bb7260'));
        for (let j = 0; j < 11; j++)
          line(`M-1 ${13 + j * 4}Q${38 + j * 3} ${25 + j * 5} ${89 + j * 11} ${15 + j * 5}T255 -9`, '#6a475177', 1.3);
        line('M0 11Q25 22 65 14M9-12Q15-33 53-41', lite, 2);
        line('M3 9Q33 20 63 13', dark, 2.6);
        ctx.restore();
        at(94, 20, 1, fin, () => {
          path('M-2 4Q27 54 111 69C89 51 69 20 47 12Q27 1 22 0', grad(-4, 66, '#203c56', '#2b505f', '#142739'), '#f3c577', 1.6);
          line('M9 9Q50 51 100 64M25 8Q53 19 91 56M20 11Q48 37 77 48', '#76b5b2', 1.2);
          for (let j = 0; j < 7; j++) dot(20 + j * 7, 13 + j * 5, 1.35, lite);
        });
        const open = 1 - shut;
        dot(65, 5, 10, '#264653');
        ring(65, 5, 8.1, '#e0b36f', 1.1);
        if (open > 0.1) {
          oval(65, 5, 6, 6 * open, '#090e21');
          dot(63, 3, 2.1, lite);
        } else line('M60 5Q66 10 71 5', lite, 1.9);
        for (let j of [36, 49, 83, 110, 125, 166, 193]) flare(j, -13 + sin(j) * 9, j % 3 ? 4 : 6, gold);
        line('M83-4L110-16L125-19L166-9L193-21', '#ffcb7366', 1);
        if (!big) {
          path('M82-54Q95-75 109-52L96-44Z', '#ea6239', gold, 1.5);
          path('M90-53Q86-79 73-72Q72-58 90-53Z', '#e25430', gold, 1.2);
        }
      },
      z,
    );
  }
  function sparks(x, y, t, R = 1) {
    for (let i = 0; i < 37; i++) {
      let u = (t - i * 0.041) / 1.7;
      if (u < 0 || u > 1) continue;
      let a = i * 12.128,
        b = R * (14 + ((i * 11) % 44));
      let h = x + sin(a) * b * (1 - (1 - u) ** 2),
        k = y - (1.5 + 0.58 * cos(a)) * b * 4 * u * (1 - u) - 22 * u;
      fade(sin(u * PI), () => {
        if (i % 4) dot(h, k, 1.2 + sin(i) * 0.5, lite);
        else {
          halo(h, k, 11);
          flare(h, k, 4 + (i % 7), gold);
        }
      });
    }
  }
  function flight(t) {
    let [hx, hy] = writer(t);
    if (t < 4.05) return;
    let u = t - 4.05;
    fade(s(u, 0, 0.5) * (1 - s(u, 2.9, 4)), () => {
      halo(hx, hy, 56 + sin(t * 4) * 15, '#ffe887d7');
      sparks(hx, hy, u, 1.24);
    });
    let x = pose(t, [
        [4.1, -22],
        [5.28, 72],
        [6.35, 102],
        [7.81, 173],
        [8.91, 184],
        [10.05, 330],
        [11.3, 944],
      ]),
      y = pose(t, [
        [4.1, 253],
        [5.27, 150],
        [6.35, 179],
        [7.89, 94],
        [8.95, 104],
        [10.2, 72],
        [11.3, -164],
      ]),
      z = pose(t, [
        [4.08, 0],
        [5.3, 0.41],
        [6.35, 0.43],
        [7.88, 0.65],
        [9.25, 0.62],
        [11, 0.52],
      ]),
      a = pose(t, [
        [4.1, -1.2],
        [5.32, -0.11],
        [5.82, 0.14],
        [6.39, -0.18],
        [7.13, -0.51],
        [7.94, -0.08],
        [9.01, 0.02],
        [10.5, -0.34],
      ]);
    if (t < 7.24)
      fade(s(t, 4.08, 4.65) * (1 - s(t, 6.4, 7.23)), () => {
        for (let j = 0; j < 3; j++)
          line(
            `M${hx + j * 3} ${hy} Q${hx - 44 + j * 14} ${hy - 50} ${x - 128 * z} ${y + 34 * z}`,
            ['#23446099', lite, '#db7235'][j],
            2 - j * 0.35,
          );
      });
    if (z > 0.01 && x < 820) {
      for (let j = 0; j < 21; j++) {
        let a = (j / 21 + t * 0.4) % 1;
        fade((1 - a) * s(t, 5.2, 7), () =>
          flare(x - z * (218 + 154 * a), y + z * (10 + sin(5 * a + j) * 36), 1.5 + sin(j * 3) * 1.3, gold),
        );
      }
      whale(x, y, z, -1, a, t, false, 1 - s(abs(t - 6.2), 0.05, 0.18));
    }
    if (t > 6.34 && t < 9.46) sparks(30, 187, t - 6.34, 0.66);
    if (t > 8.1) {
      let w = s(t, 8.1, 11.25),
        fx = mix(89, hx, w) + 28 * sin(w * TAU),
        fy = mix(104, hy, w);
      fade(s(t, 8.1, 8.7), () => {
        halo(fx, fy, 26);
        flare(fx, fy, 9 - 3 * w, lite);
        for (let j = 0; j < 9; j++) {
          let v = max(0, w - j * 0.013);
          fade(1 - j / 9, () => dot(mix(89, hx, v) + 28 * sin(v * TAU), mix(104, hy, v), 1.3, lite));
        }
      });
    }
  }
  // The two noses are the local origins. Their gold outlines meet before the eyes close.
  function returnHome(t) {
    let bx = pose(t, [
        [0, -870],
        [1.5, -268],
        [2.92, -113],
        [4.1, -95],
        [5.4, -83],
        [7.18, -16],
        [8.91, -16],
        [10.08, -45],
        [12, -24],
      ]),
      by = pose(t, [
        [0, 75],
        [1.5, 108],
        [2.85, 145],
        [3.7, 184],
        [4.6, 152],
        [5.62, 167],
        [7.2, 154],
        [8.8, 154],
        [10.12, 130],
        [12, 158],
      ]),
      ax = pose(t, [
        [0, 870],
        [3.1, 420],
        [6.64, 8],
        [7.2, -15],
        [8.9, -15],
        [10.2, -19],
        [12, -23],
      ]),
      ay = pose(t, [
        [0, 128],
        [3, 153],
        [6.1, 146],
        [7.2, 154],
        [8.9, 154],
        [10.2, 145],
        [12, 158],
      ]);
    if (t > 3.3 && t < 6.8) {
      sparks(bx - 38, by - 22, t - 3.37, 0.8);
      for (let j = 0; j < 3; j++) {
        let u = p(t, 3.56 + 0.28 * j, 5.23 + 0.28 * j);
        fade(sin(u * PI) * 0.89, () => {
          ctx.beginPath();
          ctx.arc(bx - 30, by - 26, 34 + u * 87, 4.5, 5.94);
          ctx.strokeStyle = '#a354418c';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = lite;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        });
      }
    }
    let close = s(t, 7.29, 7.55) * (1 - s(t, 8.48, 8.82)) + s(t, 11.08, 11.53);
    whale(
      ax,
      ay,
      1,
      1,
      pose(t, [
        [0, -0.06],
        [5, 0.02],
        [7, -0.085],
        [9.02, -0.085],
        [10.8, 0.03],
        [12, -0.035],
      ]),
      t * 0.63,
      true,
      close,
    );
    whale(
      bx,
      by,
      0.51,
      -1,
      pose(t, [
        [0, 0.1],
        [3, 0.09],
        [4.23, -0.22],
        [5.8, -0.14],
        [7.16, -0.024],
        [9.1, -0.024],
        [10.24, -0.15],
        [12, 0.045],
      ]),
      t,
      false,
      close,
    );
    fade(s(t, 6.92, 7.43) * (1 - s(t, 8.76, 9.38)), () => {
      halo(-15, 153, 48, '#ffcf76c4');
      flare(-15, 153, 13);
    });
    if (t > 7.17) sparks(-14, 150, t - 7.17, 1.3);
    const stars = [
      [-99, 49],
      [-69, 64],
      [-34, 53],
      [-10, 73],
      [21, 50],
      [39, 27],
    ];
    for (let i = 0; i < stars.length; i++) {
      let [sx, sy] = stars[i],
        k = s(t, 8.1 + i * 0.43, 8.6 + i * 0.43);
      if (!k) continue;
      fade(k, () => {
        if (i) {
          let [lx, ly] = stars[i - 1];
          lin(lx, ly, mix(lx, sx, k), mix(ly, sy, k), '#fff2bfcf', 1.6);
        }
        halo(sx, sy, 17, '#c97b42bc');
        flare(sx, sy, 7 + (i % 3) * 2, lite);
      });
    }
  }

  return {
    back: () => landscape(false),
    front: () => landscape(true),
    draw: foot ? returnHome : flight,
    still: foot ? 7.88 : 8.1,
    // [left, top, right, bottom] includes the scarf, shadow, light and spark trails.
    bounds(t) {
      if (foot) {
        if (t < 3.2) return [-1060, -60, 1220, 306];
        if (t < 6.7) return [-328, -60, 784, 306];
        return [-280, -30, 390, 306];
      }
      if (t < 4.05) return [-346, 175, 42, 344];
      if (t < 9.3) return [-144, -10, 315, 344];
      if (t < 11.3) return [-144, -10, 825, 344];
      return [-144, 170, 48, 344];
    },
  };
}
