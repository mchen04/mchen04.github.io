import {
  $,
  all,
  alpha,
  attr,
  breeze,
  chimney,
  circle,
  cos,
  ellipse,
  gleam,
  glow,
  group,
  keys,
  lightSource,
  line,
  path,
  peak,
  pennants,
  pi,
  pulse,
  rad,
  series,
  sin,
  smooth,
  stroke,
  tau,
  tx,
} from './drawing.js';

const honey = '#ffd288',
  white = '#fff4ce',
  rim = 'var(--glint)';
const layer = (p, before) => attr(group(p, '', before), { class: 'illumination' });
const wind = (n, value) => n.style.setProperty('--wind', value);

function crossing(root) {
  const bridge = layer($(root, '.crossing'));
  const party = all(root, '.party>g').map((figure, i) => {
    const walker = group(bridge);
    const coat = group(walker, `translate(${[8, 22, 40][i]} 0)`);
    coat.append(figure.cloneNode(true));
    const legs = line(walker, '', figure.getAttribute('fill'), 1.5);
    $(coat, '.stride').remove();
    line(walker, `M2.4 ${[14, 16, 15][i]}v5`, rim, 0.85);
    return { walker, legs };
  });
  return (t) =>
    party.forEach(({ walker, legs }, i) => {
      const x = 1680 + (t % 32) * 5.7 - [0, 14, 32][i];
      // Both ends of the walk are behind stone. The bridge itself ends at the tower.
      alpha(walker, x >= 1699 && x <= 1756 ? 1 : 0);
      if (x < 1699 || x > 1756) return;
      const phase = x / 3.4 + i * 0.15;
      const bob = 0.4 * Math.abs(sin(pi * phase));
      tx(walker, x, 698 - bob);
      const foot = (k) => {
        const f = (phase + k) % 2,
          swing = Math.max(0, f - 1);
        const dx = (0.5 - f + 2 * smooth(swing)) * 3.4;
        return `M${k * 2 - 1} 24L${dx} ${29.8 + bob - 1.7 * sin(pi * swing)}`;
      };
      stroke(legs, foot(0) + foot(1));
    });
}

function air(root, sky, city) {
  const haze = group(sky);
  path(haze, 'M-232 5Q-196 1-133 1Q-64-12-29-4Q5-12 64-5Q109-2 157-3L225 1Q95 10 23 7Q-72 9-116 5Z', 'var(--cloud)');
  line(haze, 'M-224 6Q-164 2-108 4M-78 6Q-20 10 40 6M77 6L191 2M-123 13L43 12M86-10L135-9', white, 2);
  const smoke = layer($(root, '.crossing'));
  const plumes = [
    [1566, 559, 143, 1, 0.02],
    [1612, 585, 117, 0.86, 0.372],
    [1660, 599, 97, 0.72, 0.795],
    [1490, 802, 70, 0.56, 0.58],
  ].map((args) => chimney(smoke, ...args, 16));
  const flags = pennants(root, 16);
  const roof = group(city);
  line(roof, 'M1528 700L1584 648H1666M1539 703H1701', honey, 2.35);
  alpha(glow(roof, 1592, 707, 107, 26), 0.4);
  const beacons = [1862, 1958, 2126].map((x) => glow(city, x, 241, 56, 56));
  const rail = group(city);
  glow(rail, 0, 0, 88, 22);
  line(rail, 'M-22-3H22', white, 2.6);
  const ship = layer($(root, '.airship svg'));
  line(ship, 'M10 16Q36-6 84 7', rim, 1.4);
  alpha(glow(ship, 60, 42, 26, 9), 0.37);
  const edge = line(ship, 'M10 16Q36-6 84 7M14 23Q50 43 100 23', white, 2.7);
  const flag = $(root, '.pl-flag');
  return (t) => {
    const beat = t % 16,
      q = ((t + 5) % 32) / 32,
      x = 1516 + 736 * q;
    tx(haze, x, 548 + 6 * sin(q * tau), 0, 0.76, 0.68 + 0.28 * breeze(t, 16, x, 540));
    alpha(haze, 0.3 * pulse(q, 0, 0.22, 0.8, 1));
    alpha(roof, 0.57 * pulse(beat, 2.12, 3.26, 4.6, 7.08));
    beacons.forEach((n, i) => alpha(n, 0.14 + 0.6 * pulse(beat - 3.2 - i * 0.45, 0, 0.32, 0.55, 1.86)));
    alpha(rail, pulse(beat, 3.17, 3.45, 4.75, 5.56));
    tx(rail, 1862 + 264 * Math.min(1, Math.max(0, (beat - 3.4) / 1.1)), 274);
    alpha(edge, 0.85 * peak(3058 - 16 * ((t + 62) % 160), 1880, 158));
    for (const draw of plumes) draw(t);
    flags(t);
    const gust = breeze(t, 16, 1646, 835);
    wind(flag, `matrix(${0.98 - 0.46 * gust},${gust * (-0.18 + 0.16 * sin(tau * t * 1.25))},0,1,0,0)`);
    return peak(x, 1880, 204);
  };
}

