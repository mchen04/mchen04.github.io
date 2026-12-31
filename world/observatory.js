import { $, all, abs, alpha, attr, circle, clamp, cos, ellipse, group, keys, line, pi, pulse, sin, smooth, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, blink } from './banners.js';

function observatory(stage) {
  const climb = stop($(stage, '.pl-climb')),
    trail = $(stage, '.pl-road'),
    length = trail.getTotalLength();
  const lamps = all(stage, '.pl-post');
  const ridge = lamps[0].parentNode.parentNode;
  const foot = (n) => trail.getPointAtLength(clamp(n, 0, length));
  const g = group(climb);
  while (climb.firstChild !== g) g.append(climb.firstChild);
  const boots = $(g, '.pl-boots');
  const hold = group(g),
    shoe = line(climb, '', '#0f0d18', 2.75);
  boots.setAttribute('stroke-linecap', 'round');
  const smile = circle(g, 3, -25.5, 0.79, '#ffe4a5');
  const wrist = line(g, '', '#0f0d18', 2.8);
  [...all(g, 'circle').slice(0, 2), $(g, '.pl-glass')].forEach((n) => hold.append(n));
  // Keep the lantern and its glow together, passing behind the roadside lamp standards.
  climb.parentNode.insertBefore(climb, ridge);
  climb.insertBefore(boots, g);
  const glow = group(g, '', g.firstChild);
  Array.from(hold.children)
    .slice(0, 2)
    .forEach((n) => glow.append(n));
  line(g, 'M-3-28Q1-32 4-28', '#d9b18c', 0.88);
  const radiance = ellipse(climb, 0, 0, 14, 2, 'url(#flare)');
  alpha(radiance, 0.45);
  const posts = lamps.map((n, i) => {
    stop(n);
    const x = [1255, 1107, 1271, 1200][i],
      y = [522, 452, 396, 348][i];
    return { n, x, y };
  });
  const comet = $(stage, '.pl-comet');
  const nucleus = ellipse(comet, 0, 0, 31, 28, 'url(#flare)'),
    tail = all(comet, 'path');
  const glass = $(stage, '.pl-glint');
  const wash = circle(glass.parentNode, 0, 0, 41, 'url(#flare)');
  const astronomer = stop($(stage, '.pl-astronomer')),
    hand = astronomer.lastElementChild;
  const dome = group(astronomer);
  dome.append(astronomer.firstElementChild);

  return (t) => {
    let dist = (t / 20) * length;
    const look = pulse(t, 5.61, 6.13, 7.31, 7.95),
      a = t / 20;
    dist -= look * 9;
    const p = foot(dist),
      k = 1.29 - 0.49 * a,
      w = length / 70,
      step = dist / w;
    const left = foot(dist - 9),
      right = foot(dist + 9),
      dx = right.x - left.x,
      dy = right.y - left.y;
    const f = clamp(dx * 0.092, -1, 1),
      face = f < 0 ? -1 : 1,
      up = abs(dy) * 0.1,
      rr = sin(pi * step),
      lift = rr * rr * 1.58;
    // Read both contacts before moving the climber: getPointAtLength forces layout after a pose change.
    const leg = (j) => {
      const s = (((step + j) % 2) + 2) % 2,
        offset = s < 1 ? 0.5 - s : -0.5 + smooth(s - 1),
        z = s > 1 ? sin(pi * (s - 1)) : 0;
      const pos = foot(dist + offset * w);
      const xp = (pos.x - p.x) / k,
        yp = (pos.y - p.y) / k - 2.8 * z - 0.76;
      return `M${j ? 1.6 : -1.6} ${-lift - 5}Q${xp * 0.5 + face * 2.1} ${-3.45 - lift - 1.7 * z} ${xp} ${yp}l${face * 1.4} 0`;
    };
    const first = leg(0), second = leg(1);
    tx(climb, p.x, p.y, 0, k);
    const bend = 4.1 + 1.54 * sin(step * pi) + up * 3.95 - 6.6 * look;
    tx(g, 0, -lift, bend * face, face, 1);
    alpha(climb, pulse(t, 0.04, 0.83, 19.24, 19.98));
    stroke(boots, first);
    stroke(shoe, second);
    const sway = sin(pi * step - 0.53),
      hx = 10.6 + 2.43 * sway,
      hy = -17.8 + cos(step * pi) * 1.6 - 3.6 * look;
    transform(hold, `translate(${hx - 9} ${hy + 16}) rotate(${8 * sway - bend} 9 -16)`);
    transform(glow, hold.getAttribute('transform'));
    stroke(wrist, `M2-18L6 ${hy - 2}L${hx} ${hy}`);
    attr(smile, { cy: -25.54 - 1.45 * look, ry: 0.75 * blink(t, 7.92, 15.54) });
    alpha(hold, 0.9 + 0.1 * sin(((41 * tau) / 20) * t));
    posts.forEach(({ n, x, y }) => {
      const r = Math.hypot(p.x - x, p.y - y) + (1 - pulse(t, 0, 0.72, 19.45, 20)) * 178;
      tx(n, 0, 0, 0, 1 + 1.56 * Math.exp(-Math.pow((r - 8) / 32, 2)));
      alpha(n, 0.46 + 0.34 * Math.exp(-0.015 * r));
    });
    alpha(nucleus, 0.34 + 0.28 * sin(((8 * tau) / 20) * t));
    stroke(
      tail[0],
      `M0-7Q-60 ${-13 + sin(((10 * tau) / 20) * t) * 3}-186 ${-3 + 7 * sin(((9 * tau) / 20) * t)}Q-60 ${11 + 3 * cos(((10 * tau) / 20) * t)} 0 7Z`,
    );
    alpha(wash, 0.67 * pulse(t, 6.39, 6.99, 7.14, 7.76) + 0.79 * pulse(t, 7.91, 8.54, 8.68, 9.64));
    const x = keys(t, [
      [0, -64],
      [2.9, -3],
      [4.2, -3],
      [6.48, 1.6],
      [8.91, 2.7],
      [12.83, 66],
      [20, 66],
    ]);
    const see = pulse(t, 5.14, 6.67, 8.66, 9.34);
    tx(astronomer, x, -0.86 * sin(x * 0.38) ** 2);
    transform(dome, `rotate(${5.61 * see} 0 0)`);
    stroke(hand, `M5-12L${12 + see * 2} ${-14 - 9 * see}`);
  };
}

export const animate = banner(observatory, 20);
