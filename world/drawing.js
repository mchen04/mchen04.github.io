export const $ = (root, selector) => root.querySelector(selector);
export const all = (root, selector) => Array.from(root.querySelectorAll(selector));
export const series = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
export const { sin, cos, abs, PI: pi } = Math;
export const tau = 2 * pi,
  rad = pi / 180;
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const mix = (a, b, p) => a + (b - a) * p;
export const smooth = (t) => t * t * (3 - 2 * t);
export const ramp = (v, a, b) => smooth(clamp((v - a) / (b - a)));
export const pulse = (v, a, b, c, d) => ramp(v, a, b) * ramp(v, d, c);
export const peak = (v, center, radius) => smooth(clamp(1 - abs(v - center) / radius));
export function keys(t, poses) {
  for (let i = 1; i < poses.length; i++) {
    const [end, to] = poses[i];
    const [start, from] = poses[i - 1];
    if (t <= end) return mix(from, to, ramp(t, start, end));
  }
  return poses.at(-1)[1];
}

// A resting pose can last hundreds of frames. Rewriting even an identical path asks SVG to parse it again.
function set(node, key, value) {
  const text = String(value);
  if (node.getAttribute(key) !== text) node.setAttribute(key, text);
}
export function attr(node, values) {
  for (const key in values) set(node, key, values[key]);
  return node;
}
export function svg(parent, tag, values, before = null) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  parent.insertBefore(el, before);
  return attr(el, values);
}
export const group = (p, transform = '', before) => svg(p, 'g', transform ? { transform } : {}, before);
export const path = (p, d, fill, stroke = 'none', w = 1) =>
  svg(p, 'path', {
    d,
    fill,
    stroke,
    'stroke-width': w,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
export const line = (p, d, ink, w) => path(p, d, 'none', ink, w);
export const circle = (p, cx, cy, r, fill) => svg(p, 'circle', { cx, cy, r, fill });
export const ellipse = (p, cx, cy, rx, ry, fill) => svg(p, 'ellipse', { cx, cy, rx, ry, fill });
export const stroke = (p, d) => set(p, 'd', d);
export const alpha = (n, a) => set(n, 'opacity', clamp(a));
export const transform = (n, value) => set(n, 'transform', value);
export function tx(n, x = 0, y = 0, r = 0, sx = 1, sy = sx) {
  transform(n, `translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`);
}

// A pose driven by a contact point replaces the CSS animation, including its local pivot.
export function stop(n) {
  n.style.animation = 'none';
  n.style.transformOrigin = '0 0';
  n.removeAttribute('transform');
  return n;
}

export const glow = (p, x, y, w, h) => ellipse(p, x, y, w, h, 'url(#amber)');
export function lightSource(root, smoke) {
  const defs = svg(root, 'defs');
  gradient(defs, 'amber', '#ffd288');
  gradient(defs, 'vapor', smoke);
}
function gradient(defs, id, color) {
  const gradient = svg(defs, 'radialGradient', { id });
  for (const [offset, opacity] of [
    [0, 1],
    [0.16, 0.86],
    [0.37, 0.54],
    [0.63, 0.22],
    [0.83, 0.05],
    [1, 0],
  ]) {
    svg(gradient, 'stop', { offset, 'stop-color': color, 'stop-opacity': opacity });
  }
}
export function gleam(p) {
  const star = group(p);
  alpha(glow(star, 0, 0, 54, 54), 0.68);
  path(star, 'M0-26L3-3 22 0 3 3 0 26-3 3-22 0-3-3Z', '#fff9dd');
  circle(star, 0, 0, 3.4, '#fff');
  return star;
}

// One pressure front passes the rooftops first, then the cloth and the water.
export function breeze(t, period, x, y) {
  const u = ((t - x / 236 - y / 1050) * 2 * tau) / period;
  return 0.18 + 0.66 * (0.5 + 0.5 * sin(u + 0.15 * sin(2 * u))) ** 3 + 0.16 * (0.5 + 0.5 * sin(2.5 * u + 0.5));
}

// Smoke drifts farther as it cools. The same gust reaches the roof flags first.
export function chimney(parent, x, y, height, scale, seed, period) {
  const puffs = series(11, () => ellipse(parent, 0, 0, 1.54, 1.7, 'url(#vapor)'));
  return (t) => {
    const u = (t * tau * 4) / period + seed * 5,
      base = breeze(t, period, x, y),
      gust = breeze(t, period, x - 38, y - 54);
    const swell = 0.77 + 0.16 * sin(u + seed * 7) + 0.07 * cos(u * 2.5);
    puffs.forEach((n, j) => {
      const a = ((t * 2) / period + seed + j / 11) % 1,
        r = scale * (6 + 20 * a + 3 * sin(7 * a + seed + u));
      const dx = a * a * (0.31 + 0.44 * gust + 0.05 * seed) + a * (0.067 * sin(u - a * 6) + 0.04 * base);
      const dy = a * (0.9 + 0.07 * cos(u - a * 8) + 0.08 * base) * swell;
      tx(n, x + height * dx, y - height * dy, 0, r);
      alpha(n, 0.56 * (1 - a) * ramp(a, 0, 0.08) * (0.79 + 0.22 * cos(a * 18 - u * 2)));
    });
  };
}

export function pennants(root, period) {
  const flags = all(root, '.pl-pennant').map((node) => {
    const { x, y } = node.getPointAtLength(0);
    return { node, x, y };
  });
  return (time) => {
    for (const { node, x, y } of flags) {
      const gust = breeze(time, period, x, y),
        u = tau * (time * 2 - x / 272 - y / 400);
      node.style.setProperty(
        '--wind',
        `skewY(${sin(u) * (4 + 8 * gust)}deg) scaleX(${0.65 + 0.32 * gust + 0.04 * cos(u)})`,
      );
    }
  };
}
