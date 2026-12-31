import {
  rng, n, poly, rect, circle, fill, line, arc, LIGHTS, building, skyline, ridge,
  baluster, gear,
} from './kit.mjs';
import { cupola, cut, stroke, row } from './cupola.mjs';
import { act, cue, show, turn, walk } from './motion.mjs';

export const SCENE = { w: 3200, h: 1000, horizon: 640, shore: 760 };
export const SUN = { x: 1880, y: 500, r: 150 };
export const TOWER = { x: 1800, base: 742, color: '#53405b' };
const LANDMARK = { body: '#614b66', shade: '#523f58', rim: '#ffd9a0', win: '#ffd98a', lit: 0.3 };

const L = LIGHTS.gold;
const STAR = 'M0-22L3-3 22 0 3 3 0 22-3 3-22 0-3-3Z';
const GLOW = (r, extra = '') => circle(0, 0, r, ` class="wash${extra && ` ${extra}`}" fill="url(#spark)"`);
const svg = (cls, viewBox, body, extra = '') =>
  `<svg class="${cls}" viewBox="${viewBox}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;

function floatingIsle(r, x, y, w, s) {
  const rock = [[x, y]];
  const steps = 7;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    rock.push([x + w * t, y + Math.sin(t * Math.PI) * w * r.range(0.45, 0.7)]);
  }
  rock.push([x + w, y]);
  const out = [poly(rock, fill(s.shade))];
  let bx = x + w * 0.12;
  while (bx < x + w * 0.85) {
    const bw = r.range(w * 0.08, w * 0.16);
    out.push(building(r, { x: bx, w: bw, h: r.range(w * 0.08, w * 0.3), base: y + 1, s, sunX: SUN.x, detail: 0, roof: r.pick(['spire', 'dome', 'gable', 'cone']) }).svg);
    bx += bw + r.range(0, 4);
  }
  out.push(line(x + 2, y, x + w - 2, y, ` stroke="${s.rim}" stroke-width="1.2" opacity=".8"`));
  return out.join('');
}

function aqueduct(x0, x1, top, base, span, s) {
  const out = [rect(x0, top, x1 - x0, 10, fill(s.body))];
  let d = `M${n(x0)} ${n(top + 10)}`;
  for (let x = x0; x < x1; x += span) {
    const pier = span * 0.22;
    d += `H${n(x + pier)}V${n(base - span * 0.2)}A${n((span - pier) / 2)} ${n((span - pier) / 2)} 0 0 1 ${n(x + span)} ${n(base - span * 0.2)}`;
  }
  out.push(`<path d="${d}V${n(base)}H${n(x0)}Z" fill="${s.body}"/>`);
  out.push(line(x0, top, x1, top, ` stroke="${s.rim}" stroke-width="1.2" opacity=".7"`));
  return out.join('');
}

function far(r) {
  const s = L.layers.far;
  const out = [];
  out.push(`<defs>
