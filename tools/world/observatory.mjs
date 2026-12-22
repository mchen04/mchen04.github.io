import { rng, n, rect, circle, fill, skyline, LIGHTS } from './kit.mjs';
import { cupola, stroke, cut, row } from './cupola.mjs';

const W = 2400;
const H = 600;
const MOON = { x: 1660, y: 132, r: 44 };
const PEAK = { x: 1200, y: 318 };

function profile(r, anchors, rough, depth) {
  let list = anchors.map(([x, y]) => [x, y]);
  for (let d = 0; d < depth; d += 1) {
    const next = [list[0]];
    for (let i = 1; i < list.length; i += 1) {
      const [x0, y0] = list[i - 1];
      const [x1, y1] = list[i];
      const span = x1 - x0;
      next.push([(x0 + x1) / 2 + r.range(-0.12, 0.12) * span, (y0 + y1) / 2 + r.range(-1, 1) * span * rough], [x1, y1]);
    }
    list = next;
    rough *= 0.55;
  }
  return list;
}

const toPath = (list, base) => `M${n(list[0][0])} ${n(base)}${list.map(([x, y]) => `L${n(x)} ${n(y)}`).join('')}L${n(list[list.length - 1][0])} ${n(base)}Z`;

function moonlit(list, minLen = 6) {
  const segs = [];
  for (let i = 1; i < list.length; i += 1) {
    const [x0, y0] = list[i - 1];
    const [x1, y1] = list[i];
    const mid = (x0 + x1) / 2;
    const facing = mid < MOON.x ? y1 > y0 - 0.5 : y1 < y0 + 0.5;
    if (facing && Math.hypot(x1 - x0, y1 - y0) > minLen * 0.2) segs.push(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`);
  }
  return segs.join('');
}

function range(r, id, { anchors, wings, rough, depth, base, top, bottom, rim, rimOpacity, haze, snow }) {
  // Finish the flanks below the snowline without advancing the summit's seed.
  const [west, east] = wings;
  const list = [
    ...profile(rng(220), [...west, anchors[0]], rough, 3).slice(0, -1),
    ...profile(r, anchors, rough, depth),
    ...profile(rng(221), [anchors.at(-1), ...east], rough, 3).slice(1),
  ];
  let cap = '';
  if (snow) {
    const ridgeAt = (x) => {
      for (let i = 1; i < list.length; i += 1) if (list[i][0] >= x) {
        const [x0, y0] = list[i - 1];
        const [x1, y1] = list[i];
        return y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0);
      }
      return list[list.length - 1][1];
    };
    const edge = [];
    let walk = 0;
    let drift = 0;
    for (let x = -20; x <= W + 20; x += 8) {
      const ry = ridgeAt(x);
      const depth = Math.max(0, snow.y - ry) * 1.3;
      drift = Math.max(-1.6, Math.min(1.6, drift + r.range(-0.7, 0.7)));
      walk = Math.max(-10, Math.min(10, walk + drift));
      edge.push([x, depth <= 0 ? ry - 2 : ry + depth + walk * Math.min(1, depth / 24)]);
    }
    cap = `<defs><clipPath id="${id}-clip"><path d="${toPath(list, base)}"/></clipPath></defs>`
      + `<path clip-path="url(#${id}-clip)" d="M-20 0${edge.map(([x, y]) => `L${n(x)} ${n(y)}`).join('')}L${W + 20} 0Z" fill="${snow.color}" opacity="${snow.opacity}"/>`;
  }
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".7" stop-color="${bottom}"/><stop offset="1" stop-color="${haze || bottom}"/></linearGradient></defs>`
    + `<path d="${toPath(list, base)}" fill="url(#${id})"/>`
    + cap
    + `<path d="${moonlit(list)}" fill="none" stroke="${rim}" stroke-width="1.4" stroke-linecap="round" opacity="${rimOpacity}"/>`;
}

function sky(r, bleed) {
  const out = [];
  out.push(`<defs><filter id="obs-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>`
    + `<radialGradient id="obs-moonglow"><stop offset="0" stop-color="#f3e6c8" stop-opacity=".34"/><stop offset=".35" stop-color="#d9c6c0" stop-opacity=".12"/><stop offset="1" stop-color="#d9c6c0" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="obs-afterglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a6e" stop-opacity="0"/><stop offset="1" stop-color="#d58a6e" stop-opacity=".42"/></linearGradient></defs>`);
  out.push(`<g filter="url(#obs-blur)" opacity=".5"><ellipse cx="760" cy="150" rx="900" ry="60" transform="rotate(-14 760 150)" fill="#8d83b8" opacity=".35"/><ellipse cx="640" cy="170" rx="520" ry="34" transform="rotate(-14 640 170)" fill="#c9b8d6" opacity=".25"/></g>`);
  out.push(rect(-bleed, 250, W + 2 * bleed, 230, ' fill="url(#obs-afterglow)"'));
  const flank = rng(222);
  const stars = Array.from({ length: 128 }, (_, i) => {
    const x = flank.int(3, bleed);
    return `M${i % 2 ? -x : W + x} ${flank.int(7, 302)}h2v2h-2z`;
  });
  out.push(cut(stars.join(''), '#f4ead6', ' opacity=".65"'));
  const tiers = [[], [], []];
  for (let i = 0; i < 300; i += 1) {
    const band = r.chance(0.35);
    const x = r.range(0, W);
    const y = band ? 150 - (x - 760) * 0.25 + r.range(-70, 70) : r.range(4, 330) ** 1.08 / 1.4;
    if (y < 2 || y > 340) continue;
    if (Math.hypot(x - MOON.x, y - MOON.y) < MOON.r * 2.4) continue;
    const size = r.chance(0.08) ? r.range(1.5, 2.1) : r.range(0.6, 1.3);
    const fade = y > 230 ? 2 : y > 140 ? 1 : 0;
    tiers[Math.min(2, fade + (size < 0.9 ? 1 : 0))].push(circle(x, y, size));
  }
  out.push(`<g fill="#f4ead6">${tiers.map((list, i) => `<g opacity="${[0.95, 0.62, 0.34][i]}">${list.join('')}</g>`).join('')}</g>`);
  out.push(circle(MOON.x, MOON.y, 330, ' fill="url(#obs-moonglow)"'));
  const { x, y, r: mr } = MOON;
  out.push(`<defs><mask id="obs-crescent"><rect width="${W}" height="${H}" fill="#000"/>${circle(x, y, mr, ' fill="#fff"')}${circle(x - mr * 0.42, y - mr * 0.12, mr * 0.96, ' fill="#000"')}</mask>`
    + `<radialGradient id="obs-moonface" cx=".7" cy=".35" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f3e6c8"/><stop offset="1" stop-color="#d8c7a6"/></radialGradient></defs>`);
  out.push(circle(x, y, mr, ' fill="#3a3658" opacity=".55"'));
  out.push(`<g mask="url(#obs-crescent)">${circle(x, y, mr, ' fill="url(#obs-moonface)"')}<g fill="#cdbb98" opacity=".45">${circle(x + 26, y - 14, 6)}${circle(x + 30, y + 12, 8)}${circle(x + 18, y + 30, 4)}</g></g>`);
  return out.join('');
}

function conifer(x, base, h, color) {
  const w = h * 0.36;
  return `<path d="M${n(x)} ${n(base - h)}L${n(x + w * 0.55)} ${n(base - h * 0.55)}L${n(x + w * 0.32)} ${n(base - h * 0.55)}L${n(x + w)} ${n(base - h * 0.08)}L${n(x + 1.2)} ${n(base - h * 0.08)}V${n(base)}H${n(x - 1.2)}V${n(base - h * 0.08)}L${n(x - w)} ${n(base - h * 0.08)}L${n(x - w * 0.32)} ${n(base - h * 0.55)}L${n(x - w * 0.55)} ${n(base - h * 0.55)}Z" fill="${color}"/>`;
}

function summit(r) {
  const out = [];
  const left = profile(r, [[560, 600], [720, 566], [850, 520], [950, 462], [1010, 410], [1046, 366], [1066, PEAK.y + 22]], 0.09, 4);
  const right = profile(r, [[1334, PEAK.y + 22], [1356, 352], [1392, 384], [1470, 420], [1540, 470], [1650, 528], [1780, 572], [1900, 600]], 0.09, 4);
  const outline = [...left, [1060, PEAK.y + 12], [1340, PEAK.y + 12], ...right];
  out.push(`<defs><linearGradient id="obs-hill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d1930"/><stop offset=".45" stop-color="#28223d"/><stop offset=".6" stop-color="#3a3054"/><stop offset="1" stop-color="#2e2745"/></linearGradient>`
    + `<linearGradient id="obs-hill-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16131f" stop-opacity="0"/><stop offset="1" stop-color="#16131f" stop-opacity=".6"/></linearGradient>`
    + `<clipPath id="obs-hill-clip"><path d="${toPath(outline, H)}"/></clipPath></defs>`);
  out.push(`<path d="${toPath(outline, H)}" fill="url(#obs-hill)"/>`);
  out.push('<g clip-path="url(#obs-hill-clip)">');
  out.push(`<defs><linearGradient id="obs-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b5b8e" stop-opacity=".28"/><stop offset="1" stop-color="#6b5b8e" stop-opacity="0"/></linearGradient><filter id="obs-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter></defs>`);
  out.push(`<path d="M1334 ${PEAK.y + 22}L1356 352L1392 384L1470 420L1540 470L1650 528L1780 572L1900 600H1420Q1320 470 1334 ${PEAK.y + 22}Z" fill="url(#obs-face)" filter="url(#obs-soft)"/>`);
  out.push(cut('M1090 330L969 540 1003 450 862 596 1010 373ZM1220 350L1394 539 1335 494 1445 600H1600L1333 350 1226 346Z', '#1d1930', ' opacity=".6"'),
    cut('M1310 332L1335 366 1312 361 1438 488 1386 412 1545 507 1412 365ZM1030 362L981 463 1090 337Z', '#a594c6', ' opacity=".26"'));
  out.push(stroke('M1010 428L965 501 994 480M977 447L943 497M1358 403L1419 487 1406 454M1429 434L1481 483M1019 471L1050 410M1322 368L1364 404', '#9f8ab6', 2, ' opacity=".42"'));
  const road = 'M933 608C1002 571 1330 545 1240 506S1020 461 1180 426S1280 386 1200 340';
  out.push(stroke(road, '#16131f', 12), stroke(road, '#675779', 8), stroke(road, '#bc98a4', 2, ' transform="translate(0 -3)"'));
  const lamps = [[1255, 522], [1107, 452], [1271, 396], [1200, 348]];
  for (const [x, y] of lamps) out.push(`<g transform="translate(${x} ${y})">`,
    stroke('M0 0V-21', '#19162a', 3), circle(0, -18, 8, ' fill="#ffcf7e" opacity=".22"'),
    cut('M-4-21H4L3-14H-3Z', '#ffe4a5'), cut('M-6-21L0-27 6-21Z', '#19162a'), '</g>');
  out.push(rect(0, 520, W, 84, ' fill="url(#obs-hill-fade)"'));
  out.push('</g>');
  out.push(`<path d="${moonlit(outline)}" fill="none" stroke="#a594c6" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`);
  const trees = [];
  const groves = [[720, 560], [820, 540], [900, 500], [960, 560], [1480, 470], [1560, 520], [1640, 556], [1720, 580], [1420, 540]];
  for (const [gx, gy] of groves) {
    const count = r.int(5, 11);
    for (let i = 0; i < count; i += 1) {
      const x = gx + r.range(-46, 46);
      const edge = outline.reduce((best, p) => (Math.abs(p[0] - x) < Math.abs(best[0] - x) ? p : best), outline[0]);
      const y = Math.max(gy + r.range(-16, 16), edge[1] + 10);
      if (y > 604) continue;
      trees.push([y, conifer(x, y, r.range(12, 22) * (0.75 + (y - 440) / 400), x < PEAK.x ? '#18142a' : '#211b33')]);
    }
  }
  trees.sort((a, b) => a[0] - b[0]);
  out.push(trees.map(([, t]) => t).join(''));
  return out.join('');
}

function building() {
  const ink = '#19162a';
  const wall = '#393155';
  const rim = '#bcaad6';
  const out = [`<g transform="translate(${PEAK.x} 310)">`];
  out.push(cut('M-154 0H154L146 28H-146Z', '#2a2340'),
    stroke('M-149 12H149M-147 21H147', ink, 3),
    cut('M-30 30V11L-21 2H21L30 11V30', ink), cut('M-12 31V18a12 12 0 0 1 24 0v13', '#ffca77'),
    stroke('M-19 28V18a19 19 0 0 1 38 0v10M-145 25h114M32 25h113', '#786383', 2));
  for (const side of [-1, 1]) {
    out.push(`<g transform="scale(${side} 1)">`,
      cut('M69 0V-52H114V-66L138-102 160-66V0Z', wall),
      cut('M64-51L78-72H124L115-51ZM109-62L138-119 165-62ZM116-53H132V0H116Z', ink),
      stroke('M69-51H114M110-62H165M138-117L164-63M138-133V-116M159-61V0', rim, 2),
      circle(138, -124, 3, fill('#f4c678')), circle(138, -44, 7, fill('#ffcf7e')),
      `<g transform="translate(92 -7)">${cut(row(4, 17, 'v-18a4 4 0 0 1 8 0v18z'), '#ffd994')}</g>`,
      stroke('M82-19H158M115-31H160', ink, 2), '</g>');
  }
  out.push(cupola(0, -83, 1.26, { wall, shadow: '#241e36', rim }),
    `<g transform="translate(-170 0)">${stroke('M0-16H340M0-7H340' + row(35, 10, 'v-17'), ink, 2)}</g>`,
    cut('M-178-3H178L166 10H-166Z', ink), stroke('M-176-3H176M-167 7H167', rim, 2),
    stroke('M-168-3V-31M168-3V-31', ink, 4), circle(-168, -32, 5, fill('#ffd994')), circle(168, -32, 5, fill('#ffd994')), '</g>');
  return out.join('');
}

function alpineLight() {
  const caps = 'M594 317L660 276 758 315 700 310 726 337 659 296 624 347 634 315Z'
    + 'M1416 320L1540 262 1689 328 1588 302 1612 330 1544 288 1513 337 1526 293 1445 340Z'
    + 'M2096 314L2160 280 2250 340 2172 302 2200 351 2155 308 2111 352Z';
  return `<g clip-path="url(#obs-r1-clip)">`
    + cut(caps, '#d9c8df', ' opacity=".59"')
    + cut('M657 284L489 389 627 350 589 389 641 338ZM1541 266L1320 388 1451 350 1432 387 1518 329ZM1900 292L1821 333 1798 360 1868 337Z', '#393155', ' opacity=".52"')
    + `</g><g class="pl-fog">`
    + cut('M135 394Q430 339 644 382L520 378Q579 398 840 406Q490 433 135 394ZM1405 379Q1570 351 1840 361L1735 369Q1882 394 2149 371Q1938 414 1583 396Z', '#cfacc3', ' opacity=".26"')
    + stroke('M42 395q191-18 375-4M681 389l207 6M1540 415q180 12 323-1M1922 398l335-8', '#f8cfab', 2, ' opacity=".37"') + '</g>';
}

function pines() {
  const r = rng(63);
  const out = [];
  for (const [x, y, k] of [[770, 580, 1.5], [936, 512, .9], [1031, 533, 1], [1355, 479, .72], [1456, 538, 1], [1580, 600, 1.6], [890, 617, 2.2], [1455, 627, 1.9]]) {
    for (let i = -3; i <= 3; i++) {
      const h = k * (1 - Math.abs(i) / 6) * r.range(.58, 1.15);
      out.push(`<g transform="translate(${n(x + i * 21 * k)} ${n(y + Math.abs(i) * 10)}) scale(${n(h)})">`,
        cut('M-2 0V-13L-24-8-10-33-19-30-7-51-14-48-4-69-9-66 0-99 9-65 5-66 14-48 7-50 20-26 10-29 26-9 2-13V0Z', y < 600 ? '#211b33' : '#151225'),
        stroke('M0-92L7-68M6-51L13-49 7-61M14-29L19-27', '#78668f', 1, ' opacity=".6"'), '</g>');
    }
  }
  return out.join('');
}

function foothills(r) {
  const L = LIGHTS.dusk;
  const out = [];
  out.push(skyline(r, { x0: -20, x1: 760, base: 600, hMin: 46, hMax: 128, cap: (mx) => (mx > 620 ? 64 : 140), wMin: 40, wMax: 84, s: L.layers.near, sunX: MOON.x, detail: 4, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat', 'gable', 'stepped'], gap: [-6, 0] }));
  out.push(skyline(r, { x0: 1660, x1: W + 20, base: 600, hMin: 46, hMax: 128, cap: (mx) => (mx < 1800 ? 64 : 140), wMin: 40, wMax: 84, s: L.layers.near, sunX: MOON.x, detail: 4, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat', 'gable', 'stepped'], gap: [-6, 0] }));
  return out.join('');
}

export function observatory(bleed) {
  const r = rng(202);
  const out = [];
  out.push(sky(r, bleed),
    cut('M200 258Q312 234 402 246L511 248 418 257 261 256ZM1702 226Q1818 227 1946 212L2240 221 2012 226 2101 230 1910 234Z', '#a58db9', ' opacity=".23"'),
    stroke('M113 268H347M1868 242h242M1909 249h108M523 252h129', '#f1d1ba', 1.6, ' opacity=".3"'));
  out.push(range(r, 'obs-r1', {
    anchors: [[-20, 410], [170, 318], [300, 356], [420, 330], [560, 352], [660, 276], [820, 330], [940, 352], [1080, 318], [1300, 340], [1420, 312], [1540, 262], [1700, 330], [1820, 318], [1900, 292], [1990, 336], [2090, 314], [2160, 280], [2260, 338], [2340, 306], [2420, 350]],
    wings: [[[-bleed, 379], [-740, 342], [-535, 380], [-302, 334]], [[2640, 389], [2850, 337], [3110, 374], [W + bleed, 354]]],
    rough: 0.2, depth: 5, snow: { y: 322, color: '#a493be', opacity: 0.6 }, base: 600, top: '#5c4c74', bottom: '#6f5878', haze: '#8a6a80', rim: '#cbb8dc', rimOpacity: 0.45,
  }));
  out.push(`<defs><linearGradient id="obs-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a77e8c" stop-opacity="0"/><stop offset=".6" stop-color="#a77e8c" stop-opacity=".38"/><stop offset="1" stop-color="#a77e8c" stop-opacity="0"/></linearGradient></defs>`);
  out.push(`<g class="pl-fog">${rect(-bleed - 80, 360, W + 2 * bleed + 160, 90, ' fill="url(#obs-mist)"')}</g>`);
  out.push(alpineLight());
  out.push(range(r, 'obs-r2', {
    anchors: [[-20, 450], [240, 392], [520, 430], [760, 380], [980, 440], [1440, 436], [1640, 384], [1900, 420], [2140, 376], [2420, 430]],
    wings: [[[-bleed, 439], [-706, 408], [-483, 443], [-218, 395]], [[2610, 407], [2840, 443], [3210, 392], [W + bleed, 446]]],
    rough: 0.13, depth: 5, base: 600, top: '#3f3558', bottom: '#4a3d5f', haze: '#6a5170', rim: '#a996c2', rimOpacity: 0.5,
  }));
  const valley = [];
  for (let i = 0; i < 140; i += 1) {
    const x = r.chance(0.5) ? r.range(0, 860) : r.range(1540, W);
    const y = r.range(470, 500);
    valley.push(rect(x, y, r.range(1.6, 3), r.range(1.6, 2.4)));
  }
  out.push(`<g fill="#f3c47c" opacity=".75">${valley.join('')}</g>`);
  out.push(rect(-bleed, 470, W + 2 * bleed, 40, ' fill="url(#obs-mist)"'));
  const edge = rng(223);
  for (const [x0, x1] of [[-bleed, -14], [W + 12, W + bleed]]) {
    out.push(skyline(edge, { x0, x1, base: H, hMin: 51, hMax: 124, wMin: 68, wMax: 105,
      s: LIGHTS.dusk.layers.near, sunX: MOON.x, detail: 6, roofs: ['gable', 'mansard', 'stepped'], gap: [-6, 0] }));
  }
  out.push(summit(r));
  out.push(building());
  out.push(foothills(r), pines());
  return out.join('');
}
