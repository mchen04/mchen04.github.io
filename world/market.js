import { $, all, alpha, attr, clamp, cos, ellipse, group, keys, line, mix, pi, pulse, rad, ramp, sin, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, brass, lamp, blink, pose, gait } from './banners.js';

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

export const animate = banner(market, 18);