<radialGradient id="sun-disc" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${L.sun.core}"/><stop offset=".55" stop-color="${L.sun.disc}"/><stop offset="1" stop-color="${L.sun.edge}"/></radialGradient>
<linearGradient id="bay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.water[0]}"/><stop offset=".55" stop-color="${L.water[1]}"/><stop offset="1" stop-color="${L.water[2]}"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky[3]}" stop-opacity="0"/><stop offset="1" stop-color="${L.sky[3]}" stop-opacity=".55"/></linearGradient>
</defs>`);
  out.push(`<g class="wash" opacity=".72">`,
    stroke('M2105 462q139-19 258-10M2177 473h283M2210 149q106-11 255-9M1196 68l134 1', L.cloud.rim, 2.4),
    cut('M2112 451Q2178 446 2224 428Q2259 409 2304 422Q2342 408 2369 434L2500 441Z', L.cloud.body),
    cut('M1952 576q151-14 221-4l-145 6z', L.cloud.rim), '</g>');
  out.push(circle(SUN.x, SUN.y, SUN.r, ' fill="url(#sun-disc)"'));
  out.push(`<g class="craters">${[[-52, -40, 26], [38, -62, 14], [60, 18, 30], [-30, 52, 18], [8, 10, 10], [-78, 20, 9]].map(([dx, dy, rr]) => circle(SUN.x + dx, SUN.y + dy, rr)).join('')}</g>`);
  out.push(`<g transform="translate(55 63)">`, floatingIsle(r, 1585, 318, 60, s),
    stroke('M1570 316q35 5 87 0M1595 326l14 23 16-13M1610 336v28M1616 338v17', s.body, 1.8), '</g>');
  out.push(ridge(r, { x0: 0, x1: 3200, base: SCENE.horizon + 2, top: 585, rough: 16, step: 22, color: '#e8bb9a' }));
  out.push(ridge(r, { x0: 0, x1: 1500, base: SCENE.horizon + 2, top: 612, rough: 10, step: 18, color: s.shade }));
  out.push(ridge(r, { x0: 2300, x1: 3200, base: SCENE.horizon + 2, top: 606, rough: 12, step: 18, color: s.shade }));
  const mesa = [[700, 641], [760, 575], [820, 566], [1040, 562], [1110, 571], [1170, 641]];
  out.push(poly(mesa, fill(s.body)));
  out.push(skyline(r, { x0: 800, x1: 1100, base: 574, hMin: 12, hMax: 46, wMin: 10, wMax: 26, s, sunX: SUN.x, roofs: ['spire', 'spire', 'dome', 'cone', 'gable'], gap: [-3, 3] }));
  out.push(aqueduct(2560, 3000, 584, 641, 44, s));
  out.push(skyline(r, { x0: 0, x1: 700, base: 642, hMin: 8, hMax: 38, wMin: 10, wMax: 26, s, sunX: SUN.x }));
  out.push(skyline(r, { x0: 1170, x1: 1720, base: 642, hMin: 6, hMax: 30, wMin: 10, wMax: 24, s, sunX: SUN.x }));
  out.push(skyline(r, { x0: 2060, x1: 2560, base: 642, hMin: 8, hMax: 36, wMin: 10, wMax: 24, s, sunX: SUN.x }));
  out.push(skyline(r, { x0: 3000, x1: 3200, base: 642, hMin: 8, hMax: 36, wMin: 10, wMax: 24, s, sunX: SUN.x }));
  out.push(rect(0, SCENE.horizon, 3200, 360, ' fill="url(#bay)"'));
  out.push(rect(0, 560, 3200, 82, ' class="wash" fill="url(#haze)"'));
  const streaks = [];
  for (let y = SCENE.horizon + 6; y < 820; y += r.range(5, 9)) {
    const k = (y - SCENE.horizon) / 180;
    const w = 30 + k * 220 * r.range(0.6, 1.2);
    const off = r.range(-30, 30) * k;
    streaks.push(rect(SUN.x - w / 2 + off, y, w, r.range(1.2, 2.4), ` opacity="${n(r.range(0.25, 0.7))}"`));
  }
  out.push(`<g class="wash" fill="${L.glint}">${streaks.join('')}</g>`);
  return svg('flat far', '0 0 3200 1000', `<g class="shift">${out.join('')}</g>`);
}

function clockTower(s) {
  const { x: cx, base } = TOWER;
  const rim = '#ffe7b0';
  const shape = [
    rect(cx - 50, base - 52, 100, 52),
    rect(cx - 42, base - 200, 84, 150),
    rect(cx - 37, base - 300, 74, 102),
    rect(cx - 34, base - 382, 68, 84),
    rect(cx - 44, base - 446, 88, 66),
    rect(cx - 47, base - 452, 94, 8),
    rect(cx - 32, base - 512, 64, 62),
    rect(cx - 36, base - 518, 72, 7),
    poly([[cx - 30, base - 518], [cx, base - 640], [cx + 30, base - 518]]),
    rect(cx - 2, base - 676, 4, 40),
    poly([[cx - 40, base - 518], [cx - 36, base - 556], [cx - 32, base - 518]]),
    poly([[cx + 32, base - 518], [cx + 36, base - 556], [cx + 40, base - 518]]),
  ];
  const out = [`<g fill="${TOWER.color}">${shape.join('')}</g>`];
  out.push(circle(cx, base - 662, 5, fill(L.gilt)), rect(cx - 0.8, base - 700, 1.6, 34, fill(L.gilt)), circle(cx, base - 682, 2.6, fill(L.gilt)));
  const g = L.gilt;
  out.push(`<g fill="none" stroke="${g}" stroke-width="1.4">${line(cx - 42, base - 200, cx + 42, base - 200)}${line(cx - 37, base - 300, cx + 37, base - 300)}${line(cx - 50, base - 52, cx + 50, base - 52)}</g>`);
  out.push(`<g fill="#4a3c4f" opacity=".55">${rect(cx - 50, base - 52, 34, 52)}${rect(cx - 42, base - 200, 26, 148)}${rect(cx - 37, base - 300, 22, 100)}${rect(cx - 34, base - 382, 20, 82)}${rect(cx - 44, base - 446, 26, 64)}${rect(cx - 32, base - 512, 18, 60)}${poly([[cx - 30, base - 518], [cx, base - 640], [cx - 8, base - 518]])}</g>`);
  out.push(`<g class="wash" fill="${s.shade}" opacity=".35">${[0, 1, 2, 3, 4, 5].map((i) => rect(cx - 30 + i * 12, base - 446 + 6, 1.4, 52)).join('')}</g>`);
  out.push(`<g fill="#4a3c4f">`
    + `<path d="M${cx - 21} ${base - 456}V${base - 488}A9 9 0 0 1 ${cx - 3} ${base - 488}V${base - 456}Z"/>`
    + `<path d="M${cx + 3} ${base - 456}V${base - 488}A9 9 0 0 1 ${cx + 21} ${base - 488}V${base - 456}Z"/></g>`);
  const bell = (bx) => `<path d="M${bx - 6} ${base - 462}Q${bx - 5} ${base - 476} ${bx} ${base - 478}Q${bx + 5} ${base - 476} ${bx + 6} ${base - 462}H${bx + 7.5}V${base - 460}H${bx - 7.5}V${base - 462}Z"/>${circle(bx, base - 457.5, 1.8)}`;
  out.push(`<g fill="${L.gilt}">${act('peal', bell(cx - 12), { hub: [cx - 12, base - 479] })}${act('peal', bell(cx + 12), { hub: [cx + 12, base - 479], delay: .12 })}${rect(cx - 21, base - 482, 42, 1.6)}</g>`);
  out.push(`<path d="M${cx - 10} ${base}V${base - 30}a10 10 0 0 1 20 0V${base}Z" fill="${L.layers.mid.win}"/><path d="M${cx - 10} ${base}V${base - 30}a10 10 0 0 1 20 0V${base}" fill="none" stroke="${L.gilt}" stroke-width="1.4"/>`);
  out.push(`<g fill="${L.layers.mid.win}" opacity=".85">${rect(cx - 36, base - 36, 8, 14)}${rect(cx + 28, base - 36, 8, 14)}</g>`);
  out.push(`<g fill="none" stroke="${L.gilt}" stroke-width="1.2"><path d="M${cx - 24} ${base - 453}V${base - 488}A12 12 0 0 1 ${cx} ${base - 488}A12 12 0 0 1 ${cx + 24} ${base - 488}V${base - 453}"/></g>`);
  out.push(`<g fill="${L.gilt}">${Array.from({ length: 9 }, (_, i) => circle(cx - 32 + i * 8, base - 376, 1.6)).join('')}${Array.from({ length: 7 }, (_, i) => circle(cx - 24 + i * 8, base - 296, 1.4)).join('')}</g>`);
  out.push(`<g transform="translate(${cx} ${base})">`,
    cut('M-45-511L-30-533-16-590-12-552 0-532 13-568 31-531 45-511ZM-46-450L-39-496-31-450ZM46-450L39-496 31-450Z', TOWER.color),
    cut('M0-637L4-550 27-523H12L0-531-12-523H-29L-9-550Z', '#4a3c4f'),
    stroke('M0-637L-10-546-34-519M0-637L10-546 34-519M-41-516H41M-34-525H33M-13-583H13M-8-607H8', L.gilt, 1.5),
    cut('M-13-516L0-548 13-516Z', '#4a3c4f'), circle(0, -526, 4, fill(s.win)),
    stroke('M-48-446H48M-49-381H49M-42-376H42M-37-502V-460M37-502V-460', '#4a3c4f', 5),
    stroke('M-48-447H48M-49-382H49M-41-509V-462M41-509V-462', L.gilt, 1.8));
  for (const side of [-1, 1]) {
    out.push(`<g transform="scale(${side} 1)">`,
      cut('M16-369L23-352V-313L16-307ZM16-289H32V-210H16ZM16-190H36V-64H16Z', '#4a3c4f'),
      stroke('M29-314V-350L17-369 8-357M32-211V-270L23-286 15-270V-211M36-64V-158L24-184 12-158V-64', L.gilt, 1.3),
      stroke('M25-75V-150M23-224V-260', '#614b66', 5),
      cut('M35-201V-242L42-261 48-242V-201ZM40-52V-102L47-125 56-102V-52Z', TOWER.color),
      stroke('M43-206V-237M49-60V-99', rim), '</g>');
  }
  for (const [y, w] of [[-302, 44], [-203, 50], [-55, 54]]) {
    out.push(`<g transform="translate(${-w} ${y})">`,
      cut(`M-2 0h${2 * w + 4}l-6 7h${-2 * w + 8}z`, '#4a3c4f'),
      stroke(`M0-13h${w * 2}` + row(1 + Math.floor(w / 4), 8, 'v-13'), TOWER.color, 2), stroke(`M-2 0h${w * 2 + 4}`, L.gilt, 2), '</g>');
  }
  out.push('</g>');
  const cy = base - 413;
  const ticks = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ticks.push(line(cx + 19 * Math.cos(a), cy + 19 * Math.sin(a), cx + 23 * Math.cos(a), cy + 23 * Math.sin(a)));
  }
  out.push(circle(cx, cy, 36, ` fill="#4a3c4f" stroke="${L.gilt}" stroke-width="1.6"`));
  out.push(circle(cx, cy, 31, ` fill="none" stroke="${rim}" stroke-dasharray="1 3" stroke-width="2"`));
  out.push(circle(cx, cy, 27, ` fill="${L.sun.disc}" stroke="${L.gilt}" stroke-width="3"`));
  out.push(`<g stroke="${s.shade}" stroke-width="1.6">${ticks.join('')}</g>`);
  out.push(`<g stroke="${L.ink}" stroke-linecap="round"><path id="clock-h" d="M${cx} ${cy}V${cy - 13}" stroke-width="3.2"/><path id="clock-m" d="M${cx} ${cy}V${cy - 20}" stroke-width="2"/></g>`);
  out.push(circle(cx, cy, 2.6, fill(L.ink)));
  const slits = [];
  for (const [y, h] of [[base - 360, 40], [base - 280, 46], [base - 180, 54]]) {
    slits.push(`<path d="M${cx - 4} ${y + h}V${y + 4}A4 4 0 0 1 ${cx + 4} ${y + 4}V${y + h}Z"/>`);
  }
  out.push(`<g fill="${s.win}" opacity=".9">${slits.join('')}</g>`);
  out.push(`<g transform="translate(${cx} ${base - 119})">`,
    cut('M-13 47V6Q-10-3 0-7 10-3 13 6V47Z', '#4a3c4f', ` stroke="${L.gilt}" stroke-width="1.6"`), cut('M-9 44V9Q-7 2 0-1 7 2 9 9V44Z', s.win),
    act('pendulum', stroke('M0-2V31', '#4a3c4f', 1.8) + circle(0, 33, 5.4, ` fill="${L.gilt}" stroke="#4a3c4f" stroke-width="1.6"`)), '</g>', movement(cx, base));
  out.push(`<g fill="none" stroke="${rim}" stroke-width="1.4" opacity=".9">`
    + line(cx - 42, base - 200, cx - 42, base - 52) + line(cx + 42, base - 200, cx + 42, base - 52)
    + line(cx - 37, base - 300, cx - 37, base - 200) + line(cx + 37, base - 300, cx + 37, base - 200)
    + line(cx - 34, base - 382, cx - 34, base - 300) + line(cx + 34, base - 382, cx + 34, base - 300)
    + line(cx - 47, base - 452, cx + 47, base - 452)
    + line(cx - 30, base - 518, cx, base - 640) + line(cx, base - 640, cx + 30, base - 518)
    + `</g>`);
  return out.join('');
}

// Blueprint opens the case. Every pair meets at the sum of its radii and turns
// at a rate set by its teeth, so the escapement really could pace the bells.
function movement(cx, base) {
  const wheel = (x, y, r, teeth, way, phase = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(phase)})"><g class="cog${way < 0 ? ' back' : ''}" style="--t:${teeth}s">`
    + gear(0, 0, r + 2, teeth, fill('none')) + circle(0, 0, r * .62, fill('none')) + circle(0, 0, 3, fill('none')) + line(0, -r * .62, 0, r * .62) + line(-r * .62, 0, r * .62, 0) + '</g></g>';
  const y = (d) => base - d;
  return `<g class="movement"><path class="solid" d="M${cx - 31} ${y(374)}h62v74h3v96h-68v-96h3z"/>`
    + wheel(cx - 7, y(233), 24, 24, 1) + wheel(cx + 13, y(263), 12, 12, -1, 8) + wheel(cx - 7, y(285.4), 18, 18, 1, 4)
    + wheel(cx + 9, y(313), 14, 14, -1, 9)
    + `<g transform="translate(${cx + 3} ${y(341)})">${act('pendulum', stroke('M-13 12Q-12-2 0-4 12-2 13 12M0-4V-31', L.gilt))}</g>`
    + `<g transform="translate(${cx} ${y(462)})">${act('hammer', stroke('M-29 118V22L-21 2M29 96V22L21 2', L.gilt))}</g>`
    + `<path class="solid" d="M${cx + 40} 287h196v9H${cx + 40}z"/><g transform="translate(${cx + 40} 291.5)"><g class="torque">${stroke(row(16, 12, 'm3-4l7 8'), L.gilt)}</g></g>`
    + circle(cx + 252, 296, 27, ' class="solid"') + wheel(cx + 252, 296, 23, 22, 1)
    + stroke(`M${cx + 236} 283v17M${cx + 246} 272V262H${cx + 258}V272`, L.gilt) + '</g>';
}