function angler(root) {
  const rod = layer($(root, '.pl-bite').parentNode);
  const pole = line(rod, '', '#efb46c', 1.8),
    thread = line(rod, '', rim, 0.95);
  const float = group(rod);
  attr(ellipse(float, 0, 0, 9, 1.8, 'none'), { stroke: rim, opacity: 0.53 });
  path(float, 'M-3-3Q0-8 3-3L0 3Z', '#a8574a');
  return (t) => {
    const a =
      rad *
      keys(t, [
        [0, 0],
        [3.1, 0],
        [3.5, -9],
        [4, 5],
        [4.6, -5],
        [5.6, 0],
        [7.2, 0],
        [7.5, -14],
        [8, 4],
        [8.7, 0],
      ]);
    const x = -10 - 50 * cos(a) + 38 * sin(a),
      y = -14 - 50 * sin(a) - 38 * cos(a);
    const g = breeze(t, 16, 2000, 850),
      fx = -60 + 0.23 * (x + 60) + 2 * g,
      fy = 2 + sin((t * tau) / 2) + a * 10;
    stroke(pole, `M-8-13L${x} ${y}`);
    stroke(thread, `M${x} ${y}Q${x + 6 * g} -22 ${fx} ${fy}`);
    tx(float, fx, fy);
  };
}

function hull(boat, water, lag) {
  const body = boat.firstElementChild,
    trim = layer(body);
  const flag = $(body, '.mast-flag'),
    k = lag ? 0.57 : 0.83;
  const x = lag ? 1950 : 1740,
    y = lag ? 839 : 858;
  alpha(line(trim, 'M4-10Q8-45 29-67M37-78Q79-41 68-12M4-2Q35 3 72-5', rim, 1.9), 0.73);
  const silk = path(trim, 'M37-77L37-8L43-10Q58-36 37-77ZM29-65V-10L21-11Q15-28 29-65Z', rim);
  const flash = group(trim);
  alpha(glow(flash, 35, -27, 69, 56), 0.7);
  line(flash, lag ? 'M4-11Q8-45 29-67' : 'M37-79Q80-42 68-12', white, 3);
  const wake = series(6, (j) => {
    const n = line(water, `M${-31.5 + j * 3.5} 0h${63 - j * 7}`, '#3f334a', j % 2 ? 2 : 3);
    alpha(n, 0.46 - 0.06 * j);
    return n;
  });
  return (t) => {
    const gust = breeze(t, 16, x, 800);
    alpha(silk, 0.16 + 0.15 * gust);
    wind(flag, `rotate(${6 * sin(tau * t * 1.5 + lag)}deg) scale(${0.67 + 0.39 * gust})`);
    alpha(flash, peak(t, lag ? 6.93 : 7.48, 0.53));
    wake.forEach((n, j) =>
      tx(
        n,
        x + k * 37 + sin((tau * t) / 4 - j * 0.8 + lag) * (j + 1),
        y + k * (11 + 4 * j) + 1.8 * sin((tau * (t - lag)) / 4),
        0,
        k,
      ),
    );
  };
}

