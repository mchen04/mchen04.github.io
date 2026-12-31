import { $, all, abs, alpha, attr, circle, cos, ellipse, group, keys, line, pulse, series, sin, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, brass, lamp, rim, pose, gait } from './banners.js';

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

export const animate = banner(tower, 12);
