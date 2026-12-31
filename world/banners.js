import { $, all, alpha, circle, clamp, cos, ellipse, group, line, path, pi, pulse, series, sin, smooth, stroke, tau, transform, tx } from './drawing.js';

export const brass = '#cd9350',
  lamp = '#ffd98a',
  rim = '#ffe2a6',
  sugar = '#fff8e6';
export const blink = (t, ...times) => 1 - 0.94 * Math.max(...times.map((x) => pulse(t, x - 0.09, x, x + 0.053, x + 0.18)));

export function motePool(p, n, paint) {
  return series(n, (i) => ellipse(p, 0, 0, i % 2 ? 1.25 : 1.7, i % 2 ? 3.4 : 1.9, paint[i % paint.length]));
}
export function spray(d, bits, speed = 1) {
  bits.forEach((e, i) => {
    const u = clamp((d - 0.014 * i) / (0.34 + 0.069 * (i % 4)));
    tx(e, (i % 2 ? 1 : -1) * u * (15 + i * 3.8) * speed, -sin(pi * u) * (12 + (i % 5) * 6) + u * 8, -60 + i * 22);
    alpha(e, pulse(u, 0, 0.08, 0.35, 1));
  });
}
export function pose(person, look = 1) {
  const c = $(person, 'circle'),
    ink = c.getAttribute('fill'),
    head = group(person);
  head.append(c);
  const eye = circle(head, look * 3.5, -36.8, 0.93, rim);
  path(head, look > 0 ? 'M5-38L7.5-35L4-34Z' : 'M-5-38L-7.5-35L-4-34Z', ink);
  line(head, `M${3.2 * look}-41L${5.1 * look}-40`, brass, 0.79);
  return (t, a, blinkAt = 0) => {
    transform(head, `rotate(${a} 0 -30)`);
    alpha(eye, 0.92 * blink(t, blinkAt));
  };
}
// A silhouette already on the street: split its joined legs and keep the lead foot in ground space.
export function gait(g, loops = false) {
  const figure = g.firstElementChild,
    boots = $(figure, '.pl-boots');
  const nearLeg = line(figure, '', boots.getAttribute('stroke'), 3.8);
  const eye = pose(figure);
  const arm = line(figure, '', boots.getAttribute('stroke'), 2.9);
  const coat = $(figure, 'path');
  const spec = figure.getAttribute('transform').match(/scale\(([\d.]+)/);
  const k = spec ? +spec[1] : 1;
  return (t, d, move = 1) => {
    const dist = d / k,
      w = loops ? 360 / k / Math.round(360 / k / 24) / 2 : 12,
      b = dist / w,
      bob = Math.pow(sin(b * pi), 2) * 1.65 * move;
    tx(g, 0, -bob);
    [boots, nearLeg].forEach((l, i) => {
      const f = (((b + i) % 2) + 2) % 2;
      const v = f < 1 ? 1 - f * 2 : -1 + 2 * smooth(f - 1);
      const z = f > 1 ? sin((f - 1) * pi) : 0,
        ex = v * w * 0.5 * move + (i ? 1 : -1) * 2.65 * (1 - move),
        ey = bob / k - 1 - 3.5 * move * z;
      stroke(l, `M${i ? 2 : -2} -12Q${ex * 0.43 + 2.7 * z} -6 ${ex} ${ey}h2`);
    });
    stroke(arm, `M-2-28l${-6 * move * cos(pi * b)} 10`);
    eye(t, -2 + 3 * sin(t * tau * 0.5), 5.6);
    tx(coat, 0, 0, move * sin(pi * b) * 1.66);
  };
}

export function banner(prepare, period) {
  return (root, night) => {
    const stage = $(root, 'svg');
    const draw = prepare(stage, night ? '#14111c' : '#251f2c');
    all(stage, '.pl-pennant').forEach((n, i) => {
      n.style.animationDuration = 1.17 + 0.105 * (i % 6) + 's';
      n.style.animationDelay = -0.21 * i + 's';
    });
    return (time) => draw(time % period);
  };
}
