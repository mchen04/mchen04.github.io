import {
  $,
  all,
  abs,
  alpha,
  attr,
  circle,
  clamp,
  cos,
  ellipse,
  group,
  keys,
  line,
  mix,
  path,
  pi,
  pulse,
  rad,
  ramp,
  series,
  sin,
  smooth,
  stop,
  stroke,
  tau,
  transform,
  tx,
} from './drawing.js';

const brass = '#cd9350',
  lamp = '#ffd98a',
  rim = '#ffe2a6',
  sugar = '#fff8e6';
const blink = (t, ...times) => 1 - 0.94 * Math.max(...times.map((x) => pulse(t, x - 0.09, x, x + 0.053, x + 0.18)));

function motePool(p, n, paint) {
  return series(n, (i) => ellipse(p, 0, 0, i % 2 ? 1.25 : 1.7, i % 2 ? 3.4 : 1.9, paint[i % paint.length]));
}
function spray(d, bits, speed = 1) {
  bits.forEach((e, i) => {
    const u = clamp((d - 0.014 * i) / (0.34 + 0.069 * (i % 4)));
    tx(e, (i % 2 ? 1 : -1) * u * (15 + i * 3.8) * speed, -sin(pi * u) * (12 + (i % 5) * 6) + u * 8, -60 + i * 22);
    alpha(e, pulse(u, 0, 0.08, 0.35, 1));
  });
}
function pose(person, look = 1) {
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
function gait(g, loops = false) {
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

function works(stage) {
  const hammer = stop($(stage, '.pl-hammer')),
    smith = hammer.parentNode,
    smithPose = smith.firstElementChild,
    head = pose(smithPose),
    spark = stop($(smith, '.pl-spark'));
  const shoulder = group(smith, '', smithPose);
  shoulder.append(smithPose);
  const anvil = group(smith, 'translate(9 -27)');
  const flash = circle(anvil, 0, 0, 35, 'url(#flare)'),
    sparks = motePool(anvil, 7, [lamp, '#ff9a4e', sugar]);
  const signal = stop($(stage, '.pl-arm')),
    lampLight = circle(signal, 14, 0, 28, 'url(#flare)');
  const crate = stop($(stage, '.pl-swing'));
  const drive = all(stage, '.pl-train')
    .filter((n) => n.querySelector('.pl-chuff'))
    .map((train) => {
      const engine = train.firstElementChild,
        head = ellipse(engine, 14, -38, 44, 26, 'url(#flare)'),
        bounce = group(engine);
      line(bounce, 'M-17-6H110M8-9H85', lamp, 1.45);
      const traces = all(engine, '.pl-chuff').map(stop);
      return [head, bounce, traces];
    });
  const windows = all(stage, '.pl-train')[0];
  const ref = windows.firstElementChild;
  const refD = ref.getAttribute('d');
  const trace = group(smith, '', hammer);
  const embers = ellipse(trace, 9, -25, 19, 4, 'url(#flare)');
  return (t) => {
    const d = t % 1.6,
      hit = pulse(d, 1.072, 1.129, 1.17, 1.52),
      wind = keys(d, [
        [0, 0],
        [0.16, 5],
        [0.76, -71],
        [0.89, -73],
        [1.07, -18],
        [1.123, 0],
        [1.22, -14],
        [1.42, 0],
        [1.6, 0],
      ]);
    const brace = keys(d, [
      [0, 0],
      [0.78, -3],
      [0.96, -2],
      [1.13, 5],
      [1.39, 0],
    ]);
    transform(shoulder, `rotate(${brace} -23 0)`);
    head(t, 5 + brace * 1.4 + 6 * sin((tau * d) / 1.6), 1.126);
    transform(hammer, `translate(${brace * 0.38} ${0.2 + abs(brace) * 0.15}) rotate(${wind} -21 -34)`);
    transform(spark, `translate(9 -26) scale(${0.46 + 1.35 * clamp((d - 1.12) / 0.32)}) translate(-9 26)`);
    alpha(spark, hit);
    alpha(flash, hit * 0.83);
    alpha(embers, 0.28 + hit * 0.64);
    spray(d - 1.122, sparks, 1.18);
    // The rail is in front, not the sparks. Release the signal only as the final coach clears it.
    const latch = keys(t, [
      [0, -44],
      [7.12, -44],
      [7.46, 6.5],
      [7.68, -3.8],
      [7.83, 1.4],
      [7.99, 0],
      [19.28, 0],
      [19.89, -48],
      [20.22, -41],
      [20.56, -44],
      [24, -44],
    ]);
    transform(signal, `rotate(${latch})`);
    alpha(lampLight, 0.21 + 0.68 * pulse(t, 7.16, 7.46, 7.84, 8.86));
    const pend = sin(((t - 0.18) * tau) / 6) * 2.65 + sin((t * tau) / 12) * 1.26 + 0.94 * sin((t * tau) / 3);
    transform(crate, `rotate(${pend} 205 -135)`);
    drive.forEach(([hl, b, traces]) => {
      alpha(hl, 0.33 + 0.23 * cos((t * tau * 28) / 24));
      tx(b, 0, sin((t * tau * 54) / 24) * 0.35);
      alpha(b, 0.45 + 0.34 * cos(((53 * tau) / 24) * t));
      traces.forEach((n, i) => {
        const u = (((t * 56) / 24 + i) % 4) / 4;
        tx(n, u * 190, 4 - u * 67 + sin(pi * u * 3 + i * 0.5) * 6, 8 * sin(pi * u), 0.34 + 2.12 * u, 0.37 + 1.51 * u);
        alpha(n, 0.87 * pulse(u, 0, 0.13, 0.18, 1));
      });
    });
    stroke(
      ref,
      refD.replace(
        /M([\d.]+) ([\d.]+)h([\d.]+)/g,
        (_, x, y, w) =>
          `M${+x + 7 * sin(((15 * tau) / 24) * t + y * 1.21)} ${+y + 1.3 * cos(((12 * tau) / 24) * t + y * 0.87)}h${w * (0.87 + 0.19 * sin(((14 * tau) / 24) * t + y * 0.39))}`,
      ),
    );
  };
}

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
    tx(climb, p.x, p.y, 0, k);
    const bend = 4.1 + 1.54 * sin(step * pi) + up * 3.95 - 6.6 * look;
    tx(g, 0, -lift, bend * face, face, 1);
    alpha(climb, pulse(t, 0.04, 0.83, 19.24, 19.98));
    // Sample each shoe separately along the original line rather than cutting a corner between key poses.
    [boots, shoe].forEach((l, j) => {
      const s = (((step + j) % 2) + 2) % 2,
        offset = s < 1 ? 0.5 - s : -0.5 + smooth(s - 1),
        z = s > 1 ? sin(pi * (s - 1)) : 0;
      const pos = foot(dist + offset * w);
      const xp = (pos.x - p.x) / k,
        yp = (pos.y - p.y) / k - 2.8 * z - 0.76;
      stroke(
        l,
        `M${j ? 1.6 : -1.6} ${-lift - 5}Q${xp * 0.5 + face * 2.1} ${-3.45 - lift - 1.7 * z} ${xp} ${yp}l${face * 1.4} 0`,
      );
      l.setAttribute('stroke-linecap', 'round');
    });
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

function market(stage) {
  const scene = stage.querySelector(':scope > g');
  const orange = stop($(stage, '.pl-orange')),
    catarm = stop($(stage, '.pl-paw')),
    tail = stop($(stage, '.pl-cattail')),
    catbody = tail.nextElementSibling;
  const paw = catarm.firstElementChild,
    cat = group(catbody.parentNode, '', catarm);
  cat.append(catbody);
  const eyes = [1245, 1251].map((x) => ellipse(cat, x, 564, 1.16, 0.93, lamp));
  const face = line(cat, 'M1242 565l-5 -2M1242 567l-6 1', brass, 1);
  const originalParent = orange.parentNode;
  const cast = group(orange.parentNode, '', orange),
    sh = ellipse(cast, 0, -0.7, 10, 1.9, '#614b66');
  alpha(sh, 0.56);
  // Turn the leaf with the fruit. Keep it on the near lane only after the paw makes contact.
  const floor = $(stage, '.pl-ground');
  originalParent.parentNode.insertBefore(floor, originalParent);
  const lead = stop($(stage, '.pl-tug')),
    child = lead.firstElementChild,
    head = pose(child),
    scarf = stop($(lead, '.pl-scarf'));
  const kites = all(stage, '.pl-kite').map((n) => {
    stop(n);
    const line = n.firstElementChild,
      body = n.lastElementChild,
      wing = $(n, '.pl-tail');
    stop(wing);
    const mount = group(n);
    mount.append(body);
    return { n, line, mount, wing };
  });
  const walkers = all(stage, '.pl-gait').map((n) => {
    stop(n);
    return gait(n);
  });
  const cross = stop($(stage, '.pl-cross'));

  return (t) => {
    const x = keys(t, [
      [0, -40],
      [0.89, -40],
      [1.59, -15],
      [2.3, 28],
      [4.74, 107],
      [5.36, 105],
      [9.02, 105],
      [9.66, 175],
      [10.37, 253],
      [12.64, 328],
      [18, 328],
    ]);
    let y = keys(t, [
      [0, -32],
      [1.32, -32],
      [1.77, -7],
      [1.98, -18],
      [2.18, -7],
      [2.34, -10],
      [2.49, -7],
      [9.1, -7],
      [9.36, 3],
      [10.07, 3],
      [10.39, -7],
      [18, -7],
    ]);
    if (t < 1.77) y = mix(-32, -7, clamp((t - 1.46) / 0.31) ** 2);
    const r = ((x + 40) * 180) / (pi * 9);
    tx(cast, x, -6 + ramp(t, 9.09, 9.44) * 6);
    alpha(cast, ramp(t, 1.31, 1.71) * 0.64);
    const follow = pulse(t, 2.57, 4.73, 9.21, 10.35),
      coil = pulse(t, 7.85, 8.8, 8.93, 9.29),
      tap = pulse(t, 8.84, 9.022, 9.15, 9.55),
      turn = pulse(t, 9.1, 9.72, 10.27, 11.4);
    const tilt = -7 * follow + 4 * coil + 6 * turn;
    transform(cat, `translate(${-4 * follow + 4 * turn} 0) rotate(${tilt} 1246 580)`);
    eyes.forEach((n, i) => {
      attr(n, {
        cx: 1246 + 5 * i - 3 * follow + 2.15 * turn,
        cy: 564 + 2.8 * follow,
        ry: blink(t, 4.77, 7.34, 9.31, 14.21),
      });
    });
    alpha(face, follow * 0.84);
    stroke(
      paw,
      `M${1240 - 5 * follow} ${573 + follow}Q1226 ${578 - 17 * coil} ${1231 - 6 * follow - 4.03 * tap + tap * ramp(t, 9.04, 9.32) * 7.4} ${579 - 15 * coil * (1 - tap) - 5 * follow}`,
    );
    stroke(
      tail.firstElementChild,
      `M${1238 - 4 * follow} 579C${1222 + 12 * follow} 582 ${1224 + 6 * follow} ${567 + 4 * coil} ${1227 + 5 * follow} 564 Q${1228 + 6 * follow} ${556 + 5 * coil} ${1220 + 5 * follow + sin(((11 * tau) / 18) * t) * (3 + 2 * follow)} ${555 + sin(((9 * tau) / 18) * t) * 3}`,
    );
    if (t > 8.93 && t < 9.9) {
      if (orange.parentNode !== scene) scene.append(orange);
    } else if (orange.parentNode === scene) originalParent.append(orange);
    const pos = t > 8.93 && t < 9.9 ? `translate(1108 588) ` : '';
    transform(orange, pos + `translate(${x} ${y - 9}) rotate(${r}) translate(0 9)`);
    const u = (t + 8.02) % 9,
      lean = keys(u, [
        [0, 0],
        [0.59, 4],
        [1.31, -2.3],
        [2.33, 2.1],
        [3.74, -0.63],
        [5.26, 1.11],
        [8.99, 0],
      ]);
    const a = lean * rad,
      px = 1188 + 26 * cos(a) + 57 * sin(a),
      py = 581 + 26 * sin(a) - 57 * cos(a);
    transform(lead, `rotate(${lean} 1188 581)`);
    head(t, -17 - 2 * lean + 30 * pulse(t, 4.3, 5, 9.24, 10.42), 9.28);
    const w = sin(((18 * tau) / 18) * t) * 4.6 + 2.2 * lean;
    stroke(
      scarf.firstElementChild,
      `M1194 535Q1167 ${546 + w} 1146 ${533 - w}Q1151 ${547 - w} 1162 ${546 - w}L1153 ${552 - w}Q1176 ${549 + w} 1194 541Z`,
    );
    kites.forEach(({ line, mount, wing }, i) => {
      const ex = [1040, 1630, 1262][i],
        ey = [189, 152, 126][i],
        ax = [965, 1642, px][i],
        ay = i === 2 ? py : 524;
      const s = (t + 9 - (ex - 600) / 640) % 9,
        force = keys(s, [
          [0, 0],
          [0.86, 1],
          [1.93, 0.32],
          [2.74, 0.71],
          [4.59, -0.42],
          [6.8, 0.23],
          [9, 0],
        ]);
      const dx = force * (31 + 7 * i) + 9 * sin((t * tau) / 4.5 + i * 0.9),
        dy = -force * 12 + 7 * sin((t * tau) / 3 + i * 0.66);
      const slack = 26 * (1 - force * 0.96);
      stroke(
        line,
        `M${ax} ${ay}Q${(ax + ex + dx) * 0.5 + slack} ${(ay + ey + dy) * 0.5 + slack * 1.8} ${ex + dx} ${ey + dy}`,
      );
      transform(mount, `translate(${dx} ${dy}) rotate(${6.5 * force + 3 * sin(((6 * tau) / 18) * t + i)} ${ex} ${ey})`);
      transform(wing, `rotate(${10 * sin(((10 * tau) / 18) * t + i) - force * 9} 0 35)`);
    });
    const q = (t + 4) % 18,
      travel = 372 * clamp(q / 14.5);
    tx(cross, travel, -13);
    alpha(cross, pulse(q, 0, 0.45, 14, 14.53));
    walkers.forEach((fn, i) => fn(t, travel - i * 4));
  };
}

function library(stage, dark) {
  const letter = stop($(stage, '.pl-letter')),
    pages = stop($(letter, '.pl-beat')),
    boat = stop($(stage, '.pl-surge')),
    arm = stop($(boat, '.pl-catch')),
    oar = stop($(boat, '.pl-oar')),
    rower = stop($(stage, '.pl-lean'));
  const head = $(boat, 'circle[cx="70"]'),
    shine = ellipse(boat, 70, -47, 12, 16, 'url(#flare)');
  const eye = circle(boat, 73, -48, 0.89, lamp);
  const cuff = circle(arm, 0, 0, 2.36, dark),
    sleeve = arm.firstElementChild;
  const throwLight = group(boat, '', boat.firstElementChild),
    drips = motePool(throwLight, 5, [rim, lamp]),
    plane = group(pages);
  plane.append(pages.children[1]);
  const centerline = pages.children[1];
  pages.append(centerline);
  const stepfolk = all(stage, '.pl-reader').map((g) => {
    stop(g);
    const pose = stop($(g, '.pl-step')),
      body = pose.firstElementChild,
      legs = $(body, '.pl-boots');
    const face = body.firstElementChild;
    const gaze = circle(body, 3.7, -36, 0.98, lamp),
      hand = line(body, '', dark, 2.67);
    const place = ellipse(g, 0, 0, 10, 1.7, '#251f2c');
    alpha(place, 0.32);
    return { g, pose, legs, face, gaze, body, hand, place };
  });
  const splash = group(boat.parentNode, '', boat),
    trace = series(7, (i) => line(splash, 'M-40 0H40', i % 2 ? rim : dark, i % 2 ? 1.87 : 3.8));
  const wave = group(boat.parentNode);
  attr(ellipse(wave, 0, 0, 26, 5, 'none'), { 'stroke-width': 1.7, stroke: rim });
  const corner = path(pages, 'M18-13L22-8L14-8Z', '#fff8e6');
  const sleeveLight = line(arm, '', rim, 1.33),
    sleeveRim = line(boat, 'M69-55Q77-53 76-47', brass, 1.23);
  return (t) => {
    const u = t % 4,
      gl = keys(u, [
        [0, -8],
        [1, 22],
        [2.4, 8],
        [4, -8],
      ]),
      lift = keys(u, [
        [0, 0],
        [1, -2],
        [2.4, 1],
        [4, 0],
      ]),
      roll = keys(u, [
        [0, 0.5],
        [1, -1.2],
        [2.4, 0.6],
        [4, 0.5],
      ]),
      take = pulse(t, 7.61, 9.43, 10.47, 12.43),
      read = pulse(t, 9.54, 10.63, 12.46, 13.48),
      accept = pulse(t, 9.49, 9.79, 9.86, 10.5);
    tx(boat, gl, lift + accept * 1.35, roll + 0.45 * accept);
    const a = keys(u, [
      [0, -13],
      [0.32, -11],
      [1.09, 15],
      [1.68, 12],
      [2.47, -7],
      [3.44, -18],
      [4, -13],
    ]);
    transform(oar, `rotate(${a} 38 -30)`);
    transform(rower, `rotate(${5 - 12 * pulse(u, 0, 1.07, 1.22, 3.88) + 2.5 * accept} 52 -10)`);
    tx(throwLight, 50 + 16 * cos(a * rad), 12);
    spray(u - 1.13, drips, 0.47);
    tx(wave, gl + 70 - 34 * clamp((u - 0.61) / 2.27), 17, 0, 0.33 + clamp((u - 0.74) / 2.6) * 1.6);
    alpha(wave, pulse(u, 0.74, 1.17, 1.6, 3.36));
    trace.forEach((s, i) => {
      tx(
        s,
        gl + 86 + sin(((8 * tau) / 16) * t + i) * 13,
        7 + i * 3.4 + sin(i * 1.34 + (t * tau * 6) / 16),
        0,
        1.97 - i * 0.175 + 0.18 * sin(i + ((15 * tau) / 16) * t),
        1,
      );
      alpha(s, 0.35 - i * 0.032);
    });
    const handX = 90 + 5.3 * take + 1.8 * accept - 4 * read,
      handY = -21 - 27 * take + 2.71 * accept - 17.4 * read;
    stroke(sleeve, `M73-38Q78 ${-25 - 9 * take} ${handX} ${handY}`);
    tx(cuff, handX, handY);
    stroke(sleeveLight, `M73-40Q78 ${-27 - 9 * take} ${handX} ${handY - 1.86}`);
    alpha(sleeveLight, 0.18 + 0.55 * take + 0.28 * read);
    alpha(sleeveRim, 0.19 + 0.47 * take + 0.19 * accept);
    attr(head, { cx: 70 + 2.45 * take + 1.41 * read, cy: -48 - 1.6 * take + 1.97 * read });
    attr(eye, {
      cx: 73 + 2.7 * take + 1.61 * read,
      cy: -48 - 3.4 * take + 3.4 * read,
      ry: 0.89 * blink(t, 9.69, 12.58),
    });
    alpha(shine, 0.19 * read + 0.25 * accept);
    const x = 1440 + gl + handX * cos((roll + 0.45 * accept) * rad) - handY * sin((roll + 0.45 * accept) * rad),
      y =
        568 +
        lift +
        accept * 1.35 +
        handX * sin((roll + 0.45 * accept) * rad) +
        handY * cos((roll + 0.45 * accept) * rad);
    const caught = ramp(t, 8.31, 9.57),
      px = keys(t, [
        [0, 1206],
        [0.81, 1206],
        [1.64, 1288],
        [2.91, 1390],
        [4.39, 1326],
        [5.94, 1470],
        [7.33, 1432],
        [8.73, 1566],
        [9.55, 1553],
      ]),
      py = keys(t, [
        [0, 36],
        [0.84, 36],
        [1.74, 71],
        [3.27, 146],
        [4.53, 232],
        [5.91, 308],
        [7.4, 392],
        [8.76, 467],
        [9.57, 517],
      ]);
    const k = keys(t, [
      [0, 0.3],
      [0.8, 0.3],
      [1.86, 0.89],
      [3, 0.99],
      [7.82, 1],
      [9.55, 0.69],
      [12.62, 0.69],
      [13.85, 0.36],
    ]);
    const angle = keys(t, [
      [0, 0],
      [1.2, 14],
      [3, -22],
      [4.38, 20],
      [6, -22],
      [7.4, 18],
      [8.79, -12],
      [9.55, 6],
      [9.83, 12],
      [10.16, 1],
      [11.48, -7],
      [13.72, -11],
    ]);
    // Pin the lower fold, not the centre, to the moving hand. Let the far leaf settle a fraction later.
    alpha(letter, pulse(t, 0.82, 1.39, 12.53, 13.65));
    tx(
      letter,
      mix(px, x + 17.7 * k * sin(angle * rad), caught),
      mix(py, y - 17.7 * k * cos(angle * rad), caught),
      angle,
      k,
    );
    const flap = sin(((17 * tau) / 16) * t);
    tx(pages, 0, 0, 0, mix(0.78 + flap * 0.18, 0.94, caught), 1);
    tx(plane, 0, 0, 0, mix(0.82 + sin(((17 * tau) / 16) * t - 0.7) * 0.18, 1, caught), 1);
    alpha(corner, 0.47);
    const r = 1 - caught;
    stroke(centerline, `M-17-6L-6-2M-15 1L-7 4M6-3L${17 - r * 4} -7M6 4L${15 - r * 4} 1`);
    stepfolk.forEach(({ g, pose, legs, face, gaze, hand, place }, i) => {
      const start = i ? 0.27 : 0,
        v = t - start;
      const f = clamp((v - 1.81) / 4.46) - clamp((v - 10.87) / 3.49);
      const track = 7 * f,
        step = Math.min(6, Math.floor(track)),
        phase = track - step,
        k = i ? 0.79 : 1;
      const a = i ? 21 : 1,
        dist = i ? 70 : 65;
      const x = a + dist * f,
        y = 104 + 8 * clamp((track - 0.5) / 2, 0, 3),
        arc = 1.66 * sin(pi * phase) ** 2;
      alpha(g, pulse(v, 1.52, 2.13, 14.09, 14.73));
      tx(g, x - (i ? 91 : 66), y - 126);
      tx(pose, 0, -arc);
      const stepPoint = (n) => [a + ((n + 0.5) * dist) / 7, 104 + 8 * clamp(Math.floor((n + 1) / 2), 0, 3)];
      const leg = (j) => {
        const on = step % 2 !== j;
        const from = stepPoint(on ? step : step - 1),
          to = stepPoint(on ? step : step + 1);
        const fx = (mix(from[0], to[0], smooth(phase)) - x) / k,
          fy = (mix(from[1], to[1], ramp(phase, 0.45, 0.96)) - y + arc - 1.5) / k - (on ? 0 : 4 * sin(pi * phase));
        return `M${j ? 3 : -3} -12Q${fx * 0.48 + (on ? 0 : 3.4)} -8 ${fx} ${fy}h2`;
      };
      stroke(legs, leg(0) + leg(1));
      tx(place, i ? 91 : 66, 126);
      const watch = pulse(v, 4.19, 5.88, 9.38, 10.6);
      attr(face, { cx: 1.33 * watch, cy: -36 - 0.9 * watch });
      attr(gaze, { cy: -36 - 2.3 * watch, cx: 3.5 + watch });
      stroke(hand, `M1-27L${i ? 7 : 8} ${-18 - 6 * watch}`);
    });
  };
}

function tower(stage, dark) {
  const hop = stop($(stage, '.pl-hop')),
    arm = stop($(stage, '.pl-wave')),
    pair = hop.parentNode,
    big = hop.previousElementSibling,
    small = hop.firstElementChild,
    hold = arm.nextElementSibling;
  const scarf = stop($(pair, '.pl-flag')),
    bigLook = pose(big, -1),
    smallLook = pose(small, -1),
    smallLeg = $(small, '.pl-boots');
  pair.insertBefore(scarf, hop);
  const free = line(small, '', dark, 3.35);
  const clasp = circle(pair, 53, -46, 3.45, dark);
  const shadow = ellipse(pair, 72, 1, 19, 2.4, brass);
  const glint = circle(pair, 152, -187, 63, 'url(#flare)');
  const tide = $(stage, '.pl-tide'),
    tip = $(stage, '.pl-hail'),
    sailor = tip.previousElementSibling.previousElementSibling;
  const sailorFace = pose(sailor),
    band = tip.previousElementSibling;
  const wake = group(tide.parentNode, '', tide),
    etches = series(6, (i) => line(wake, 'M-10 0h20', i % 2 ? lamp : rim, 2.2));
  const riders = all(stage, '.pl-jog').map((n) => gait(stop(n), true));
  const legs = all(stage, '.pl-pedal');
  const flag = stop($(tide, '.pl-flag'));
  return (t) => {
    const h = keys(t, [
      [0, 0],
      [6.71, 0],
      [7.07, 4],
      [7.28, -14],
      [7.52, 3.5],
      [7.68, 0],
      [7.93, 3],
      [8.15, -9],
      [8.36, 2.66],
      [8.59, 0],
      [12, 0],
    ]);
    const lift = Math.max(-h, 0),
      sq = Math.max(0, h),
      excite = pulse(t, 6.26, 7.02, 8.54, 9.55);
    tx(hop, 0, h - sq, 0, 1, 1 - 0.017 * sq);
    alpha(shadow, 0.46 - lift * 0.022);
    attr(shadow, { rx: 18 - 0.4 * lift });
    stroke(
      smallLeg,
      `M-4-12Q${-5 - 1.1 * sq}-7 ${-6 - lift * 0.11} -1M3-12Q${6 + 0.32 * lift - 0.95 * sq}-7 ${5 + lift * 0.25} ${-1 - lift * 0.18}`,
    );
    smallLook(t, -5 * excite + 12 * pulse(t, 6.55, 6.98, 7.36, 8.6), 7.48);
    bigLook(t, -11 * excite + 7 * pulse(t, 6.9, 7.3, 7.7, 8.2), 8.19);
    stroke(hold, `M34-67Q46 ${-48 + 0.52 * h} 53 ${-47 + 0.46 * h}L67 ${-47 + 0.86 * h}`);
    tx(clasp, 0, 0.46 * h);
    stroke(free, `M3-27Q9 ${-24 - 1.1 * lift} ${10 + lift * 0.43} ${-16 - 1.51 * lift}`);
    const angle = keys(t, [
      [0, 0],
      [6.66, 0],
      [7.12, 32],
      [7.41, 14],
      [7.74, 35],
      [8.14, 12],
      [8.52, 29],
      [8.99, 18],
      [9.37, 24],
      [10.28, 0],
    ]);
    transform(arm, `rotate(${angle} 19 -65)`);
    const bend = sin((t - 6.64) * tau * 1.37) * 11 * excite;
    stroke(arm.firstElementChild, `M19-65L-6-61Q${-16 + bend * 0.5} -72 ${-19 + bend} ${-80 - excite * 5}`);
    const wind = sin(t * tau * 1.25) * 4 + excite * 3;
    stroke(
      scarf.firstElementChild,
      `M15-72Q49 ${-68 - wind} 72 ${-94 + wind}L66 ${-82 + wind} 84 ${-87 + wind}Q60 ${-62 - wind} 16-65Z`,
    );
    stroke(
      flag.firstElementChild,
      `M-14-276Q7 ${-288 + wind} 21-277T72 ${-278 - wind}Q51 ${-260 - wind} 24-263T-14-258Z`,
    );
    const lampPulse = pulse(t, 6.41, 6.9, 7.08, 7.81) + pulse(t, 7.76, 8.3, 8.48, 9.83);
    alpha(glint, 0.65 * lampPulse);
    const heave = keys(t, [
      [0, 0],
      [1.62, -0.2],
      [2.7, -4.2],
      [3.61, 3.94],
      [4.5, -2.36],
      [5.52, 1.44],
      [7, -0.6],
      [9, 0.62],
      [12, 0],
    ]);
    const hail = pulse(t, 3.49, 4.04, 5.51, 6.34);
    sailorFace(t, heave * 1.71 - 8 * hail, 3.76);
    transform(band, `rotate(${heave - 4 * hail} -63 -68)`);
    etches.forEach((e, i) => {
      tx(
        e,
        116 + i * 4 + 8 * sin(((10 * tau) / 12) * t + i),
        6 + 4 * i + 1.7 * sin(i + ((8 * tau) / 12) * t),
        0,
        1.9 - 0.21 * i + 0.36 * sin(((6 * tau) / 12) * t + i),
        1,
      );
      alpha(e, 0.19 + abs(heave) * 0.073 + 0.5 * pulse(t, 4.28, 4.46, 4.62, 5.54));
    });
    riders.forEach((fn, i) => fn(t, 30 * t + i * 4));
    legs.forEach((l) => {
      const a = (t * tau) / 1.5;
      stroke(l, `M3-40L12-27M-4-25L${3 + 5 * cos(a)} ${-18 + sin(a) * 2}L${2 + 4 * cos(a)} ${-9 + 4 * sin(a)}`);
    });
  };
}

function unwritten(stage) {
  const trolley = $(stage, '.pl-trolley'),
    load = stop($(trolley, '.pl-load')),
    hands = stop($(load, '.pl-flurry')),
    clink = stop($(stage, '.pl-clink')),
    work = clink.parentNode;
  const stamp = group(work, 'translate(-359 136.5)'),
    flash = circle(stamp, 0, 0, 44, 'url(#flare)'),
    dust = motePool(stamp, 6, [sugar, lamp, brass]);
  const chart = stop($(stage, '.pl-chart')),
    site = chart.parentNode,
    body = chart.previousElementSibling.previousElementSibling,
    hat = chart.previousElementSibling,
    reader = pose(body),
    bow = $(stage, '.pl-beckon'),
    helper = bow.previousElementSibling.previousElementSibling;
  const helperFace = pose(helper),
    squint = $(stage, '.pl-lever'),
    hand = all(squint, 'path').at(-1);
  const scarf = stop($(site, '.pl-scarf')),
    turn = stop($(site, '.pl-swap'));
  site.insertBefore(turn.parentNode, site.children[1]);
  return (t) => {
    // 65.5 and 64 units are the two outside radii. Brake just as the painted edges meet.
    const angle = keys(t, [
      [0, 0],
      [0.51, 0],
      [1.44, -5.28],
      [2.78, -2.14],
      [3.44, 1.66],
      [4.19, 8.1484],
      [4.26, 7.86],
      [4.83, -3.79],
      [5.39, 1.63],
      [6.49, -1.72],
      [7.89, 5.57],
      [9.22, -3.88],
      [11.63, -5.05],
      [12.5, 2.03],
      [13.24, -0.69],
      [14, 0],
    ]);
    tx(load, 0, 0, angle);
    const knock = pulse(t, 4.18, 4.225, 4.31, 4.64),
      sway = keys(t, [
        [0, 0],
        [4.19, 0],
        [4.32, -9],
        [4.45, 14],
        [5.52, 422],
        [6.22, 672],
        [6.66, 735],
        [6.97, 713],
        [7.22, 722],
        [7.52, 720],
        [14, 720],
      ]);
    tx(hands, 0, 0, sway);
    alpha(clink, knock);
    tx(clink, -2, 6.5, 26 * knock, 0.45 + knock * 0.34);
    alpha(flash, 0.86 * knock);
    spray(t - 4.2, dust, 0.84);
    const recoil = keys(t, [
        [0, 0],
        [4.12, 0],
        [4.48, -6],
        [4.82, 1.69],
        [5.72, 0],
      ]),
      peer = pulse(t, 5.36, 6.12, 7.77, 8.62);
    const glance = keys(t, [
      [0, 7],
      [0.62, 7],
      [1.11, -16],
      [3.78, -19],
      [4.34, -26],
      [4.99, -18],
      [5.74, -5],
      [6.37, 13],
      [7.61, 13],
      [8.39, -7],
      [9.26, 8],
      [10.22, -12],
      [12.26, -13],
      [13.83, 7],
      [14, 7],
    ]);
    reader(t, glance, 4.31);
    transform(hat, `rotate(${glance} -152 -67)`);
    transform(chart, `rotate(${recoil - 16 * peer + sin(((11 * tau) / 14) * t) * 2.33 * peer} -152 -62)`);
    helperFace(t, -9 + 1.54 * recoil, 4.36);
    const wind = 4.7 * sin((t * tau) / 1.4) + recoil;
    stroke(
      scarf.firstElementChild,
      `M-169-70Q-192 ${-62 + wind} -210 ${-80 - wind}Q-204 ${-58 - wind} -191-57L-204 ${-50 - wind}Q-178 ${-49 + wind} -148-68Z`,
    );
    // The upper arrow rolls around its pin without collapsing into a one-pixel stripe.
    const direction = keys(t, [
      [0, 0],
      [5, 0],
      [5.42, -189],
      [5.67, -167],
      [5.93, -179],
      [6.22, -176],
      [12, -176],
      [12.81, 8],
      [13.05, -4],
      [13.33, 0],
    ]);
    transform(turn, `rotate(${direction})`);
    stroke(hand, `M-2-12L-14 -6L${-15 + recoil * 0.34} ${-15 + recoil * 0.21}`);
  };
}

const scenes = {
  works: [works, 24],
  observatory: [observatory, 20],
  market: [market, 18],
  library: [library, 16],
  tower: [tower, 12],
  unwritten: [unwritten, 14],
};
export function animate(root, id, night) {
  const stage = $(root, 'svg');
  const [prepare, period] = scenes[id];
  const draw = prepare(stage, night ? '#14111c' : '#251f2c');
  all(stage, '.pl-pennant').forEach((n, i) => {
    n.style.animationDuration = 1.17 + 0.105 * (i % 6) + 's';
    n.style.animationDelay = -0.21 * i + 's';
  });
  return (time) => draw(time % period);
}