function towerReflection() {
  const { x: cx, base } = TOWER;
  return `<defs><linearGradient id="refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LANDMARK.shade}" stop-opacity=".42"/><stop offset="1" stop-color="${LANDMARK.shade}" stop-opacity="0"/></linearGradient></defs>`
    + `<path fill="url(#refl)" d="M${cx - 50} ${base}H${cx + 50}V${base + 40}H${cx + 42}V${base + 150}H${cx + 37}V${base + 230}H${cx + 30}L${cx} ${base + 300}L${cx - 30} ${base + 230}H${cx - 37}V${base + 150}H${cx - 42}V${base + 40}H${cx - 50}Z"/>`;
}

function libraryReflection() {
  const base = SCENE.shore + 14;
  const cx = 2170;
  return `<path fill="url(#refl)" d="M2070 ${base}H2270V${base + 50}H2252L${cx} ${base + 76}L2088 ${base + 50}H2070ZM2112 ${base + 76}H2228V${base + 112}H2112ZM${cx - 64} ${base + 112}A64 66 0 0 0 ${cx + 64} ${base + 112}Z"/>`;
}

function foundry(r, s) {
  const out = [];
  for (const [x, y] of [[1566, 560], [1612, 586], [1660, 600]]) out.push(`<g transform="translate(${x} ${y})">`,
    cut('M-7 0L-12 135H12L7 0Z', LANDMARK.body, ' class="solid"'),
    stroke('M-10 0H10M-8 10H8M-9 29H9M-9 55H9', LANDMARK.shade, 4),
    stroke('M5 3L9 112M-10 0H10', s.rim), '</g>');
  out.push(cut('M1537 751L1537 696 1587 653H1663L1705 702V759H1537Z', LANDMARK.body, ' class="solid"'),
    cut('M1526 701L1584 648H1667L1712 701ZM1538 707H1705V711H1538Z', LANDMARK.shade, ' class="solid"'),
    stroke('M1527 700L1584 647H1668L1712 701M1538 703H1705M1541 750H1703', s.rim, 2),
    `<g transform="translate(1550 746)">${cut(row(7, 21, 'v-20a7 7 0 0 1 14 0v20z'), LANDMARK.win)}${stroke(row(7, 21, 'm7 0v-27m-8 13h16'), LANDMARK.shade, 2)}</g>`,
    `<g transform="translate(1584 692)">${cut(row(4, 21, 'l14-28v28z'), LANDMARK.win)}</g>`);
  return out.join('');
}

function causeway(s) {
  const out = [];
  const y = 728;
  let d = `M1688 ${y}H1760V${y + 30}`;
  for (let x = 1760; x > 1688; x -= 24) d += `H${x - 4}A10 10 0 0 0 ${x - 24} ${y + 30}`;
  out.push(`<path d="${d}V${y}Z" fill="${s.body}"/>`);
  out.push(line(1688, y, 1760, y, ` stroke="${s.rim}" stroke-width="1.3"`));
  const isle = [[1730, 744], [1748, 736], [1790, 733], [1834, 735], [1866, 744], [1874, 760], [1722, 760]];
  out.push(poly(isle, fill(s.shade)));
  return out.join('');
}

function library(s) {
  const out = [];
  const cx = 2170;
  const base = SCENE.shore;
  out.push(rect(2098, base - 104, 144, 44, fill(s.shade)));
  out.push(rect(2094, base - 108, 152, 5, fill(s.body)));
  out.push(rect(2070, base - 62, 200, 62, fill(s.body, ' class="solid"')));
  out.push(rect(2064, base - 66, 212, 5, fill(s.body)));
  out.push(poly([[2060, base - 62], [cx, base - 96], [2280, base - 62]], fill(s.body)));
  out.push(rect(2112, base - 150, 116, 44, fill(s.body, ' class="solid"')));
  out.push(`<path d="M${cx - 64} ${base - 150}A64 70 0 0 1 ${cx + 64} ${base - 150}Z" fill="${s.body}" class="solid"/>`);
  out.push(rect(cx - 9, base - 244, 18, 26, fill(s.body)));
  out.push(`<path d="M${cx - 12} ${base - 244}A12 12 0 0 1 ${cx + 12} ${base - 244}Z" fill="${s.body}"/>`);
  out.push(rect(cx - 1.5, base - 278, 3, 24, fill(s.body)));
  const ribs = [-0.75, -0.4, 0, 0.4, 0.75].map((k) => `<path d="M${n(cx + k * 64)} ${base - 150}Q${n(cx + k * 30)} ${base - 210} ${cx} ${base - 220}"/>`).join('');
  out.push(`<g fill="none" stroke="${L.gilt}" stroke-width="1.4" opacity=".9">${ribs}<path d="${arc(cx, base - 150, 64, -Math.PI + 0.05, -0.05)}" transform="translate(0 0) scale(1 1)"/></g>`);
  out.push(`<g fill="${s.shade}">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect(2082 + i * 24, base - 56, 8, 52)).join('')}</g>`);
  out.push(`<g fill="${s.win}">${[0, 1, 2, 3].map((i) => `<path d="M${2126 + i * 26} ${base - 112}V${base - 136}A6 6 0 0 1 ${2138 + i * 26} ${base - 136}V${base - 112}Z"/>`).join('')}</g>`);
  out.push(`<g fill="none" stroke="${L.gilt}" stroke-width="1.2" opacity=".85">${line(2094, base - 108, 2246, base - 108)}${line(2064, base - 66, 2276, base - 66)}</g>`);
  out.push(line(2060, base - 62, cx, base - 96, ` stroke="${s.rim}" stroke-width="1.2" opacity=".8"`));
  out.push(stroke('M2060 697L2170 664 2280 697M2106 610H2234M2157 516H2183M2158 537H2182', L.gilt, 2.5),
    `<g transform="translate(2084 754)">${stroke(row(8, 24, 'v-46m-5 0h12'), s.rim, 1.5)}</g>`,
    circle(2170, 684, 7, ` fill="${s.win}" stroke="${s.shade}" stroke-width="3"`),
    cut('M2163 534V517H2177V534Z', s.win), stroke('M2170 535V518', s.shade, 3));
  return out.join('');
}

