import {
  $,
  all,
  abs,
  alpha,
  attr,
  breeze,
  chimney,
  clamp,
  cos,
  ellipse,
  gleam,
  glow,
  group,
  lightSource,
  line,
  mix,
  path,
  peak,
  pennants,
  pi,
  pulse,
  rad,
  series,
  sin,
  smooth,
  stop,
  stroke,
  tau,
  transform,
  tx,
} from './drawing.js';

const honey = '#ffd288',
  white = '#fff4ce',
  ink = '#120e19';

// Distance is measured on the terrace. Keep one ankle on its stone until
// the other boot lands, including the short steps at either end of a run.
function walk(a, b, t) {
  const span = abs(b.x - a.x),
    count = Math.round(span / 23),
    stride = span / count;
  const u = clamp((t - a.to) / (b.from - a.to)) * count;
  const j = Math.min(count - 1, Math.floor(u)),
    v = u - j;
  const roll = j === 0 ? v * v * (2 - v) : j === count - 1 ? 1 - (1 - v) ** 2 * (1 + v) : v;
  const center = (j + roll) * stride,
    lift = sin(pi * v) ** 2;
  const anchor = (k) =>
    k < 0 ? -5 : k === 0 ? 5 : k === count - 1 ? span - 5 : k === count ? span + 5 : (k + 0.5) * stride;
  const feet = [
    [anchor(j) - center, 0],
    [mix(anchor(j - 1), anchor(j + 1), smooth(v)) - center, 5.7 * lift],
  ];
  if (j % 2) feet.reverse();
  return { x: a.x + Math.sign(b.x - a.x) * center, feet, rise: 2.25 * lift, sway: sin(pi * u) };
}

function lamps(behind, front, times) {
  const stops = new Map();
  for (const [x, t] of times) {
    if (!stops.has(x)) stops.set(x, []);
    stops.get(x).push(t);
  }
  return Array.from(stops, ([x, visits]) => {
    const wash = group(behind, `translate(${x} 0)`);
    alpha(glow(wash, 0, 446, 124, 117), 0.64);
    alpha(glow(wash, 0, 446, 72, 75), 0.61);
    alpha(glow(wash, 0, 526, 102, 13), 0.57);
    alpha(glow(wash, 0, 584, 114, 9), 0.8);
    alpha(glow(wash, 0, 586, 42, 4), 0.34);
    alpha(line(wash, 'M-42 525.6H43', white, 2.4), 0.71);
    alpha(path(wash, 'M-8 456L-71 525H-12ZM8 456L72 525H12Z', honey), 0.07);
    for (const j of [-3, -2, -1, 1, 2, 3]) {
      alpha(line(wash, `M${j * 20 + 2} 537v29M${j * 20} 579l-7 9`, honey, 1.65), 0.4 - 0.086 * abs(j));
    }
    const brass = group(behind, `translate(${x} 0)`);
    alpha(glow(brass, 0, 447, 34, 50), 0.32);
    alpha(glow(brass, 0, 521, 42, 11), 0.35);
    const glass = group(front, `translate(${x} 446)`);
    const pane = path(glass, 'M-9-10H9L6 8H-6Z', '#613948');
    const flame = group(glass);
    glow(flame, 0, -2, 20, 23);
    path(flame, 'M-4 6Q-6 2 0-8Q6 1 4 6Z', '#fff4cf');
    alpha(line(flame, 'M-8 10H8M-4 16L-5 65M-17 80V139M20 141L39 138', honey, 1.35), 0.64);
    alpha(glow(flame, 0, 75, 38, 10), 0.5);
    line(glass, 'M-18 141H18M-25 143H22', '#171320', 2.5);
    const star = gleam(glass);
    return {
      x,
      brass,
      update(t) {
        let hot = 0,
          flash = 0;
        for (const s of visits) {
          const u = ((t - s + 36.08) % 36) - 0.08;
          hot = Math.max(hot, pulse(u, -0.08, 0.21, 2.6, 13.3));
          flash = Math.max(flash, pulse(u, -0.05, 0.18, 0.27, 1.03));
        }
        const lux = (0.27 + 0.7 * hot) * (0.96 + 0.028 * sin(tau * t * 2 + x) + 0.012 * cos(tau * t * 3.25 + x * 0.8));
        alpha(wash, lux);
        alpha(pane, 0.65 * (1 - hot));
        alpha(flame, lux);
        tx(star, 0, 0, 35 * flash, 1.24 * flash);
        alpha(star, 0.91 * flash);
        return lux;
      },
    };
  });
}

