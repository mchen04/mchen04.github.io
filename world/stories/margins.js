// The same drawing runs in the player and the poster press. Coordinates are
// relative to the centre of the arcade, with the near edge of the quay at 344.
export default function margins(scene) {
  return function illustrate(c, night, foot) {
    const { sin, cos, PI, floor, min, max, abs } = Math;
    const ink = '#201a32',
      dark = '#13142a',
      red = '#cf442d',
      rust = '#85333b',
      gold = '#ffc36d',
      paper = '#fff0bd';
    const teal = '#247080',
      jade = '#4a9c8d',
      blue = '#35365c',
      wood = '#864339',
      peach = '#f7ad71';
    const mix = (a, b, u) => a + (b - a) * u;
    function ease(t, a, b) {
      const p = min(1, max(0, (t - a) / (b - a)));
      return p * p * (3 - 2 * p);
    }
    function at(x, y, fn, z = 1, a = 0, sy = z) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(z, sy);
      fn();
      c.restore();
    }
    function paint(path, fill, stroke, w = 2) {
      if (fill) {
        c.fillStyle = fill;
        c.fill(path);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = w;
        c.stroke(path);
      }
    }
    const path = (d, f, s, w) => paint(new Path2D(d), f, s, w);
    function box(x, y, w, h, f, s, r = 0) {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      paint(p, f, s);
    }
    function dot(x, y, r, f, s, ry = r) {
      const p = new Path2D();
      p.ellipse(x, y, r, ry, 0, 0, 2 * PI);
      paint(p, f, s);
    }
    function line(color, w, ...xy) {
      c.beginPath();
      c.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke();
    }
    function gradient(y, end, ...colors) {
      const g = c.createLinearGradient(0, y, 0, end);
      colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
      return g;
    }
    function glow(x, y, r, color = '#ffbf59a0') {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, '#ffb35000');
      dot(x, y, r, g);
    }
    function star(x, y, r = 9, f = paper) {
      at(x, y, () => path('M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12', f), r / 12);
    }
    function seal(x, y, r = 13, f = red) {
      dot(x, y, r, f, ink);
      dot(x, y, r * 0.8, null, gold);
      star(x, y, r * 0.72);
    }
    function glint(x, y, u, r = 32) {
      if (u <= 0 || u >= 1) return;
      for (let j = 0; j < 7; j++) star(x + r * u * cos(j * 5.39), y + r * u * sin(j * 5.39), sin(u * PI) * (j % 2 ? 6 : 11), j % 2 ? gold : paper);
    }
    function beam(x, y, w, h = 14) {
      box(x, y, w, h, wood, ink, 3);
      box(x + 1, y + 1, w - 2, 3, gold);
      box(x + 3, y + h - 4, w - 6, 3, '#492439');
      for (const a of [x + 7, x + w - 7]) dot(a, y + h / 2, 2, gold);
    }
    function table(x, y, w) {
      for (const u of [x + 16, x + w - 16]) {
        box(u - 6, y, 12, 344 - y, ink);
        line(wood, 4, u - 3, y, u - 3, 340);
        box(u - 10, 335, 20, 9, ink);
        box(u - 9, 335, 18, 2, gold);
      }
      beam(x, y, w, 21);
      star(x + w / 2, y + 10, 8);
    }
    // Hands are world-space targets: a carried prop and its grip use one point
    // even when the shoulders dip, turn or pass behind the counter.
    function person(x, coat, dir = 1, { z = 1, y = 344, walk = 0, look = 0, reach, far, style = 0, bend = 0, hat } = {}) {
      const step = floor(walk / 32),
        phase = walk / 32 - step,
        stride = sin(PI * phase),
        swing = cos((walk * PI) / 32);
      const h = 4 * stride * stride - bend,
        skin = [peach, '#c97750', '#ffcc8c', '#99513a'][style % 4];
      dot(x, y - 1, 40 * z, '#130e284d', null, 5 * z);
      at(
        x,
        y,
        () => {
          for (let i = 0; i < 2; i++) {
            const fixed = i === abs(step % 2),
              dx = fixed ? 16 - 32 * phase : mix(-16, 48, ease(phase, 0, 1)) - 32 * phase;
            const u = dx / z,
              v = fixed ? 0 : -14 * stride,
              boot = i ? dark : '#362237';
            line(boot, 14, 0, -59 - h, u * 0.44 + 6 - v * 0.72, -32 + v * 0.4, u, v - 9);
            at(u, v, () => {
              path('M-8-22H7L8-11Q22-10 21 0H-9Z', boot);
              box(-8, -19, 16, 3, '#c08651');
              box(-9, -3, 30, 3, dark);
            });
          }
          const sx = bend * 0.6,
            sy = -108 - h;
          function arm(target, near) {
            const [u, v] = target ? [((target[0] - x) * dir) / z, (target[1] - y) / z] : [sx + 8 + swing * (near ? 21 : -21), sy + 48];
            const elbow = [mix(sx, u, 0.47) - 7, mix(sy, v, 0.55) + 13];
            line(ink, 19, sx, sy, ...elbow, u, v);
            line(near ? coat : blue, 13, sx, sy, ...elbow, u, v);
            dot(u, v, 10, ink);
            dot(u, v, 8, skin);
            dot(u - 2, v - 3, 3, paper);
          }
          if (far) arm(far, false);
          at(sx, -h, () => {
            path('M-16-118Q-31-110-26-79L-38-48Q-6-37 26-50L20-105L11-118Z', coat, ink, 3);
            path('M-17-113Q-25-86-8-51L-36-49Q-21-89-25-99Z', '#1d162e60');
            line(gold, 2, -33, -52, 2, -49, 21, -54, 16, -102);
            line(ink, 6, -24, -74, 17, -74);
            star(10, -74, 8);
            at(
              0,
              -128,
              () => {
                dot(-12, -14, 21, dark);
                if (style % 2) dot(-25, -30, 14, ink, gold);
                path('M-20-24Q2-46 21-26L25-11L32-5L25-2Q25 14 4 11L-9 18L-20 0Z', skin, ink, 2.6);
                path('M-25-25Q-11-42 19-32L24-23Q-8-19 0-7Q-13-12-7 4L-27 12L-21 4L-33 6Z', dark);
                dot(16, -10, 3.6, dark);
                dot(17, -11, 1.25, paper);
                dot(12, -2, 5, '#c24a4199', null, 2.5);
                dot(-5, 1, 3, gold);
                path('M13 5Q18 7 21 3', null, rust, 1.7);
                if (hat === 'chef') {
                  path('M-23-19L-25-39C-48-53-30-74-15-64C-11-88 23-80 20-64C47-69 45-36 26-39L22-21Z', paper, ink, 3);
                  line(wood, 2, -22, -31, 20, -34);
                  star(0, -49, 9, red);
                } else if (hat === 'band') {
                  path('M-30-17Q-24-53 13-40L24-24L-10-18Z', ink);
                  line(gold, 8, -26, -20, 20, -25);
                  line(coat, 4, -26, -20, 20, -25);
                } else if (style % 3 === 0) {
                  path('M-32-22Q-38-51 0-48Q21-48 25-31L40-25L6-25Z', coat, ink, 3);
                  path('M-30-31Q-14-49 9-42Q-16-40-30-31', gold);
                  line(gold, 3, -29, -24, 23, -31);
                  star(6, -31, 9);
                } else if (style % 3 === 1) {
                  path('M-29-27Q-26-55 10-45L23-29L39-26L38-22L-32-20Z', ink, ink);
                  line(gold, 5, -29, -29, 20, -31);
                  star(11, -31, 8);
                } else {
                  path('M-28-19Q-18-43 15-32M-25-22L-42-34L-36-17Z', coat, gold, 3);
                  dot(-6, -34, 5, gold);
                }
                if (hat === 'lens') {
                  dot(17, -8, 10, '#92dbd631', gold);
                  line(gold, 2, -2, -9, 8, -10);
                }
              },
              1,
              look,
            );
            path('M-18-121L-65-109L-52-104L-60-94Q-27-99-8-114Z', coat === red ? teal : red, ink);
            path('M-23-122Q-3-114 16-121L20-108Q-5-99-25-111Z', coat === red ? teal : red, ink);
            line(gold, 2, -21, -118, -9, -114, 14, -117);
          });
          arm(reach, true);
        },
        z * dir,
        0,
        z,
      );
    }
    const tools = {
      c,
      night,
      foot,
      ink,
      dark,
      red,
      rust,
      gold,
      paper,
      teal,
      jade,
      blue,
      wood,
      peach,
      mix,
      ease,
      at,
      path,
      box,
      dot,
      line,
      gradient,
      glow,
      star,
      seal,
      glint,
      beam,
      table,
      person,
    };
    const { draw, still, place, back, front } = scene(tools);
    let seed = place * 271 + (foot ? 319 : 180);
    function rand(n) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return (seed / 4294967296) * n;
    }
    const side = place % 2 ? 1 : -1;
    function horizon() {
      const sky = night
        ? ['#15162f', '#353967', '#895678', '#ffa979']
        : foot
          ? ['#52527e', '#c47776', '#ffc477', '#ffe7ae']
          : ['#608f9b', '#ffd199', '#ffedbf', '#eea572'];
      box(-1260, -105, 2520, 445, gradient(-75, 304, ...sky));
      const sx = side * (155 + ((place * 39) % 315)),
        sy = 88 + ((place * 15) % 63);
      glow(sx, sy, 164, night ? '#ffeda952' : '#fff7bc');
      dot(sx, sy, 41, paper);
      if (night) dot(sx + 15, sy - 10, 38, '#393564');
      for (let i = 0; i < 220; i++) {
        const x = rand(2460) - 1230,
          y = rand(305) - 99;
        if (night || foot) star(x, y, rand(3.5) + 0.5, '#ffde9ac4');
        if (i % 6 === 0) dot(x, y + 60, rand(124) + 20, night ? '#b9bfd20e' : '#fff7cc43', null, rand(4) + 0.7);
      }
      for (let layer = 0; layer < 3; layer++) {
        const hue = (night ? ['#524668', '#3a3254', '#28263f'] : ['#cb8580', '#945766', '#55394f'])[layer];
        for (let x = -1260; x < 1260;) {
          const w = 19 + rand(52),
            y = 202 + layer * 31 + rand(48) - min(75, abs(x) * 0.095);
          box(x, y, w, 312 - y, hue);
          path(`M${x - 2} ${y}l${w * 0.54} ${-rand(39) - 5}L${x + w + 2} ${y}Z`, hue);
          for (let a = 5; a < w - 4; a += 10) for (let v = y + 6; v < 298; v += 14) if (rand(4) > 1) box(x + a, v, 3, 7, rand(3) > 2 ? gold : '#ffca8159');
          x += w - 1;
        }
      }
      box(-1260, 289, 2520, 55, gradient(289, 344, night ? blue : teal, night ? '#755071' : '#dd8463'));
      for (let i = 0; i < 540; i++) box(rand(2490) - 1250, rand(38) + 289, rand(37), 1.5, '#ffcb8b80');
      for (const d of [-1, 1])
        at(
          d * (474 + ((place * 31) % 114)),
          270,
          () => {
            box(-60, -152, 120, 172, ink);
            box(-52, -151, 100, 162, night ? blue : '#824549');
            path('M-73-145Q-60-220 0-220T73-145Z', teal, ink, 4);
            for (let j = -2; j <= 2; j++) path(`M0-218Q${j * 26}-202 ${j * 23}-146`, null, gold, 1.6);
            beam(-76, -151, 152);
            line(ink, 6, 0, -245, 0, -220);
            dot(0, -241, 6, gold);
            for (let j = -2; j <= 2; j++) {
              box(j * 21 - 4, -126, 9, 111, ink);
              box(j * 21 - 3, -119, 6, 88, gold);
            }
            if (d === side) {
              dot(0, -96, 40, ink, gold);
              dot(0, -96, 32, paper);
              line(ink, 4, -15, -105, 0, -96, 12, -117);
              star(0, -96, 8, red);
            } else
              at(
                0,
                -213,
                () => {
                  line(ink, 10, 0, 13, 0, -27);
                  box(-46, -38, 88, 16, wood, ink);
                  box(11, -43, 44, 26, gold, ink);
                  box(45, -46, 12, 32, teal, ink);
                },
                1,
                -0.33,
              );
            for (const y of [-56, -44, 2]) beam(-68, y, 136, 10);
          },
          d * (0.8 + (place % 4) * 0.095),
          0,
          0.8 + (place % 4) * 0.095,
        );
      // A band of reflected light keeps the figures legible against the rooftops.
      box(-435, 125, 870, 208, gradient(125, 333, '#ffdc9200', night ? '#cb879552' : '#ffe7ad94', '#ffd98e33'));
      for (let x = -1250; x < 1250; x += 31) {
        box(x, 286, 6, 39, ink);
        dot(x + 3, 303, 6, ink);
        box(x, 286, 2, 32, gold);
      }
      beam(-1260, 281, 2520, 9);
      box(-1260, 322, 2520, 22, night ? '#bc7c68' : '#ffcc87');
      for (let x = -1260; x < 1260; x += 49) line(wood, 1.5, x, 323, x * 1.056, 344);
      for (let i = 0; i < 7; i++) {
        const x = rand(1060) - 530,
          y = 40 + rand(139);
        path(`M${x} ${y}q6-6 12 2q4-9 12-7`, null, night ? '#ffe8a58a' : '#703a47aa', 1.8);
      }
      if ([1, 4, 5, 6, 7, 8, 9, 16, 18].includes(place)) {
        for (const d of [-1, 1])
          at(
            0,
            0,
            () => {
              path('M377 70Q540 171 830 35T1260 0', null, ink, 3);
              for (let j = 0; j < 15; j++) {
                const u = j / 15,
                  x = 377 + 326 * u + 127 * u * u,
                  y = 70 + 202 * u - 237 * u * u;
                path(`M${x} ${y}l21 ${12 - 26 * u} -5 34Z`, [red, teal, gold][j % 3], ink, 1.5);
              }
            },
            d,
            0,
            1,
          );
      }
      back?.();
    }
    function shelves(x) {
      box(x, -105, 281, 449, ink);
      for (let y = 11; y < 345; y += 66) {
        for (let u = x + 5; u < x + 257; u += 14) {
          const h = 26 + rand(34);
          box(u, y - h, 12, h, [rust, teal, wood, blue][floor(rand(4))]);
          for (const v of [5, 10, h - 6]) box(u + 1, y - h + v, 10, 2, gold);
        }
        beam(x, y, 278, 10);
      }
    }
    function frame() {
      const oak = night ? '#25223c' : '#44263a';
      box(-1260, 344, 2520, 181, gradient(344, 426, oak, dark));
      beam(-1260, 344, 2520, 14);
      for (let x = -1260; x < 1260; x += 72) {
        path(`M${x} 367q36 72 72 0`, null, '#c7894f', 2);
        star(x, 373, 10, gold);
      }
      for (const d of [-1, 1])
        at(
          0,
          0,
          () => {
            for (let x = 322; x < 1260; x += 347) {
              box(x, -105, 54, 450, oak);
              box(x + 6, -105, 19, 442, night ? blue : wood);
              line(gold, 2, x + 5, 0, x + 5, 342);
              for (const y of [8, 19, 277, 288, 319, 327]) beam(x - 7, y, 68, 9);
              seal(x + 27, 126, 21, ink);
              line(gold, 1.5, x + 27, 148, x + 27, 260);
              path(`M${x} 95V-110H${x + 350}V105Q${x + 280}-79 ${x + 54} 36L${x + 52} 95Z`, ink);
              path(`M${x + 52} 44Q${x + 283}-74 ${x + 347} 115`, null, gold, 2);
              for (let i = 0; i < 11; i++) {
                const u = x + 90 + 21 * i,
                  y = 31 + 28 * sin(i * 0.32);
                line(ink, 2, u - 21, y - 9 * cos(i * 0.32), u, y);
                glow(u, y + 6, 18);
                dot(u, y + 6, 4, paper);
              }
            }
            if ([10, 11, 13, 14, 17].includes(place)) for (const x of [723, 1070]) shelves(x);
            if ([2, 3, 15].includes(place)) {
              for (let i = 0; i < 17; i++) {
                const x = rand(274) + 117,
                  y = rand(33) - 10;
                at(x, y, () => path('M0-21Q29-10 6 35Q-15 10 0-21', i % 3 ? teal : ink), rand(0.63) + 0.6, rand(2.5) - 1);
                if (i % 2) dot(x, y + 16, 6, i % 4 === 1 ? gold : red);
              }
            }
            const h = (place % 3) * 15;
            path(`M322 ${126 + h}Q308 22 143 -4H-1V-105H334V${126 + h}Z`, oak);
            path(`M315 ${106 + h}Q284 12 140 4`, null, gold, 2);
            line(ink, 3, 276, 1, 276, 65 + h);
            dot(276, 72 + h, 9, ink);
            at(276, 75 + h, () => {
              path('M-19 3L0-9L19 3L11 35L0 47L-11 35Z', ink, gold);
              box(-8, 6, 16, 26, paper);
              line(wood, 2, 0, 4, 0, 32);
              glow(0, 18, 63);
            });
            for (let i = 0; i < 57; i++) {
              const x = 297 + rand(270),
                y = 357 - rand(68);
              line(ink, 2, x + 31, 363, x, y);
              at(x, y, () => path('M0 0Q-25-2-21-27Q0-22 0 0', i % 4 ? ink : teal), 0.5 + rand(0.8), rand(1.5) - 0.42);
              if (i % 4 === 0) dot(x, y, 4, i % 8 ? red : gold);
            }
          },
          d,
          0,
          1,
        );
      // A linen tooth sits on the stationary glass rather than in the redraw loop.
      const tile = document.createElement('canvas');
      tile.width = tile.height = 101;
      const tc = tile.getContext('2d'),
        grain = tc.createImageData(101, 101);
      for (let i = 0; i < grain.data.length; i += 4) {
        grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = rand(2) < 1 ? 255 : 0;
        grain.data[i + 3] = rand(9);
      }
      tc.putImageData(grain, 0, 0);
      box(-1260, -105, 2520, 630, c.createPattern(tile, 'repeat'));
      front?.();
    }
    function action(t) {
      // In the wings a travelling figure exits through the jamb, never across
      // the open window on the other side. The sill hides the edge of the mat.
      c.save();
      c.beginPath();
      c.rect(-340, 0, 680, 346);
      c.clip();
      draw(t);
      c.restore();
    }
    return { back: horizon, front: frame, draw: action, still, bounds: () => [-342, 0, 342, 348] };
  };
}
