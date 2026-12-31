import { $, all, abs, alpha, circle, clamp, cos, ellipse, group, keys, line, pi, pulse, sin, stop, stroke, tau, transform, tx } from './drawing.js';
import { banner, lamp, sugar, motePool, spray, pose } from './banners.js';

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

export const animate = banner(works, 24);