export function skyObservatory(r, s) {
  const { body, shade, rim } = s;
  const ink = '#4a3c4f';
  const out = [];
  // The observatory projects over the bay from a buttress behind the library.
  out.push(cut('M2042 340Q2072 489 2038 693L2022 760H2186L2164 569Q2100 466 2101 292Z', body, ' class="solid"'),
    cut('M2084 329Q2089 547 2180 640V759H2105L2084 493Z', shade),
    cut('M2054 360Q2088 510 2054 680L2041 722H2084V447Z', ink),
    stroke('M2050 393Q2068 513 2033 711M2060 397Q2075 515 2043 712M2101 397Q2112 512 2159 580', rim, 2),
    cut('M2043 490H2119L2112 497H2051ZM2038 606H2140V616H2046Z', shade));
  for (let i = 0; i < 7; i++) {
    const y = 395 + i * 33;
    out.push(`<g transform="translate(${2065 + (i < 4 ? i : 6 - i)} ${y})">`,
      cut('M0 0v-13q4-12 8 0V0Z', r.chance(.6) ? s.win : shade), '</g>');
  }
  out.push(cut('M1818 271H2125V296Q2096 315 2106 407H2049C2015 273 1860 276 1824 410Z', body, ' class="solid"'),
    cut('M1824 280H2124L2109 302H2028L1998 291H1832Z', shade),
    stroke('M1820 407C1850 261 2024 256 2051 403M1828 407C1856 274 2013 272 2045 403M2031 323Q2067 336 2073 393Q2072 339 2094 313', ink, 5),
    stroke('M1832 388C1864 272 2000 273 2045 403M1831 278H2118M2031 325Q2067 340 2073 395Q2074 339 2096 313', L.gilt, 2),
    cut('M1964 270V285L1981 302 2003 310H2112L2131 285V271Z', body),
    stroke('M1964 286H2130M1983 302H2112M2001 309H2103', rim),
    `<g transform="translate(1978 287)">${cut(row(12, 12, 'v7l3 5h3l3-5v-7z'), shade)}</g>`);
  out.push(cut('M2037 399H2109L2103 410H2045Z', ink), stroke('M2037 400H2108M2046 409H2103', rim),
    circle(2067, 325, 11, ` fill="${ink}" stroke="${L.gilt}" stroke-width="2"`),
    stroke('M2067 316V334M2058 325H2076M2047 490H2118M2038 607H2120', rim));
  out.push(cupola(2044, 216, .88, { wall: body, shadow: ink, rim, scope: 'pl-scope', glint: 'pl-glint' }),
    `<g transform="translate(1828 272)">`, stroke(row(31, 10, 'v-17') + 'M0-17H300M0-11H300', ink, 2),
    stroke('M0-18H300', L.gilt, 1.6), stroke('M0 1H306', shade, 6), stroke('M0 0H306', rim, 2), '</g>');
  [1862, 1958, 2126].forEach((x, i) => out.push(`<g transform="translate(${x} 269)">`,
    cut('M-3 0V-21L-7-32 0-43 7-32 3-21V0Z', ink), cut('M-4-32H4L2-23H-2Z', s.win),
    `<g transform="translate(0 -28)">${act('beacon', GLOW(44) + cut(STAR, '#fff8e6', ` stroke="${L.gilt}" stroke-width="1.4"`), { delay: 3.2 + .45 * i, hidden: true })}</g></g>`));
  return out.join('');
}

function mid(r) {
  const s = L.layers.mid;
  const out = [];
  out.push('<g class="wash">', towerReflection());
  out.push(libraryReflection());
  out.push(`<defs><linearGradient id="mirror" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.shade}" stop-opacity=".75"/><stop offset="1" stop-color="${s.shade}" stop-opacity="0"/></linearGradient></defs>`);
  out.push(rect(0, SCENE.shore + 12, 1710, 90, ' fill="url(#mirror)"'));
  out.push(rect(2050, SCENE.shore + 12, 1150, 90, ' fill="url(#mirror)"'));
  const ripples = [];
  for (let y = SCENE.shore + 18; y < SCENE.shore + 100; y += 7) {
    for (const [a, b] of [[0, 1700], [2060, 3200]]) {
      let x = a + r.range(0, 60);
      while (x < b) { const w = r.range(30, 140); ripples.push(`M${n(x)} ${n(y)}h${n(w)}v1.4h${n(-w)}z`); x += w + r.range(20, 90); }
    }
  }
  out.push(`<path d="${ripples.join('')}" fill="${L.water[0]}" opacity=".55"/>`);
  out.push('</g>');
  const quay = (a, b) => rect(a, SCENE.shore - 2, b - a, 16, fill(s.shade)) + rect(a, SCENE.shore - 2, b - a, 1.6, fill(s.rim, ' opacity=".8"'));
  out.push(quay(-10, 1712), quay(2050, 3210));
  out.push(skyline(r, { x0: -10, x1: 880, base: SCENE.shore, hMin: 50, hMax: 200, wMin: 24, wMax: 60, s, sunX: SUN.x, detail: 3.2 }));
  out.push(skyline(r, { x0: 880, x1: 1540, base: SCENE.shore, hMin: 34, hMax: 104, wMin: 26, wMax: 58, s, sunX: SUN.x, detail: 3.2, roofs: ['gable', 'gable', 'mansard', 'flat', 'cone', 'dome'] }));
  out.push(`<defs><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky[3]}" stop-opacity="0"/><stop offset="1" stop-color="${L.sky[3]}" stop-opacity=".55"/></linearGradient></defs>`);
  out.push(rect(0, 650, 1540, 112, ' class="wash" fill="url(#mist)"'));
  out.push(causeway(s), '<g class="crossing"></g>');
  out.push(foundry(r, s));
  const eastQuay = skyline(r, { x0: 2272, x1: 2300, base: SCENE.shore, hMin: 50, hMax: 80, wMin: 26, wMax: 30, s, sunX: SUN.x, detail: 3.2 });
  out.push(skyObservatory(r, LANDMARK));
  out.push(clockTower(s));
  out.push(library(LANDMARK));
  out.push(eastQuay);
  out.push(skyline(r, { x0: 2640, x1: 3210, base: SCENE.shore, hMin: 50, hMax: 210, wMin: 24, wMax: 60, s, sunX: SUN.x, detail: 3.2 }));
  out.push(rect(2290, 650, 910, 112, ' class="wash" fill="url(#mist)"'));
  out.push(cityLight());
  out.push(`<g class="code-notes" text-anchor="middle">
    <text class="code-note clock-label" x="1660" y="143">clockTower(s)</text>
    <text class="code-note" x="1984" y="89">skyObservatory(r, s)</text>
    <text class="code-note wide" x="2197" y="439">library(s)</text>
    <text class="code-note foundry-label wide" x="1638" y="514">foundry(r, s)</text>
    <text class="code-note wide" x="1220" y="797">skyline(r, { x0: 880, x1: 1540 })</text>
    <text class="code-note" x="1934" y="542">SUN.r = 150</text>
    <text class="code-note" x="1934" y="478">gearTrain()</text>
    <g class="code-note dim"><path d="M1838 473H1862M1838 469v8"/></g>
    <g class="code-note dim wide"><path d="M1730 52V742M1724 52h12M1724 742h12"/>
    <text class="code-note" x="1722" y="400" transform="rotate(-90 1722 400)">h = 690</text></g>
  </g>`);
  return svg('flat mid', '0 0 3200 1000', `<g class="shift">${out.join('')}</g>`);
}