function bay(root, water) {
  const wakes = all(root, '.pl-ebb');
  const sails = all(root, '.pl-swell').map((n, i) => hull(n, water, 0.5 * i));
  const glitter = series(4, (i) => line(water, '', white, 1.25 + i * 0.39));
  const shoal = glow(water, 1899, 778, 96, 185);
  const lights = [
    [1800, 759, 29, 125],
    [1616, 778, 84, 80],
    [2168, 778, 98, 80],
    [0, 872, 26, 65],
    [0, 821, 30, 45],
  ].map(([x, y, w, h], i) => {
    const n = line(water, '', i === 4 ? white : honey, 1.8);
    return (t, center = x, strength = 0.46) => {
      const gust = breeze(t, 16, center, y);
      let marks = '';
      for (let j = 0; j < 11; j++) {
        const q = j / 11,
          u = (t / 4 - q) * tau + i + j * 0.18,
          length = w * (0.35 + 0.56 * q) * (0.68 + 0.3 * sin(2 * u));
        const dx = q * (sin(u) * w * 0.38 + gust * 10);
        marks += `M${center + dx - length / 2} ${y + q * h + sin(u + 2) * 1.4}h${length}`;
      }
      stroke(n, marks);
      alpha(n, strength);
    };
  });
  const skips = [
    [1930, 800, 6.9],
    [1812, 818, 7.4],
  ].map(([x, y, at]) => [glow(water, x, y, 89, 20), at]);
  return (t, veil, lamp, answer, hit) => {
    alpha(shoal, 0.115 + 0.048 * cos((t * tau) / 8));
    wakes.forEach((n, i) => {
      const g = breeze(t, 16, [1640, 1800, 1930, 2090, 2160][i], 800),
        u = (t * tau) / 8 - i * 1.32;
      wind(n, `translate(${sin(u) * (7 + 8 * g)}px,${cos(2 * u) * 1.3}px)`);
    });
    // Batch the small highlights into four ink weights instead of animating 88 nodes.
    glitter.forEach((n, i) => {
      let cuts = '';
      for (let j = i; j < 88; j += 4) {
        const q = (j * 0.618) % 1,
          y = 646 + q * 289,
          x = 1880 + sin(j * 37) * (8 + q * 117);
        if (y < 766 && x < 1851) continue;
        const u = (t * tau) / 4 - q * 17 + j,
          b = sin(u),
          w = (6 + q * 38) * (0.45 + 0.2 * b);
        cuts += `M${x - w / 2 + b * (2 + breeze(t, 16, x, y) * q * 12)} ${y + 1.4 * cos(u * 0.5 + j)}h${w}`;
      }
      stroke(n, cuts);
      alpha(n, (0.28 + 0.1 * sin((t * tau) / 2 + i)) * (1 - 0.44 * veil));
    });
    lights[0](t);
    lights[1](t);
    lights[2](t);
    lights[3](t, lamp, 0.43 + 0.34 * answer);
    lights[4](t, hit?.[0], hit && hit[1] > 677 && hit[0] > 1526 && hit[0] < 2104 ? 0.56 : 0);
    for (const [pool, at] of skips) alpha(pool, 0.73 * pulse(t, at - 0.04, at, at + 0.1, at + 1.55));
    for (const draw of sails) draw(t);
  };
}

// The orrery moves to the opposite edge on a phone. Resolve its centre in
// harbour units when the layout changes, not against a fixed desktop endpoint.
function route(root) {
  let last;
  const face = $(root, '.orrery'),
    front = $(root, '.front'),
    near = $(root, '.layer.near');
  const resize = new ResizeObserver(() => {
    const box = front.getBoundingClientRect(),
      dial = face.getBoundingClientRect();
    const unit = near.getBoundingClientRect().height / 1000;
    const x =
      1600 -
      Number(getComputedStyle(near).getPropertyValue('--shift')) +
      (dial.x + dial.width / 2 - box.x - box.width / 2) / unit;
    const y = 1000 + (dial.y + (dial.height * 158) / 300 - box.bottom - box.height * 0.02) / unit;
    if (!dial.width) {
      last = [];
      return;
    }
    last =
      x > 1600
        ? [[8.5, 10.72, [1659, 835, 1764, 698, 2018, 796, x, y]]]
        : [
            [8.5, 9.12, [1659, 835, 1590, 730, 1465, 745, 1380, 838]],
            [9.12, 9.7, [1380, 838, 1320, 864, 1240, 864, 1190, 838]],
            [9.7, 10.2, [1190, 838, 1139, 861, 1090, 861, 1040, 838]],
            [10.2, 10.72, [1040, 838, 1000, 790, 965, 775, x, y]],
          ];
  });
  for (const element of [front, face, near]) resize.observe(element);
  const drop = [
    [5.5, 6.9, [2173, 123, 2080, -50, 1950, 280, 1930, 800]],
    [6.9, 7.4, [1930, 800, 1893, 735, 1853, 735, 1812, 818]],
    [7.4, 7.94, [1812, 818, 1775, 765, 1725, 770, 1660, 834]],
  ];
  return (t) => {
    for (const [a, b, d] of t < 8.5 ? drop : last || []) {
      if (t < a || t > b) continue;
      const f = (t - a) / (b - a),
        u = a === 5.5 ? f * (1 + 0.63 * (1 - f)) : f,
        q = 1 - u;
      return [0, 1].map(
        (i) => d[i] * q * q * q + 3 * d[2 + i] * q * q * u + 3 * d[4 + i] * q * u * u + d[6 + i] * u * u * u,
      );
    }
  };
}

