import { $, all, alpha, circle, group, keys, pulse, sin, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, brass, lamp, sugar, motePool, spray, pose } from './banners.js';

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

export const animate = banner(unwritten, 14);