function traveller(stage, fixtures, street) {
  const visits = JSON.parse(fixtures.dataset.round);
  visits.push({ ...visits[0], from: 34.4, to: 36, t: 36.8 });
  const person = stop($(stage, '.pl-evening')),
    coat = stop($(person, '.pl-face'));
  const taper = stop($(person, '.pl-pole')),
    scarf = stop($(person, '.pl-scarf'));
  const cap = stop($(person, '.pl-cap')),
    arm = stop($(person, '.pl-doff'));
  const cat = $(stage, '.pl-gaze').parentNode;
  const light = group(stage, '', person);
  const pool = glow(light, 0, 0, 44, 8),
    floor = glow(light, 0, 0, 52, 8);
  const eyes = glow(light, 988, 494, 39, 45),
    reflected = glow(light, 0, 0, 65, 80);
  const shadow = ellipse(light, 0, 586, 23, 3, '#0e0c16');
  alpha(shadow, 0.68);
  const boots = stop($(coat, '.pl-stand'));
  $(coat, '.pl-walk').remove();
  person.prepend(boots, taper.parentNode);
  const feet = all(boots, 'path').map((leg) => {
    const rim = line(boots, '', honey, 1.1);
    const shade = line(boots, '', ink, 3);
    attr(leg, { class: 'sole', 'stroke-width': 6.4, 'stroke-linecap': 'round' });
    boots.append(leg);
    return { leg, rim, shade };
  });
  const wick = glow(taper, 0, -83, 24, 28);
  const hand = coat.lastElementChild,
    sleeve = hand.previousElementSibling;
  const left = line(coat, 'M-9-77Q-14-52-17-24M-9-94Q-13-101-2-105', '#ffbf7d', 1.65);
  const right = line(coat, 'M8-79Q14-52 17-24M9-80Q13-75 14-72M-6-80V-84', honey, 1.55);
  const stripe = line(scarf, 'M-7-2H7', '#ffae68', 1.8);
  const catEdge = line($(cat, '.pl-gaze'), 'M-11-36L-6-33M2-36L1-29M9-8L3-20', white, 1.3);
  return (t) => {
    const i = visits.findLastIndex((stop) => stop.from <= t);
    const a = visits[Math.max(i, 0)],
      b = visits[Math.max(i, 0) + 1];
    const {
      x,
      feet: pose,
      rise,
      sway,
    } = b && t > a.to
      ? walk(a, b, t)
      : {
          x: a.x,
          feet: [
            [-5, 0],
            [5, 0],
          ],
          rise: 0,
          sway: 0,
        };
    const facing = 2 * pulse(t, 1.44, 1.71, 17.8, 18.1) - 1,
      dir = facing < 0 ? -1 : 1;
    const tending = pulse(t - a.t, -0.7, -0.08, 0.28, 0.85),
      nod = pulse(t, 18.72, 19.29, 20.1, 20.6);
    let power = 0.06,
      dx = 0;
    for (const lamp of street) {
      const intensity = lamp.update(t) * peak(x, lamp.x, 123);
      if (intensity > power) {
        power = intensity;
        dx = lamp.x - x;
      }
    }
    tx(person, x, 586);
    attr(shadow, { cx: x - dx * 0.26, rx: 23 + abs(dx) * 0.24 });
    tx(boots, 0, 0, 0, dir, 1);
    feet.forEach(({ leg, rim, shade }, j) => {
      const [foot, h] = pose[j];
      stroke(
        leg,
        `M${foot * 0.12} ${-34 - rise}L${0.54 * foot + 2 + h * 0.9} ${-18 - h * 0.52 - rise * 0.36}L${foot} ${-3.2 - h}h6.85`,
      );
      stroke(shade, `M${foot}-1l${-2 - dx * dir * 0.43} 4`);
      alpha(shade, 0.76 * (1 - h / 2));
      stroke(rim, `M${foot + 3} ${-4.5 - h}h4`);
      alpha(rim, power * 0.76);
    });
    const lift = rise + 0.53 * sin((tau * t) / 4),
      lean = tending * 1.86 + sway * 1.15 + nod * 2.6;
    const width = 0.83 + 0.17 * abs(facing);
    transform(coat, `translate(0 ${-lift}) scale(${dir * width} 1) rotate(${lean} 0 -36)`);
    alpha(left, power * (dx * dir < 0 ? 1 : 0.46));
    alpha(right, power * (dx * dir < 0 ? 0.32 : 0.86));
    const tip = pulse(t, 19.07, 19.4, 19.9, 20.2);
    transform(cap, `translate(${7 * tip} ${-9 * tip}) rotate(${16 * tip} 0 -92)`);
    const salute = pulse(t, 18.7, 19.2, 20, 20.6);
    // The hand follows the moving brim, while the shoulder stays in the coat.
    const brimX = 13 * cos(16 * tip * rad) + 7 * tip,
      brimY = -92 + 13 * sin(16 * tip * rad) - 9 * tip;
    stroke(
      arm.firstElementChild,
      `M-7-74L${mix(-13, 1, salute)} ${-54 - 26 * salute}L${mix(-5 + sway * 4, brimX, salute)} ${mix(-44, brimY, salute)}`,
    );
    // Solve both ends of the pole in street space. It passes behind the face
    // on a turn; the flame, four units above its base, meets the glass at 446.
    const gx = 13 * facing,
      gy = -56 - lift,
      angle = (-24 + sway * 2.45) * facing * rad;
    const ex = mix(gx + 84 * sin(angle), 34 * dir, tending),
      ey = mix(gy - 84 * cos(angle), -140, tending);
    tx(taper.parentNode, gx, gy, Math.atan2(ex - gx, gy - ey) / rad, 1, Math.hypot(ex - gx, ey - gy) / 84);
    const handX = (gx / (dir * width)) * cos(lean * rad) - 20 * sin(lean * rad),
      handY = -36 - (gx / (dir * width)) * sin(lean * rad) - 20 * cos(lean * rad);
    attr(hand, { cx: handX, cy: handY });
    stroke(sleeve, `M5-73L${handX} ${handY}`);
    alpha(wick, 0.55 + 0.25 * tending);
    for (const lamp of street) alpha(lamp.brass, peak(lamp.x, x + ex, 43));
    tx(pool, x + ex, 526);
    alpha(pool, 0.37);
    tx(floor, x + ex, 585);
    alpha(floor, 0.34);
    tx(reflected, x, 532);
    alpha(reflected, 0.19 * power);
    const pass = peak(x + ex, 988, 85);
    alpha(eyes, 0.25 * pass);
    alpha(catEdge, 0.7 * pass);
    const gust = breeze(t, 36, x, 505),
      flutter = t * tau * 1.25 - x * 0.038;
    const tail = 27 + 14 * gust,
      end = 4 + 5 * sin(flutter - 0.66) * (0.4 + gust) - 8 * gust;
    tx(scarf, 0, -80 - lift);
    stroke(
      scarf.firstElementChild,
      `M-9-3H9Q18 ${10 + 5 * sin(flutter)} ${tail - 6} ${end - 1}l-3 7 11 3Q19 ${16 + 4 * sin(flutter)} 5 5H-8Z`,
    );
    alpha(stripe, 0.42 + 0.43 * power);
  };
}