function signal(root, sky, city, foreground) {
  const trace = route(root);
  const arch = line(city, 'M1824 408C1855 270 2017 272 2046 405', rim, 3.4);
  const rimLight = glow(city, 0, 276, 73, 36);
  const edges = group(city);
  glow(edges, 1850, 599, 40, 124);
  glow(edges, 2042, 584, 61, 90);
  const shell = line(city, 'M1990 207Q1994 168 2039 161M2041 163Q2050 187 2044 213M1984 214H2106', white, 2.8);
  const dial = $(root, '.orrery');
  const dialLight = layer(dial, dial.firstChild);
  glow(dialLight, 150, 162, 147, 147);
  const sparks = series(5, (i) => {
    const node = group(sky);
    if (i) {
      alpha(glow(node, 0, 0, 14, 14), 0.38);
      circle(node, 0, 0, (5 - i) * 1.56, white);
    } else {
      alpha(glow(node, 0, 0, 88, 88), 0.6);
      node.classList.add('travelling-light');
      const star = gleam(node);
      attr($(star, 'path'), { stroke: 'var(--outline)', 'stroke-width': 3.2 });
    }
    return node;
  });
  const lantern = layer($(root, '.pl-level'));
  const flare = glow(lantern, 0, 12, 63, 68),
    star = gleam(lantern);
  const edge = line(foreground, 'M1638 823H1654M1652 826L1651 831M1653 837L1655 858', honey, 1.2);
  const paving = glow(foreground, 1646, 872, 34, 6);
  const bulbs = all(root, '.bulbs ellipse').map((n) => {
    const x = +n.getAttribute('cx');
    return [glow(foreground, x, +n.getAttribute('cy'), 26, 26), x];
  });
  return (t, answer) => {
    alpha(dialLight, 0.09 + 0.3 * pulse(t, 10.38, 10.83, 11.13, 13.6));
    alpha(flare, 0.25 + 0.49 * answer);
    tx(star, 0, 12, 20 * answer, 0.48 * answer);
    alpha(edge, 0.5 + 0.4 * answer);
    alpha(paving, 0.43 + 0.49 * answer);
    for (const [pool, x] of bulbs) alpha(pool, 0.24 + (x < 1450 ? 0.58 * peak(t, 9.12 + (1380 - x) / 315, 0.39) : 0));
    const hit = trace(t);
    const [x, y] = hit || [0, 0];
    alpha(shell, peak(x, 2048, 85) * peak(y, 198, 100));
    alpha(arch, 0.75 * peak(y, 288, 92) * peak(x, 1990, 180));
    alpha(edges, 0.51 * peak(y, 587, 93) * peak(x, 1930, 91));
    tx(rimLight, x);
    alpha(rimLight, 0.73 * peak(y, 277, 108));
    sparks.forEach((n, i) => {
      const point = trace(t - 0.031 * i);
      if (!point) return alpha(n, 0);
      // Change depth in open air, never while the arch intersects the trail.
      const parent = point[1] < 655 ? sky : foreground;
      if (n.parentNode !== parent) parent.append(n);
      tx(n, ...point, t * 75, i ? 1 : t < 6.9 ? 0.84 : 0.64);
      alpha(n, i ? 0.9 - 0.12 * i : pulse(t, 5.45, 5.63, 10.53, 10.72));
    });
    return hit;
  };
}

export function harbor(root) {
  const mid = $(root, 'svg.mid .shift');
  lightSource(mid, 'var(--smoke)');
  const sky = layer(mid, mid.firstChild),
    city = layer(mid);
  const water = layer($(root, '.surface-light')),
    quay = layer($(root, '.quay-light'));
  alpha(
    line(
      city,
      'M1843 692V545M1838 540V447M1835 440V362M1848 352C1891 277 1996 289 2031 367M2049 413Q2067 524 2049 605M2049 618L2038 691',
      rim,
      2.6,
    ),
    0.6,
  );
  for (const [x, y, w, h] of [
    [1800, 329, 64, 64],
    [1800, 725, 43, 50],
    [1617, 726, 108, 52],
    [2172, 631, 103, 50],
  ]) {
    alpha(glow(city, x, y, w, h), 0.15);
  }
  const walk = crossing(root),
    clouds = air(root, sky, city),
    fish = angler(root);
  const spark = signal(root, sky, city, quay),
    ripples = bay(root, water);
  return (time) => {
    const t = time % 16,
      answer = pulse(t, 7.52, 7.91, 8.5, 10.26);
    walk(time);
    fish(t);
    const veil = clouds(time),
      hit = spark(t, answer);
    const a =
      keys(t, [
        [0, 0],
        [6.8, 0],
        [7.7, -84],
        [8.3, -66],
        [8.9, -84],
        [9.6, -70],
        [11, 0],
      ]) * rad;
    ripples(t, veil, 1651 + 15 * cos(a) - 5 * sin(a), answer, hit);
  };
}