function cityLight() {
  const glow = (x, y, w, h, opacity) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" opacity="${opacity}" fill="url(#amber)"/>`;
  const lit = (name, delay, body) => act(name, body, { delay, hidden: true });
  const lamps = [lit('chord', .08, glow(1800, 329, 81, 81, .33))];
  for (const [i, x] of [1788, 1812].entries()) lamps.push(lit('chord', i * .12, glow(x, 273, 25, 30, .42)));
  for (const [i, y] of [396, 486, 597].entries()) lamps.push(lit('chord', .18 + i * .12,
    glow(1800, y, 18, 48, .33) + rect(1798, y - 10, 4, 18, ' fill="#fff4ce" opacity=".52"')));
  for (let i = 0; i < 7; i++) {
    const x = 1557 + i * 21;
    lamps.push(lit('station', 1.98 + i * .135, glow(x, 730, 22, 27, .32) + rect(x - 5, 723, 3, 10, ' fill="#fff4ce" opacity=".6"')));
  }
  for (let i = 0; i < 4; i++) {
    const x = 2132 + i * 26;
    lamps.push(lit('library', 4.1 + i * .18, glow(x, 635, 20, 24, .47) + glow(x, 651, 24, 5, .27)));
  }
  return `<g class="illumination">${lamps.join('')}</g>`;
}

function lampPost(x, top) {
  const c = '#2c2433';
  return `${rect(x - 2, top - 4, 4, 1004 - top, fill(c))}${rect(x - 5, top - 8, 10, 5, fill(c, ' rx="1.5"'))}${circle(x, top - 11, 3, fill(c))}${rect(x - 4, 990, 8, 10, fill(c))}`;
}

function lanterns(r, x0, x1, y, sag, count, posts = [true, true]) {
  const out = [];
  const d = `M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`;
  if (posts[0]) out.push(lampPost(x0, y));
  if (posts[1]) out.push(lampPost(x1, y));
  out.push(`<path d="${d}" fill="none" stroke="#3b3242" stroke-width="1.4"/>`);
  const cords = [];
  const bulbs = [];
  for (let i = 1; i < count; i += 1) {
    const t = i / count;
    const lx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const ly = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
    const c = r.pick(['#ffd283', '#ffb86b', '#f6a36a', '#ffe1a0']);
    cords.push(`M${n(lx)} ${n(ly)}v3`);
    bulbs.push(`<rect x="${n(lx - 2.6)}" y="${n(ly + 2.4)}" width="5.2" height="1.6" fill="#3b3242"/><ellipse cx="${n(lx)}" cy="${n(ly + 8.4)}" rx="4.2" ry="5.4" fill="${c}"/>`);
  }
  out.push(`<path d="${cords.join('')}" stroke="#3b3242" stroke-width="1"/>`, `<g class="bulbs">${bulbs.join('')}</g>`);
  return out.join('');
}

function boat(x, y, s, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">`
    + cut('M-3-3Q31 2 75-6L63 7H9ZM32-86H35V0H32Z', s.body)
    + cut('M37-79Q80-42 68-12L37-7ZM29-67Q6-42 4-11L29-8Z', s.shade)
    + stroke('M37-79Q80-42 68-12M4-11Q8-45 29-67M1-3Q34 2 73-5M8 11H71M28 16H57', s.rim, 1.8)
    + cut('M35-85q9 6 20 3l-20 7z', '#a8574a', ' class="mast-flag"') + '</g>';
}

function wake() {
  const r = rng(510);
  const out = [];
  for (const [x, breadth, c] of [[1640, 90, '#614b66'], [1800, 54, '#523f58'], [1930, 106, L.glint], [2090, 53, '#53405b'], [2160, 90, '#614b66']]) {
    const waves = [];
    for (let y = 765; y < 932; y += r.range(4, 10)) {
      const w = r.range(.35, 1.2) * breadth;
      const off = r.range(-.48, .48) * breadth;
      waves.push(`M${n(x + off - w)} ${n(y)}l${n(w)} -2 ${n(w)} 2 -${n(w * .8)} 1z`);
    }
    out.push(act('ebb', cut(waves.join(''), c, ' opacity=".48"'), { delay: -out.length * 1.3 }));
  }
  return `<g class="wash">${out.join('')}</g>`;
}

function lookout(s) {
  const lantern = act('level', GLOW(58, 'pl-flare') + stroke('M0 0V5', L.gilt, 2) + cut('M-5 5H5L7 19H-7Z', '#ffe2a6', ` stroke="${s.body}" stroke-width="2"`));
  return '<g transform="translate(1646 872)">' + act('raise', stroke('M5-35L20-30', s.body, 4) + `<g transform="translate(20 -30)">${lantern}</g>`, { hub: [5, -35] })
    + stroke('M-5 0V-15M5 0V-15', s.body, 5) + cut('M-9-12L-6-38H7L10-12Z', s.body) + circle(0, -45, 6.5, fill(s.body))
    + cut('M-9-49H9L6-55H-5Z', s.body) + stroke('M-6-36L-12-24-4-19', s.body, 4) + act('flag', cut('M-7-40H7L5-35-5-34Q-18-28-30-35L-22-37-29-42Q-16-38-7-40Z', '#a8574a'), { hub: [-5, -37] }) + '</g>';
}

function angler(s) {
  return '<g transform="translate(2070 872)">' + stroke('M-2-3H-16L-19 14M2-4H-10L-12 13', s.body, 4.5) + cut('M-6 0L-5-25H7L9 0Z', s.body) + circle(0, -31, 6, fill(s.body)) + cut('M-12-34H12L6-37V-42H-6V-37Z', s.body)
    + stroke('M2-22L-14-15', s.body, 4) + act('bite', stroke('M-8-13L-60-52', s.rim, 1.8) + stroke('M-60-52V2', s.rim, .9) + cut('M-63-1Q-60-6-57-1L-60 5Z', '#a8574a'), { hub: [-10, -14] }) + '</g>';
}

function near(r) {
  const s = L.layers.near;
  const out = [];
  out.push(`<defs><linearGradient id="harbor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.water[1]}"/><stop offset="1" stop-color="${L.water[2]}"/></linearGradient></defs>`);
  out.push(rect(1580, 860, 560, 140, ' class="wash" fill="url(#harbor)"'));
  out.push(`<g class="wash" fill="${L.glint}" opacity=".5">${[0, 1, 2, 3, 4, 5].map((i) => rect(1700 + r.range(-40, 120), 872 + i * 10, r.range(40, 120), 1.6)).join('')}</g>`);
  out.push(skyline(r, { x0: -20, x1: 1540, base: 1000, hMin: 110, hMax: 190, wMin: 60, wMax: 120, s, sunX: SUN.x, detail: 6, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat', 'gable'], gap: [-8, 0] }));
  out.push(wake(), '<g class="surface-light"></g>');
  for (const x of [1538, 2040]) out.push(`<g transform="translate(${x} 872)">`,
    cut('M0 0H133V9H0Z' + row(5, 30, 'v-11h6v57h-6Z'), s.body), stroke('M0 0H133', s.rim, 2), '</g>');
  out.push(`<g class="pl-swell">${boat(1740, 858, s, 0.83)}</g>`);
  out.push(`<g class="pl-swell" style="animation-delay:.5s">${boat(1950, 839, s, 0.57)}</g>`);
  out.push('<g class="quay-light"></g>', lookout(s), angler(s));
  out.push(skyline(r, { x0: 2120, x1: 3220, base: 1000, hMin: 110, hMax: 200, wMin: 60, wMax: 120, s, sunX: SUN.x, detail: 6, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat', 'gable', 'spire'], gap: [-8, 0], cap: (mx) => (mx < 2330 ? 70 : 200) }));
  out.push(cut('M1313 924V870L1388 813H1478L1530 868V924ZM2156 941V872L2230 818H2290V941Z', s.shade),
    stroke('M1309 870L1388 813H1478L1532 869M2151 872L2230 818H2290M1388 814L1430 868H1530', s.rim),
    `<g transform="translate(1339 902)">${cut(row(5, 30, 'v-19a6 6 0 0 1 12 0v19z'), s.win)}${stroke(row(5, 30, 'm6 0v-25m-6 12h12'), s.shade, 2)}</g>`,
    cut('M1441 852V834L1452 821 1463 834V852ZM1482 858V802H1498V858Z', s.body),
    cut('M1448 850V836H1456V850Z', s.win));
  out.push(lanterns(r, 1040, 1190, 836, 16, 8, [true, false]) + lanterns(r, 1190, 1380, 836, 20, 10));
  out.push(lanterns(r, 2220, 2400, 840, 18, 9));
  return svg('flat near', '0 0 3200 1000', `<g class="shift">${out.join('')}</g>`);
}

function rail() {
  const s = L.layers.front;
  const out = [rect(0, 0, 3200, 16, fill(s.body)), rect(0, 0, 3200, 2.2, fill('#efbf78')), rect(0, 16, 3200, 3, fill(s.shade))];
  for (let i = 0, x = 4; x < 3200; i += 1, x += 38) {
    if (i % 13 === 6) {
      out.push(rect(x - 6, 16, 38, 72, fill(s.body)), rect(x - 2, 24, 30, 56, ` fill="none" stroke="${L.gilt}" stroke-width="1.2" opacity=".7"`));
    } else out.push(baluster(x, 19, 88, 26, s.body));
  }
  out.push(rect(0, 86, 3200, 14, fill(s.body)), rect(0, 86, 3200, 1.6, fill('#d9a35e', ' opacity=".7"')));
  out.push(`<text class="code-note" x="1600" y="12" text-anchor="middle">rail()</text>`);
  out.push(stroke('M0 8H3200M0 92H3200', L.gilt, 1, ' opacity=".5"'));
  return svg('rail', '0 0 3200 100', out.join(''));
}

function pillar() {
  const s = L.layers.front;
  const g = L.gilt;
  const out = [];
  out.push(`<defs><linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3242"/><stop offset=".18" stop-color="${s.body}"/><stop offset="1" stop-color="${s.shade}"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#ffd283" stop-opacity=".55"/><stop offset="1" stop-color="#ffd283" stop-opacity="0"/></radialGradient></defs>`);
  out.push(rect(250, 0, 170, 1000, ' fill="url(#shaft)"'));
  out.push(rect(250, 0, 2.4, 1000, fill('#f2c27c', ' opacity=".85"')));
  out.push(rect(232, 70, 188, 18, fill(s.body)), rect(240, 88, 180, 10, fill(s.shade)), rect(232, 70, 188, 2, fill('#f2c27c')));
  out.push(rect(240, 40, 180, 30, fill(s.body)), rect(240, 40, 180, 1.6, fill('#f2c27c', ' opacity=".8"')));
  out.push(`<g fill="none" stroke="${g}" stroke-width="1.6">${rect(276, 124, 118, 760)}${rect(284, 132, 102, 744, ' stroke-width=".8" opacity=".7"')}</g>`);
  out.push(`<g fill="${s.shade}">${[0, 1, 2, 3, 4].map((i) => rect(296 + i * 17.5, 150, 9, 712, ' rx="4.5"')).join('')}</g>`);
  out.push(`<g fill="#3a3242" opacity=".9">${[0, 1, 2, 3, 4].map((i) => rect(296 + i * 17.5, 150, 2, 712)).join('')}</g>`);
  out.push(`<path d="M252 150C204 150 172 156 156 168C146 176 144 188 150 194" fill="none" stroke="${s.body}" stroke-width="9" stroke-linecap="round"/>`);
  out.push(`<path d="M252 150C204 150 172 156 156 168" fill="none" stroke="#e9b066" stroke-width="1.2" opacity=".7"/>`);
  out.push(circle(150, 196, 4, ` fill="none" stroke="${s.body}" stroke-width="2.4"`));
  out.push(stroke('M256 232Q237 166 178 162C217 160 235 173 228 193C218 211 199 190 213 184M195 157Q213 111 255 145', s.body, 5),
    stroke('M254 230Q235 168 189 164M201 150Q216 125 239 141', g),
    cut('M285 229V134H386V231Q374 182 335 162Q298 188 285 229ZM285 781V872H386V780Q370 811 335 829Q295 803 285 781Z', s.body),
    stroke('M277 246Q285 177 335 158Q388 179 394 246M277 757Q298 807 335 829Q374 809 394 757', g, 2));
  out.push(`<g class="lamp">`, stroke('M150 200V254', s.body, 3),
    circle(150, 320, 90, ' fill="url(#lamp)" class="lamp-glow"'),
    cut('M144 243H156Q157 261 182 270V276H118V270Q143 262 144 243ZM119 275L130 359 150 386 170 359 181 275Z', s.body),
    cut('M124 277H176L165 350H135Z', '#ffd98f'), cut('M136 278H164L157 349H143Z', '#ffeec1'),
    stroke('M137 276L142 352M163 276L158 352M126 300Q129 288 138 295Q150 273 162 295Q172 287 174 300M129 329L142 344Q151 322 158 344L171 329', s.body, 2.5),
    stroke('M142 256Q150 250 158 256M121 271H179M130 353H170M135 361H165M144 371H156', g, 2),
    circle(150, 384, 4, fill(g)), cut('M150 300Q135 333 150 333Q161 332 150 300Z', '#fffaf0'), '</g>');
  out.push(`<text class="code-note" x="335" y="118" text-anchor="middle">pillar()</text>`);
  return `<svg class="pillar" viewBox="0 0 420 1000" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">${out.join('')}</svg>`;
}

function orrery() {
  const b = L.brass;
  const s = L.layers.front;
  const out = [];
  out.push(`<defs><radialGradient id="orb" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff4cf"/><stop offset=".5" stop-color="${b.light}"/><stop offset="1" stop-color="${b.base}"/></radialGradient></defs>`);
  const cx = 150;
  const cy = 158;
  out.push(`<path d="M${cx - 70} 300H${cx + 70}L${cx + 52} 280H${cx - 52}Z" fill="${b.dark}"/>`);
  out.push(`<path d="M${cx - 52} 280H${cx + 52}L${cx + 36} 266H${cx - 36}Z" fill="${b.base}"/>`);
  out.push(rect(cx - 5, 186, 10, 82, fill(b.base)));
  out.push(rect(cx - 2, 186, 2, 82, fill(b.light)));
  const ring = `<g fill="none" stroke="${b.base}" stroke-width="3">${circle(cx, cy, 112)}</g><g fill="none" stroke="${b.light}" stroke-width="1" opacity=".8">${circle(cx, cy, 108)}</g>`;
  const ticks = [];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = i % 4 ? 112 : 118;
    ticks.push(line(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + 124 * Math.cos(a), cy + 124 * Math.sin(a)));
  }
  out.push(act('index', `${ring}<g stroke="${b.base}" stroke-width="1.4">${ticks.join('')}</g>`, { hub: [cx, cy] }));
  out.push(`<g fill="none" stroke="${b.base}" stroke-width="2"><ellipse cx="${cx}" cy="${cy}" rx="112" ry="30" transform="rotate(-16 ${cx} ${cy})"/><ellipse cx="${cx}" cy="${cy}" rx="78" ry="20" transform="rotate(-16 ${cx} ${cy})" stroke-dasharray="3 4"/><ellipse cx="${cx}" cy="${cy}" rx="46" ry="12" transform="rotate(-16 ${cx} ${cy})"/></g>`);
  out.push(cut('M81 299L93 286H207L219 299ZM109 279L132 265H168L191 279Z', s.body),
    stroke('M85 292H215M101 280H199M135 266H165M140 257H160', b.light, 3),
    stroke('M38 158A112 112 0 0 0 262 158', b.dark, 9),
    stroke('M38 158A112 112 0 0 0 262 158', b.light, 2),
    stroke('M150 46V30M38 158H24M262 158H276M36 158Q35 239 112 273M264 158Q265 239 188 273', b.base, 4),
    act('meridian', `<ellipse cx="150" cy="158" rx="49" ry="113" transform="rotate(27 150 158)" fill="none" stroke="${b.dark}" stroke-width="4"/>`, { hub: [cx, cy] }),
    stroke('M150 35L146 43H154Z', b.light, 3));
  out.push(circle(cx, cy, 24, ' fill="url(#orb)"'));
  out.push(circle(cx, cy, 34, ` fill="none" stroke="${b.glow}" stroke-width="2" opacity=".5"`));
  out.push(`<g transform="translate(${cx} ${cy})">${act('orb', GLOW(92) + circle(0, 0, 24, ' fill="none" stroke="#fff8e6" stroke-width="3"'), { hidden: true })}</g>`);
  const orbit = (rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
  out.push(`<g transform="rotate(-16 ${cx} ${cy})">`
    + `<circle class="planet p1" r="6" fill="${b.light}" style="offset-path:path('${orbit(46, 12)}')"/>`
    + `<circle class="planet p2" r="9" fill="#9fb3c9" style="offset-path:path('${orbit(78, 20)}')"/>`
    + `<circle class="planet p3" r="7" fill="#d98b6a" style="offset-path:path('${orbit(112, 30)}')"/></g>`);
  out.push(circle(cx, cy - 130, 6, fill(b.light)));
  out.push(`<text class="code-note" x="150" y="296" text-anchor="middle">orrery()</text>`);
  return `<svg class="orrery" viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${out.join('')}</svg>`;
}

function actor(cls, x, y, w, h, body, viewBox = `0 0 ${w} ${h}`, delay = 0) {
  return `<div class="actor ${cls}" style="--x:${n(x)};--y:${n(y)};--w:${n(w)};--h:${n(h)}${delay ? `;animation-delay:${n(delay)}s` : ''}"><svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${body}</svg></div>`;
}

function clouds() {
  const c = L.cloud;
  const banks = [
    [1270, 22, 398, 75], [2220, 55, 500, 96], [2310, 354, 360, 67], [540, 24, 448, 85], [2800, 252, 300, 60],
  ];
  const bank = 'M0 76Q54 75 87 61Q116 43 144 49C171 43 167 22 200 28C227-4 296 2 306 39Q334 34 350 59Q392 54 404 72L478 75Q330 84 236 77Q177 72 126 80Z';
  return banks.map(([x, y, w, h], i) => actor(`cloud c${i + 1}`, x, y, w, h,
    `<g opacity=".82"${i % 2 ? ' transform="translate(480 0) scale(-1 1)"' : ''}>`
    + cut(bank, c.body, ` stroke="${c.rim}" stroke-width="3"`)
    + cut('M47 77Q144 71 163 56Q204 34 242 65L217 67Q258 81 286 57Q322 45 339 66L395 73Q283 85 190 78Z', c.shade, ' opacity=".55"')
    + stroke('M15 86H148M190 84H319M239 91H407M308 46Q334 39 346 61', c.rim, 2.5) + '</g>', '0 0 480 100')).join('');
}

function birds() {
  const one = (x, y, k) => `<g class="bird" style="transform-origin:${x}px ${y}px"><path d="M${x - 9 * k} ${y - 3 * k}Q${x - 4 * k} ${y - 5 * k} ${x} ${y}Q${x + 4 * k} ${y - 5 * k} ${x + 9 * k} ${y - 3 * k}Q${x + 4 * k} ${y - 2 * k} ${x} ${y + 1.6 * k}Q${x - 4 * k} ${y - 2 * k} ${x - 9 * k} ${y - 3 * k}Z"/></g>`;
  const body = [one(20, 30, 1.3), one(48, 18, 1.1), one(66, 40, 1), one(92, 24, 0.9), one(110, 46, 0.8), one(134, 34, 0.75)].join('');
  return actor('birds', 1180, 380, 150, 60, act('startle', `<g fill="#4a3c4f">${body}</g>`));
}

function airship() {
  const s = L.layers.mid;
  const body = `<ellipse cx="60" cy="20" rx="52" ry="17" fill="${s.body}"/><path d="M10 20Q60 6 110 20" fill="none" stroke="${s.rim}" stroke-width="1.4"/>`
    + `<path d="M104 14l14-10v32l-14-10z" fill="${s.shade}"/>${rect(44, 38, 30, 9, fill(s.shade, ' rx="2"'))}`
    + `<path d="M50 36l-4 3M70 36l4 3" stroke="${s.body}" stroke-width="1.4"/>${rect(48, 40, 4, 4, fill(s.win))}${rect(58, 40, 4, 4, fill(s.win))}${rect(68, 40, 4, 4, fill(s.win))}`;
  return actor('airship', 2500, 402, 120, 50, body
    + stroke('M10 20Q54 44 108 21M18 11Q37 20 48 38M98 12Q87 21 72 38', s.rim));
}

function smoke() {
  const puffs = [0, 1, 2, 3].map((i) => `<circle class="puff" style="animation-delay:${-i * 2.4}s" cx="30" cy="120" r="12" fill="#f7e6cf"/>`).join('');
  return [[1566, 560], [1612, 586], [1660, 600]]
    .map(([x, y], i) => actor(`smoke s${i + 1}`, x - 30, y - 128, 60, 130, puffs)).join('');
}

function glints() {
  const r = rng(77);
  const lines = [];
  for (let y = 10; y < 160; y += r.range(6, 11)) {
    const k = y / 160;
    const w = 20 + k * 160 * r.range(0.5, 1.1);
    lines.push(rect(150 - w / 2 + r.range(-20, 20) * k, y, w, 1.8, ` opacity="${n(r.range(0.4, 0.95))}"`));
  }
  return actor('glints', SUN.x - 150, SCENE.horizon, 300, 170, `<g fill="#fff8e4">${lines.join('')}</g>`);
}

function walkers() {
  const figure = (x, h, c) => `<g fill="${c}">${circle(x, 30 - h - 3, 2.6)}<path d="M${x - 2.6} ${30 - h}h5.2l1 ${h * 0.7}h-7.2z"/><g class="stride">${rect(x - 2, 30 - h * 0.3, 1.6, h * 0.3)}${rect(x + 0.4, 30 - h * 0.3, 1.6, h * 0.3)}</g></g>`;
  const party = figure(-8, 16, '#4a3a4a') + figure(-22, 14, '#5a4656') + figure(-40, 15, '#4a3a4a');
  return actor('walkers', 1688, 698, 72, 30, `<g class="party">${party}</g>`);
}

function ferry() {
  const c = L.layers.mid;
  return actor('ferry', 1700, 786, 60, 34,
    `<g class="ferry-boat"><path d="M2 22h56l-6 9H8z" fill="${c.body}"/>${rect(16, 12, 26, 10, fill(c.shade, ' rx="1.5"'))}`
    + `${rect(19, 15, 4, 4, fill(c.win))}${rect(26, 15, 4, 4, fill(c.win))}${rect(33, 15, 4, 4, fill(c.win))}`
    + `${rect(28, 2, 1.6, 10, fill(c.body))}<circle cx="28.8" cy="3" r="2.2" fill="#ffd283"/>`
    + `<path d="M4 33h52" stroke="${L.glint}" stroke-width="1.2" opacity=".7"/></g>`);
}

// One beat runs through the whole view. The bells strike, their rings cross the
// water and rock the boats, the terrace lamps carry the call to the observatory,
// the telescope sends a light skipping to the lookout, and the lantern lines
// hand it on to the orrery.
const BEAT = 16;
const LENS = [2165, 108];
const FLIGHT = [
  [5.5, 6.9, [LENS, [2080, -50], [1950, 280], [1930, 800]], 12],
  [6.9, 7.4, [[1930, 800], [1893, 735], [1853, 735], [1812, 818]], 5],
  [7.4, 7.9, [[1812, 818], [1775, 765], [1725, 770], [1666, 852]], 5],
  [8.5, 9.1, [[1666, 834], [1590, 730], [1465, 745], [1380, 838]], 6],
  [9.1, 9.7, [[1380, 838], [1285, 880], [1190, 838]], 5],
  [9.7, 10.2, [[1190, 838], [1115, 872], [1040, 838]], 5],
  [10.2, 10.6, [[1040, 838], [1000, 790], [965, 775]], 4],
];

const fade = (name, opacity, from, to, end) => cue(name, BEAT, [[0, `opacity:${opacity};transform:scale(${from})`], [[end, BEAT], `opacity:0;transform:scale(${to})`]], 'cubic-bezier(.2,.6,.5,1)');
const steps = (at, deg, count) => Array.from({ length: count }, (_, i) => [[at + .6 * i, at + .6 * i + .4].map((t, j) => t - (j ? 0 : .18)), deg * i]);

export const HERO_CUES = turn('peal', BEAT, [[[0, 1.6], 0], [1.85, 32], [2.35, -30], [2.85, 27], [3.35, -24], [3.85, 18], [4.35, -12], [4.85, 6], [[5.4, BEAT], 0]])
  + show('chord', BEAT, [[[0, 1.4, 4.31, BEAT], 0], [1.86, 1], [2.32, 0], [2.87, .84], [3.3, 0], [3.86, .58]])
  + show('station', BEAT, [[[0, 5, BEAT], 0], [[.4, 2], 1]])
  + show('library', BEAT, [[[0, 6, BEAT], 0], [[.6, 3], 1]])
  + fade('toll', .9, .1, 1, 4.4) + fade('echo', .95, .12, 1, 4.6) + fade('splash', .9, .15, 1, 1.5)
  + cue('swell', BEAT, [[[0, BEAT], 'transform:rotate(-1.4deg)'], [1.6, 'transform:rotate(1deg) translateY(1px)'], [3, 'transform:rotate(-5deg) translateY(2px)'], [3.9, 'transform:rotate(5.4deg) translateY(-2px)'], [4.9, 'transform:rotate(-4.2deg) translateY(2px)'], [6, 'transform:rotate(3deg)'], [7.6, 'transform:rotate(-2deg) translateY(1px)'], [10, 'transform:rotate(1.6deg)'], [13, 'transform:rotate(-1.2deg) translateY(1px)'], [14.6, 'transform:rotate(1deg)']])
  + '.pl-swell{transform-box:fill-box;transform-origin:50% 100%}'
  + cue('ebb', 5.6, [[[0, 5.6], 'transform:translateX(-7px)'], [2.8, 'transform:translateX(8px)']])
  + cue('startle', BEAT, [[[0, 1.9, BEAT], 'transform:none'], [3.4, 'transform:translate(16px,-46px) scale(.94)'], [6, 'transform:translate(34px,-12px)'], [9, 'transform:translate(12px,8px)']])
  + cue('beacon', BEAT, [[[0, 1.9, BEAT], 'opacity:0;transform:scale(.3)'], [.3, 'opacity:1;transform:scale(1.1)'], [.9, 'opacity:.9;transform:scale(.9) rotate(20deg)']])
  + turn('scope', BEAT, [[[0, 3.9, 12.6, BEAT], 0], [4.8, 13], [[5.3, 8.6], 9], [10.4, -7]])
  + cue('glint', BEAT, [[[0, 5, 6.3, BEAT], 'opacity:0;transform:scale(.2)'], [5.45, 'opacity:1;transform:scale(1.7) rotate(40deg)']])
  + cue('spark', BEAT, [[[0, 5.4], 'opacity:0;transform:none'], ...FLIGHT.flatMap(([a, b, curve, count]) => walk([curve], count).map(([x, y], i) => [a + ((b - a - .01) * i) / (count - 1), `opacity:1;transform:translate(${n(x - LENS[0])}%,${n(y - LENS[1])}%)`])), [[10.8, BEAT], `opacity:0;transform:translate(${965 - LENS[0]}%,${775 - LENS[1]}%)`]], 'linear')
  + turn('raise', BEAT, [[[0, 6.8, 11, BEAT], 0], [7.7, -84], [8.3, -66], [8.9, -84], [9.6, -70]])
  + turn('level', BEAT, [[[0, 6.8, 11, BEAT], 0], [7.7, 84], [8.3, 66], [8.9, 84], [9.6, 70]])
  + show('flare', BEAT, [[[0, 7.7, 11, BEAT], .22], [[8, 8.5], .75], [9.4, .4]])
  + turn('bite', BEAT, [[[0, 3.1, 5.6, 7.2, 8.7, BEAT], 0], [3.5, -9], [4, 5], [4.6, -5], [7.5, -14], [8, 4]])
  + turn('index', BEAT, [[0, 0], ...steps(10.8, 7.5, 4), [[12.8, BEAT], 30]])
  + cue('orb', BEAT, [[[0, 10.5, 13.6, BEAT], 'opacity:0;transform:scale(.6)'], [10.9, 'opacity:.95;transform:scale(1.1)'], [12, 'opacity:.5;transform:scale(1)']])
  + cue('meridian', 14, [[[0, 14], 'transform:none'], [7, 'transform:rotate(27deg) scaleX(-1) rotate(-27deg)']])
  + turn('pendulum', 2, [[[0, 2], 15], [1, -15]])
  + cue('hammer', BEAT, [[[0, 1.6, 2.1, 2.6, 3.1, 3.6, 4.4, BEAT], 'transform:none'], [[1.85, 2.35, 2.85, 3.35, 3.85], 'transform:translateY(-6px)']])
  + cue('flag', 1.2, [[[0, 1.2], 'transform:skewY(-7deg) scaleX(.92)'], [.6, 'transform:skewY(9deg) scaleX(1.06)']]);

function tolls() {
  const ring = circle(0, 0, 245, ` fill="none" stroke="${L.gilt}" stroke-width="3"`) + circle(0, 0, 230, ' fill="none" stroke="#fff8e6" stroke-width="4" stroke-dasharray="3 13"');
  return [0, 1, 2].map((i) => actor('pl-toll', TOWER.x - 250, 272 - 250, 500, 500, ring, '-250 -250 500 500', 1.8 + i)).join('');
}

// Only the near half shows; the far half would cut across the tower's islet.
function echoes() {
  const ripple = stroke('M-330 0A330 58 0 0 0 330 0', '#fff8e4', 4) + stroke('M-306 0A306 52 0 0 0 306 0', LANDMARK.body, 3);
  return [0, 1, 2].map((i) => actor('pl-echo', TOWER.x - 335, 776 - 60, 670, 120, ripple, '-335 -60 670 120', 2.3 + i)).join('');
}

function signal() {
  const spark = '<defs><radialGradient id="spark"><stop stop-color="#fff8e6"/><stop offset=".3" stop-color="#ffe2a6" stop-opacity=".8"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient></defs>'
    + GLOW(46) + cut(STAR, '#fff8e6', ` stroke="${L.gilt}" stroke-width="1.4"`);
  const ember = circle(0, 0, 7, ` fill="#ffe2a6" stroke="${L.gilt}" stroke-width="1.5"`);
  const splash = '<g fill="none" stroke="#fff8e6" stroke-width="3"><ellipse rx="60" ry="11"/><ellipse rx="36" ry="6"/></g>';
  return FLIGHT.slice(0, 2).map(([, land, curve]) => actor('pl-splash', curve.at(-1)[0] - 64, curve.at(-1)[1] - 14, 128, 28, splash, '-64 -14 128 28', land)).join('')
    + [.17, .11, .055].map((lag, i) => actor('pl-spark', LENS[0] - 50, LENS[1] - 50, 100, 100, `<g transform="scale(${.4 + .25 * i})">${ember}</g>`, '-50 -50 100 100', lag)).join('')
    + actor('pl-spark', LENS[0] - 50, LENS[1] - 50, 100, 100, spark, '-50 -50 100 100');
}

export function heroMarkup(seed = 7) {
  const r = rng(seed);
  const farSvg = far(r);
  const midSvg = mid(r);
  const nearSvg = near(r);
  const cloudSet = clouds();
  return [
    `<div class="world" aria-hidden="true">`,
    `<div class="layer sky" data-depth="1"><div class="rays"></div><div class="glow"></div></div>`,
    `<div class="layer far" data-depth=".8">${farSvg}${cloudSet}${glints()}</div>`,
    `<div class="layer mid" data-depth=".55"><div class="bloom"></div><div class="flight">${tolls()}${airship()}${birds()}</div>${midSvg}${echoes()}${smoke()}${walkers()}${ferry()}</div>`,
    `<div class="layer near" data-depth=".3">${nearSvg}${signal()}</div>`,
    `<div class="layer front" data-depth="0">${rail()}${pillar()}${orrery()}</div>`,
    `<div class="grain"></div>`,
    `</div>`,
  ].join('\n');
}