function skyline(stage) {
  const district = $(stage, '.district');
  const flags = pennants(stage, 36);
  for (const flag of all(stage, '.pl-pennant')) {
    flag.style.animation = 'none';
    flag.style.transform = 'var(--wind)';
  }
  // Let neighbouring rooms wake together, using the first window of each building.
  const rooms = all(district, '.pl-rooms')
    .map((node) => ({ node, point: node.getPointAtLength(0) }))
    .map(({ node, point: { x, y } }) => {
      const start = (x * 0.71 + y * 0.11) % 36;
      const light = glow(district, x + 2, y + 2, 12, 13);
      return (t) => {
        const u = (t - start + 36) % 36;
        alpha(node, 0.09 + 0.91 * pulse(u, 0, 0.34, 21, 22));
        alpha(light, 0.32 * pulse(u, 0, 0.34, 0.5, 4));
      };
    });
  const smoke = group(district);
  alpha(smoke, 0.52);
  const plumes = all(district, '.pl-stack')
    .map((node) => node.getBBox())
    .filter(({ y }) => y < 430)
    .map(({ x, y, width }) => chimney(smoke, x + width / 2, y, 42 + (x % 19), 0.4, x % 1, 36));
  const star = glow(district, 1108, 112, 66, 52);
  const bells = group(stage, '', $(stage, '.pl-lamp'));
  const arch = line(bells, 'M1479 326C1458 250 1368 250 1338 336', honey, 1.7);
  const windows = [458, 393, 334].map((y) => glow(bells, 1500, y, 24, 43));
  const sills = [1459, 1396, 1285].map((x) => glow(bells, x, 229, 48, 29));
  const signal = glow(bells, 1500, 244, 41, 41);
  const swish = stop($(stage, '.pl-swish'));
  const flight = stop($(stage, '.pl-voyage'));
  const roost = $(stage, '.pl-roost');
  stage.insertBefore(roost, district.nextElementSibling);
  const leaves = [
    [715, 461, 5],
    [391, 472, 24],
    [1674, 456, 16],
    [714, 464, 5.44],
  ].map(([x, y, delay]) => {
    const leaf = path(stage, 'M-6 0Q-1-6 6-1Q0 4-6 0Z', honey);
    return (t) => {
      const u = ((t - delay + 36) % 36) / 8.4,
        v = tau * u,
        g = breeze(t, 36, x + 340 * u, y);
      alpha(leaf, 0.87 * pulse(u, 0, 0.1, 0.8, 1));
      if (u < 1)
        tx(
          leaf,
          x + 340 * u + (8 + 7 * g) * sin(2 * v),
          y - (21 + 12 * g) * sin(v * 0.75) + 28 * u + 6 * sin(v * 4),
          v * 106 + 24 * g,
          cos(v * 5 + g),
          1,
        );
    };
  });
  return (t, time) => {
    const u = ((time + 60) % 144) / 144;
    tx(flight, -700 + 3200 * u, 13 * cos(tau * u));
    flags(time);
    rooms.forEach((draw) => draw(t));
    plumes.forEach((draw) => draw(t));
    transform(swish, `rotate(${-2 - 9 * cos((tau * t) / 4) + 3 * sin((tau * t) / 1.8)} 9 -3)`);
    alpha(signal, 0.58 * pulse(t, 16.21, 16.92, 17.5, 21.3));
    alpha(star, 0.37 * peak(t, 19.35, 0.96));
    alpha(arch, 0.67 * pulse(t, 16.21, 16.92, 17.5, 21.3));
    windows.forEach((n, i) => alpha(n, 0.67 * peak(t, 16.24 + i * 0.2, 0.49)));
    sills.forEach((n, i) => alpha(n, 0.54 * pulse(t - 0.45 * i, 17.5, 17.8, 18.64, 21)));
    for (const draw of leaves) draw(t);
  };
}

export function animate(root) {
  const stage = $(root, 'svg'),
    fixtures = $(stage, '.fixtures');
  lightSource(stage, '#e8c1be');
  for (const flash of all(stage, '.pl-pass,.pl-spark')) flash.remove();
  const sky = skyline(stage);
  const floor = group(stage, '', $(stage, '.pl-gaze').parentNode);
  path(floor, 'M0 578H2400V594H0Z', '#271d30');
  alpha(line(floor, series(60, (i) => `M${i * 40} 578l-6 12`).join(''), '#150e1d', 1.2), 0.46);
  alpha(line(floor, 'M0 590H2400', '#936154', 1.2), 0.33);
  // The rail catches the light behind the traveller; the bases hide their boots.
  stage.append(fixtures);
  // Remove the baked halo but keep the posts, so the light can fall and flare.
  for (const halo of all(stage, 'pattern circle[fill="url(#lamplight)"]')) halo.remove();
  const street = lamps(floor, fixtures, JSON.parse(fixtures.dataset.lamps));
  const step = traveller(stage, fixtures, street);
  return (time) => {
    sky(time % 36, time);
    step(time % 36);
  };
}
