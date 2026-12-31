import { $, all, alpha, attr, circle, clamp, cos, ellipse, group, keys, line, mix, path, pi, pulse, rad, ramp, series, sin, smooth, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, brass, lamp, rim, blink, motePool, spray } from './banners.js';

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

export const animate = banner(library, 16);
