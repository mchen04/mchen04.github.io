import { rng, n, rect, circle, fill, gear, LIGHTS, skyline, ridge, cloud, clockTowerShape, baluster } from './kit.mjs';
import { skyObservatory } from './hero.mjs';
import { nightPlate } from './night.mjs';
import { cut, stroke, row } from './cupola.mjs';
import { observatory as drawObservatory, OBSERVATORY_CUES } from './observatory.mjs';
import { act, cue, move, place, round, show, turn, walk } from './motion.mjs';

const W = 2400;
const STYLE = '<style>@media (prefers-reduced-motion:no-preference){.pl-drift,.pl-puff,.pl-spin,.pl-rev,.pl-train,.pl-twinkle,.pl-flutter,.pl-bulbs,.pl-fog,.pl-pennant,.pl-on,.flick{transform-box:fill-box;transform-origin:center}.pl-drift{animation:pc 140s linear infinite}.pl-drift:nth-of-type(2n){animation-duration:180s;animation-delay:-70s}.pl-puff{animation:psmoke 7s linear infinite}.pl-spin{animation:ps 60s linear infinite}.pl-rev{animation:ps 30s linear infinite reverse}.pl-mill{transform-box:view-box;animation:ps 24s linear infinite}.pl-train{animation:pt 46s linear infinite}.pl-twinkle{animation:pw 3.8s ease-in-out infinite alternate}.pl-twinkle:nth-of-type(2n){animation-delay:-1.4s}.pl-twinkle:nth-of-type(3n){animation-duration:5.2s}.pl-flutter{animation:pf 15s linear infinite}.pl-kite{transform-box:view-box;animation:pk 6.4s ease-in-out infinite alternate}.pl-tail{transform-box:view-box;animation:ptail 3s ease-in-out infinite alternate}.pl-bulbs{animation:pb 3.4s ease-in-out infinite alternate}.pl-draw{animation:pr 3s linear infinite}.pl-fog{animation:pd 40s ease-in-out infinite alternate}.pl-pennant{transform-origin:0 50%;animation:penn .9s ease-in-out infinite alternate}.pl-on{animation:pn 1.6s ease-out both}.pl-lamp{animation:pn 2.6s ease-out 1.1s both}.flick{animation:pl 24s step-end infinite}@keyframes pd{to{transform:translateX(70px)}}@keyframes pc{0%{transform:translateX(-90px);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translateX(90px);opacity:0}}@keyframes psmoke{0%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.5)}12%{opacity:.7}100%{opacity:0;transform:translate(38px,-70px) scale(2.1)}}@keyframes ps{to{transform:rotate(360deg)}}@keyframes pt{from{transform:translateX(1300px)}to{transform:translateX(-1700px)}}@keyframes pw{from{opacity:.35}to{opacity:1}}@keyframes pf{0%{opacity:0;transform:translate(0,0) rotate(0)}10%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translate(120px,-34px) rotate(230deg)}}@keyframes pk{from{transform:rotate(-.7deg)}to{transform:rotate(.9deg)}}@keyframes ptail{from{transform:rotate(-3.5deg)}to{transform:rotate(4.5deg)}}@keyframes pb{from{opacity:.7}to{opacity:1}}@keyframes pr{to{stroke-dashoffset:-24}}@keyframes pl{0%{opacity:1}46%{opacity:.1}71%{opacity:1}}@keyframes penn{from{transform:skewY(-20deg) scaleX(.82)}to{transform:skewY(22deg) scaleX(1.12)}}@keyframes pn{from{opacity:0}}}</style>';
const H = 600;
const FLARE = '<defs><radialGradient id="flare"><stop stop-color="#fff8e6"/><stop offset=".25" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>';
const flare = (r) => circle(0, 0, r, ' fill="url(#flare)"');
const LAPPING = move('lap', 5.2, [[[0, 5.2], [-9, -1]], [2.6, [9, 1.5]]]);

function frame(id, stops, body, bleed = 0, cues = '') {
  const grad = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const width = W + 2 * bleed;
  const scene = rect(-bleed, 0, width, H, ` fill="url(#${id}-sky)"`) + body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" preserveAspectRatio="xMidYMid slice">${STYLE}${cues && `<style>@media(prefers-reduced-motion:no-preference){${cues}}</style>${FLARE}`}<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">${grad}</linearGradient></defs>${bleed ? at(bleed, 0, scene) : scene}</svg>`;
}

function sun(id, x, y, r, core, disc, halo, glow = 0.7) {
  return `<defs><radialGradient id="${id}-glow"><stop offset="0" stop-color="${halo}" stop-opacity="${glow}"/><stop offset="1" stop-color="${halo}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${id}-disc" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="${core}"/><stop offset="1" stop-color="${disc}"/></radialGradient></defs>`
    + circle(x, y, r * 5, ` fill="url(#${id}-glow)"`) + circle(x, y, r, ` fill="url(#${id}-disc)"`);
}

function stars(r, count, y1, color, gold, y0 = 10) {
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const x = r.range(0, W);
    const y = y0 + (r.range(10, y1) - 10) * r.range(0.4, 1) * ((y1 - y0) / y1);
    dots.push(`M${n(x)} ${n(y)}h${n(r.range(1.4, 3))}v${n(r.range(1.4, 3))}h${n(-r.range(1.4, 3))}z`);
  }
  const bright = [];
  for (let i = 0; i < 9; i += 1) bright.push(circle(r.range(60, W - 60), r.range(Math.max(30, y0 + 20), y1 * 0.8), r.range(1.8, 2.6), ' class="pl-twinkle"'));
  return `<path d="${dots.join('')}" fill="${color}" opacity=".85"/><g fill="${gold}">${bright.join('')}</g>`;
}

function water(id, y, stops, glintX, glint, r, bleed = 0) {
  const g = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const streaks = [];
  for (let yy = y + 5; yy < H; yy += r.range(5, 9)) {
    const k = (yy - y) / (H - y);
    const w = 24 + k * 200 * r.range(0.6, 1.2);
    streaks.push(`M${n(glintX - w / 2 + r.range(-20, 20) * k)} ${n(yy)}h${n(w)}v1.8h${n(-w)}z`);
  }
  return `<defs><linearGradient id="${id}-water" x1="0" y1="0" x2="0" y2="1">${g}</linearGradient></defs>${rect(-bleed, y, W + 2 * bleed, H - y, ` fill="url(#${id}-water)"`)}<path d="${streaks.join('')}" fill="${glint}" opacity=".6"/>`;
}

// The 360px banner is bottom-aligned. Continue the waterfront at either
// side so a 2560px window reveals more city instead of losing the sky.
const bleed = 960;
const ink = '#251f2c', slate = '#4b3d55', shadow = '#3f334a';
const brass = '#cd9350', gilt = '#ffe2a6', lamp = '#ffd98a';
const WHEEL = { x: 1130, y: 270, tilt: 17.8 };
const at = (x, y, body, transform = '') => `<g transform="translate(${x} ${y})${transform}">${body}</g>`;
const ring = (x, y, r, c, w, face = 'none') => circle(x, y, r, ` fill="${face}" stroke="${c}" stroke-width="${w}"`);
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const pennant = cut('M0 0Q17 5 32-2L23 6 33 13Q16 18 0 13Z', '#b74839');

function panes(count, pitch, color = lamp) {
  return cut(row(count, pitch, 'v-22a7 7 0 0 1 14 0v22z'), color)
    + stroke(row(count, pitch, 'm7 0v-29m-8 11h16'), shadow, 2);
}

function districtSky(r, id, x, y, radius, banks) {
  const { sun: light, layers, cloud: c } = LIGHTS.gold;
  const out = [sun(id, x, y, radius, light.core, light.disc, light.halo, .46)];
  for (const [cx, cy, w] of banks) out.push(`<g class="pl-drift"><g opacity=".68">`,
    cloud(r, { x: cx, y: cy, w, h: w * .13, c, lx: cx < x ? 1 : -1 }),
    stroke(`M${cx - 52} ${cy}h${w + 100}m-155 8h110m-340 5h155`, c.rim, 2.5), '</g></g>');
  out.push(ridge(rng(29), { x0: -bleed, x1: W + bleed, base: 475, top: 358, rough: 17, step: 40, color: '#e8bb9a' }),
    skyline(r, { x0: 0, x1: W, base: 476, hMin: 35, hMax: 92, wMin: 22, wMax: 48, s: layers.far, sunX: x }),
    '<defs><linearGradient id="haze" x2="0" y2="1"><stop stop-color="#efb46c" stop-opacity="0"/><stop offset=".76" stop-color="#efb46c" stop-opacity=".38"/><stop offset="1" stop-color="#efb46c" stop-opacity="0"/></linearGradient></defs>',
    rect(-bleed, 160, W + 2 * bleed, 330, fill('url(#haze)')));
  return out.join('');
}

function steam(short = false, beat = 0) {
  const curl = short ? 'M-9 4C-17-13 19-15 9-34C-9-64 63-36 84-68Q82-43 48-44C18-45 43-29 23-18Q4-9 9 4Z'
    : 'M-9 4C-28-24 16-28 6-53C-3-85 74-65 80-90Q96-122 160-102Q134-102 131-90C126-66 50-86 45-54C42-35-2-35 9 4Z';
  return act('plume', cut(curl, '#c2a09a', ' opacity=".72"')
    + cut(short ? 'M-6 0Q26-27 19-32Q9-58 59-49Q20-52 25-31Q26-14-6 0' : 'M-7 1Q-15-17 11-33C58-54 7-70 78-77Q123-82 123-91Q126-75 82-72C44-67 62-44 20-30Q-2-20-7 1', '#fff8ea', ' opacity=".7"')
    + cut('M13-50Q30-74 76-68Q50-65 47-56T13-50', '#fbf0dd', ' class="pl-puff" style="--dx:-37px;--dy:49px;animation-delay:-3s"'), { delay: -beat });
}

// Pitch radii 168 and 84 put the meshed shafts 252 units apart. The
// pinion has half the teeth and turns twice as fast in reverse.
function flywheel(pinion = false) {
  const teeth = pinion ? 16 : 32;
  const radius = pinion ? 84 : 168;
  const edge = repeat(teeth, i => [[-.5,-8],[-.28,-8],[-.17,7],[.17,7],[.28,-8]].map(([t, k]) => {
    const a = (i + t) * 2 * Math.PI / teeth;
    return `${n((radius + k) * Math.cos(a))} ${n((radius + k) * Math.sin(a))} `;
  }).join(''));
  const rim = radius - 26;
  const spokes = repeat(pinion ? 6 : 8, i => `<g transform="rotate(${i * (pinion ? 60 : 45)})">`
    + cut('M-20-26Q2-68-10-112Q-13-135-44-143H41Q13-132 13-114L8-24Z', slate, ` stroke="${ink}" stroke-width="5"`)
    + stroke('M-15-29Q5-70-5-113Q-8-131-28-140M9-112L4-75', brass, 3)
    + ring(0, -128, 6, brass, 2, ink) + '</g>');
  return `<g transform="rotate(${pinion ? 11.25 : 0})"><g class="${pinion ? 'pl-rev' : 'pl-spin'}">`
    + cut(`M${edge}Z M${rim} 0a${rim} ${rim} 0 1 0-${2 * rim} 0a${rim} ${rim} 0 1 0 ${2 * rim} 0`, shadow, ` fill-rule="evenodd" stroke="${brass}" stroke-width="2.5"`)
    + ring(0, 0, rim + 9, ink, 11) + ring(0, 0, rim + 10, brass, 2)
    + `<g transform="scale(${n(rim / 142)})">${spokes}${ring(0, 0, 49, ink, 6)}${ring(0, 0, 48, brass, 2)}${ring(0, 0, 33, brass, 5, ink)}`
    + ring(0, 0, 21, gilt, 2, '#935331') + ring(0, 0, 10, ink, 5, brass) + '</g></g></g>';
}

function derrick() {
  const base = cut('M-73 80V2H82V80ZM-82-6H89V8H-82Z', shadow)
    + cut('M-65-6V-14H-27V-6ZM28-6V-14H63V-6Z', ink)
    + stroke('M-82-6H89M-73 9H82M-67 65H76', brass, 3)
    + at(-57, 54, panes(6, 22, '#ffbf70'));
  return at(1518, 382, base + stroke('M-39 0L-9-184H13L49 0M-13-155L26-115H-20L33-70H-26L43-20H-36M-103-184H82L228-262 218-278-7-197H-103Z', shadow, 7)
    + stroke('M-101-191L-6-287 214-275M-40-187L-6-287 31-187M-103-181H81L228-261M49-186L81-228 101-197 123-244 143-220 165-260 184-242 213-276', ink, 3)
    + stroke('M197-257V-138H212V-253', ink, 3, ' class="pl-rope" style="transform-origin:205px -257px"')
    + cut('M-94-182H-44V-148H-94ZM-24-150V-212H24L40-176V-150ZM-8-277L-5-319-2-277Z', slate)
    + cut('M-16-202H0V-180H-16ZM6-202H18L28-180H6Z', lamp)
    + stroke('M-34-149H47M-102-196H0L219-278M-22-211H25M-9-148L-36-3M-26-67H31M-101-191L-6-287 214-275M50-184H81L228-261', brass, 3)
    + stroke('M-83-183V-148M-58-183V-148M-96-151H-43M82-215L103-198', brass, 2)
    + ring(-6, -287, 5, brass, 2, ink)
    + act('load', act('swing', ring(205, -135, 8, brass, 3, ink) + stroke('M205-128q14 15-1 19l-31 23m31-23 32 23', ink, 3)
      + cut('M170-88H240V-42H170Z', '#614b66') + stroke('M170-88H240V-42H170ZM181-86V-43L230-86V-43', brass, 3)
      + stroke('M170-80H240M170-50H240', shadow, 2), { hub: [205, -135] }))
    + circle(-5, -301, 5, fill(lamp)));
}

// The pinion's crank pulls a rod, the rod rocks the winch lever, and the lever
// takes the crane's load up: one turn of the pinion is one lift.
const LINK = (() => {
  const tilt = (WHEEL.tilt * Math.PI) / 180;
  const crank = [WHEEL.x + 252 * Math.cos(tilt), WHEEL.y + 252 * Math.sin(tilt)];
  const winch = [1477, 366];
  const [throwOf, rod, lever] = [27, 112, 56];
  const deg = (rad) => (rad * 180) / Math.PI;
  return { crank, winch, rod, lever, poses: Array.from({ length: 25 }, (_, i) => {
    const spin = -(i / 24) * 2 * Math.PI;
    const pin = [crank[0] + throwOf * Math.cos(spin), crank[1] + throwOf * Math.sin(spin)];
    const [dx, dy] = [winch[0] - pin[0], winch[1] - pin[1]];
    const span = Math.hypot(dx, dy);
    const reach = Math.atan2(dy, dx) - Math.acos((rod ** 2 + span ** 2 - lever ** 2) / (2 * rod * span));
    const top = [pin[0] + rod * Math.cos(reach), pin[1] + rod * Math.sin(reach)];
    return { time: i / 2, spin: deg(spin), pin, reach: deg(reach), rock: deg(Math.atan2(top[1] - winch[1], top[0] - winch[0])) + 90 };
  }) };
})();

function linkage() {
  const [{ pin, reach, rock }] = LINK.poses;
  const [cx, cy] = LINK.crank;
  const [wx, wy] = LINK.winch;
  const px = (v) => v.replaceAll('px', '').replaceAll('deg', '');
  const teeth = stroke(repeat(14, i => { const a = i * Math.PI / 7; return `M${n(13 * Math.cos(a))} ${n(13 * Math.sin(a))}L${n(19 * Math.cos(a))} ${n(19 * Math.sin(a))}`; }), ink, 4);
  return stroke(`M${wx - 13} ${wy - 6}L1500 236M${wx + 13} ${wy - 6}L1510 236`, ink, 3) + stroke(`M${wx + 13} ${wy - 6}L1510 236`, brass, 1.2)
    + cut(`M${wx - 24} 386L${wx - 8} ${wy - 4}H${wx + 8}L${wx + 24} 386Z`, ink) + stroke(`M${wx - 20} 382L${wx - 6} ${wy}M${wx + 20} 382L${wx + 6} ${wy}`, brass, 2)
    + at(wx, wy, act('rock', teeth + ring(0, 0, 14, brass, 2.5, shadow) + cut(`M-6 4L-4-${LINK.lever}H4L6 4Z`, ink) + stroke(`M-3 2V-${LINK.lever - 4}`, brass, 1.6) + circle(0, 0, 4, fill(gilt)), { rest: px(place([0, 0, rock])) || 'rotate(0)' }))
    + at(n(cx), n(cy), act('crank', cut('M-11-10H24Q37-10 37 0T24 10H-11Z', ink) + stroke('M-8-7H24Q34-7 34 0T24 7H-8Z', brass, 2) + ring(0, 0, 8, brass, 3, ink)))
    + act('rod', cut(`M-9-6H${LINK.rod + 9}V6H-9Z`, ink) + stroke(`M-4-3H${LINK.rod + 4}`, gilt, 1.8) + stroke(`M-4 4H${LINK.rod + 4}`, brass, 1.4)
      + ring(0, 0, 7, ink, 2, gilt) + ring(LINK.rod, 0, 7, ink, 2, gilt), { rest: px(place([...pin, reach])) });
}

function semaphore() {
  return at(886, 462, cut('M-13 0L-7-9H7L13 0Z', ink) + stroke('M0 0V-139', ink, 7) + stroke('M-2-6V-134', brass, 1.8)
    + stroke(repeat(6, i => `M3 ${-18 - 18 * i}h8`), ink, 3) + stroke('M12-6V-126', ink, 2) + cut('M-6-139L0-150 6-139Z', brass)
    + at(0, -126, act('arm', cut('M8-8H-49V8H8Z', '#b74839') + cut('M-41-8H-34V8H-41Z', '#fff3cf') + stroke('M8-8H-49V8H8Z', ink, 2)
      + ring(14, 0, 9, ink, 3, '#ff9a4e') + ring(0, 0, 4, brass, 2, ink))));
}

function smith() {
  return at(968, 462, visitor(-23, 0, 1.3) + cut('M-1 0L3-13H-3L-9-22H27L20-13H17L21 0Z', ink) + stroke('M-9-22H27', brass, 2.5)
    + cut('M2-26H16V-22H2Z', '#ff9a4e')
    + act('spark', stroke('M8-31L0-43M11-31L12-47M15-30L26-41M17-27L31-31M3-28L-7-33', '#ffb451', 2.4), { hub: [9, -26], hidden: true })
    + act('hammer', stroke('M-21-33L-6-36 9-27', ink, 5) + cut('M3-36H16V-26H3Z', shadow) + stroke('M3-27H16', brass, 2), { hub: [-21, -34] }));
}

function carriageGear(x) {
  return ring(x, -9, 8, brass, 2, ink) + act('axle', stroke(`M${x - 6}-9h12m-6-6v12`, brass, 1.6), { hub: [x, -9] });
}

function locomotive() {
  const spokes = stroke('M-12 0H12M0-12V12M-8-8L8 8M8-8L-8 8', brass, 1.5) + cut('M-10 7Q0 18 10 7L5 3H-5Z', gilt);
  return at(40, -86, repeat(4, i => act('chuff', cut('M-9 0Q-14-14 0-15T9-2Q15 9 2 10T-9 0Z', '#fff8ea'), { delay: -.48 * i, hidden: true })))
    + at(40, -80, steam(true), ' scale(1.8 .69)')
    + cut('M0-4L15-21V-46H33V-68L25-82H55L47-68V-46H68V-55Q78-68 88-55V-46H110V-66H103V-72H169V-66H162V-16H177V-10H25L23-4Z', ink)
    + cut('M119-61H133V-42H119ZM139-61H153V-42H139Z', lamp)
    + stroke('M15-45H110M26-82H55M24-22H162M103-71H169M47-45V-25M98-45V-25', brass, 3)
    + ring(14, -38, 7, brass, 2, '#fff3cf') + ring(28, -9, 8, brass, 2, ink)
    + repeat(3, i => ring(62 + 40 * i, -16, 15, brass, 3, ink) + at(62 + 40 * i, -16, act('axle', spokes)))
    + stroke('M60-12H142', gilt, 4, ' class="pl-coupling"');
}

function coach() {
  return cut('M0-12V-52Q2-59 18-59H123Q138-59 140-52V-12ZM-6-16H146V-11H-6Z', ink)
    + stroke('M0-52H140M4-19H136', brass, 3) + at(9, -28, cut(row(7, 18, 'v-13q0-4 4-4h8v17z'), lamp)) + carriageGear(21) + carriageGear(119);
}

const FREIGHT = [
  cut('M8-40Q18-60 38-52Q56-68 82-54Q108-64 132-40Z', ink) + cut('M2-42H138L132-14H8Z', slate) + stroke('M2-42H138M24-40L28-16M70-40V-16M116-40L112-16', brass, 2.5),
  gear(70, -45, 31, 16, ` fill="${shadow}" stroke="${brass}" stroke-width="2.5"`) + ring(70, -45, 17, brass, 2, ink) + ring(70, -45, 6, gilt, 2, ink) + stroke('M30-16L52-34M110-16L88-34', ink, 4),
  cut('M10-58H62V-16H10ZM70-44H126V-16H70Z', '#614b66') + stroke('M10-58H62V-16H10ZM12-56L60-18M70-44H126V-16H70ZM72-42L124-18', brass, 2.5),
  repeat(4, i => cut(`M${14 + 30 * i}-16q-6-15 0-30h20q6 15 0 30z`, i % 2 ? '#ad7551' : '#614b66') + stroke(`M${11 + 30 * i}-24h26m-26-14h26`, brass, 2)),
];

function rolling(cars, delay, rest = '') {
  return act('train', at(817, 462, locomotive() + cars.map((car, i) => at(181 + 148 * i, 0, car)).join('')), { delay, rest });
}

// The lit coaches cross the canal upside down, broken by the same ripples.
function trainlight(delay, rest = '') {
  const dash = (y, w, shift) => cars => `M${cars + shift} ${y}h${w}`;
  const rows = [[512, 104, 12], [521, 74, 34], [531, 92, 8], [542, 52, 48], [554, 78, 20], [568, 40, 58], [582, 58, 30]];
  const d = repeat(4, i => rows.map(([y, w, shift]) => dash(y, w, shift)(998 + 148 * i)).join(''));
  return act('train', stroke(d, lamp, 4, ' opacity=".8"') + stroke('M826 520h34m-28 10h20m-26 12h30m-22 13h14', '#fff3cf', 4), { delay, rest });
}

const WORKS_CUES = (() => {
  const lift = LINK.poses.map(({ rock }) => rock);
  const [low, high] = [Math.min(...lift), Math.max(...lift)];
  const raise = ({ rock }) => -64 * ((rock - low) / (high - low));
  const poses = (name, draw) => move(name, 12, LINK.poses.map((pose) => [pose.time, draw(pose)]), 'linear');
  return '.pl-spin{animation-duration:24s}.pl-rev{animation-duration:12s}.pl-axle{animation:ps .87s linear infinite reverse}'
    + '.pl-train{animation:crossing 48s linear infinite}@keyframes crossing{from{transform:translateX(2600px)}to{transform:translateX(-2600px)}}'
    + poses('crank', ({ spin }) => [0, 0, spin]) + poses('rod', ({ pin, reach }) => [...pin, reach]) + poses('rock', ({ rock }) => [0, 0, rock])
    + poses('load', (pose) => [0, raise(pose)])
    + cue('rope', 12, LINK.poses.map((pose) => [pose.time, `transform:scaleY(${n(100 + (raise(pose) / 119) * 100) / 100})`]), 'linear')
    + turn('swing', 6, [[[0, 6], -2.4], [3, 2.6]])
    + cue('coupling', .87, round(8, .87, (a) => `transform:${place([6 * Math.cos(a), -6 * Math.sin(a)])}`), 'linear')
    + cue('chuff', 1.92, [[0, 'opacity:0;transform:translate(0,4px) scale(.35)'], [.2, 'opacity:.9;transform:translate(9px,-9px) scale(.8)'], [1.92, 'opacity:0;transform:translate(196px,-58px) scale(3)']], 'linear')
    + cue('plume', 7, [[[0, 7], 'transform:skewX(3deg) scaleY(.97)'], [3.5, 'transform:skewX(-7deg) scaleY(1.06)']])
    + turn('arm', 24, [[[0, 7.2], -44], [7.6, 5], [7.9, -4], [8.2, 0], [19.6, 0], [20.1, -48], [[20.5, 24], -44]], 'ease-out')
    + turn('hammer', 1.6, [[0, 0], [.7, -76], [.95, -70], [1.12, 3], [[1.2, 1.6], 0]], 'ease-in')
    + cue('spark', 1.6, [[[0, 1.08], 'opacity:0;transform:scale(.3)'], [1.14, 'opacity:1;transform:scale(.75)'], [[1.5, 1.6], 'opacity:0;transform:scale(1.7)']], 'ease-out')
    + LAPPING;
})();

function viaduct() {
  const truss = cut('M-22 146V25H22V101C78 5 342 5 398 101V25H420V146H395C360 14 60 14 25 146Z', ink)
    + stroke('M24 134C66 14 354 14 396 134M-30 44H30M-25 58H25M-17 70V140M17 70V140', brass, 3)
    + stroke('M22 99L62 23 85 60 112 24 128 46M398 99L358 23 335 60 308 24 292 46', shadow, 5)
    + ring(0, 91, 9, brass, 2, slate);
  return at(-1320, 462, `<defs><g id="span">${truss}</g></defs>` + repeat(12, i => `<use href="#span" x="${420 * i}"/>`)
    + cut('M0-1H5040V26H0Z', ink) + stroke('M0 0H5040M0 21H5040', brass, 3)
    + stroke('M0 11H5040', slate, 9, ' stroke-dasharray="4 14"'));
}

function freightYard(x, y, scale) {
  return at(x, y, cut('M-142 252V60L-71 8 0 60 71 8 142 60V252Z', '#614b66')
    + cut('M-146 66V54L-71 0 0 53 71 0 146 54V66L71 13 0 66-71 13ZM-142 133H142V145H-142Z', shadow)
    + stroke('M-146 54L-71 0 0 53 71 0 146 54M0 62V145M-142 133H142', brass, 3)
    + at(-129, 113, panes(6, 20)) + at(14, 113, panes(6, 20))
    + ring(-71, 51, 12, brass, 3, ink) + ring(71, 51, 12, brass, 3, ink), ` scale(${scale})`);
}

function ripples(r, lit) {
  const bands = [[], []];
  for (let x = -bleed; x < W + bleed; x += 44) {
    const band = bands[lit(x) || r.chance(.18) ? 1 : 0];
    for (let i = 1; i < 10; i++) band.push(`M${x + r.int(-22, 8)} ${470 + 13 * i + r.int(-4, 4)}h${r.int(9, 54)}`);
  }
  return stroke(bands[0].join(''), shadow, 2, ' opacity=".28" class="pl-lap"')
    + stroke(bands[1].join(''), lamp, 2.5, ' opacity=".6" class="pl-lap" style="animation-delay:-2.6s"');
}

function works() {
  const r = rng(101);
  const out = [districtSky(r, 'w', 961, 247, 106, [[62, 135, 336], [2013, 122, 387]])];
  for (const [x0, x1] of [[-bleed, 587], [1820, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 470, hMin: 59, hMax: 169, wMin: 62, wMax: 126,
      s: LIGHTS.gold.layers.mid, sunX: 961, roofs: ['gable', 'flat', 'stepped', 'dome'], detail: 6 }));
  }
  for (const [x, y, k, plume] of [[-211, 187, 1.1, 1], [305, 212, 1, 0], [655, 181, 1.2, 1], [728, 217, 1, 2], [805, 251, .8, 0], [1910, 206, 1.2, 2], [2106, 256, .8, 0], [2617, 222, 1.1, 1]]) {
    out.push(at(x, y, (plume ? steam(plume === 2, k * 3) : '') + cut('M-12 0H12L21 281H-21Z', slate)
      + stroke('M-17 0H17M-15 10H15M-15 40H15M-17 93H17', ink, 6)
      + stroke('M-17-3H17M11 4L19 227M-15 40H15', brass, 2), ` scale(${k})`));
  }
  out.push(derrick(), at(WHEEL.x, WHEEL.y, cut('M-96 205L-10-8H10L96 205H63L0 34-63 205ZM196 205L231 71H249L280 205Z', shadow)
    + `<g transform="rotate(${WHEEL.tilt})">${flywheel()}${at(252, 0, flywheel(true))}</g>`), linkage(), smith(),
    cut('M820 462V427H946V462ZM1622 462V402L1657 378 1692 402V462Z', '#937482'),
    at(857, 443, cut(row(6, 12, 'v-6h6v6z'), lamp)), at(1631, 417, cut(row(4, 15, 'v-8h6v8z'), lamp)),
    freightYard(-194, 320, 1.1), freightYard(300, 287, 1.2), freightYard(1942, 304, 1), freightYard(2540, 295, 1.3));
  for (const [x, y, k] of [[-637, 286, 1.25], [570, 292, 1.2], [2074, 345, .95], [2907, 272, 1.26]]) {
    out.push(at(x, y, cut('M0 184V52L41 0H168L210 52V184Z', slate)
      + cut('M-8 52L40-3H170L218 52ZM0 56H210V65H0Z', shadow)
      + stroke('M-8 52L40-3H170L218 52ZM4 68V166M0 130H210', brass, 2)
      + at(49, 42, cut(row(5, 25, 'l17-32v32z'), '#ffbf70'))
      + at(14, 112, panes(9, 21)), ` scale(${k})`));
  }
  out.push(water('canal', 466, [[0, '#f1c590'], [1, '#c98a7f']], 961, gilt, r, bleed),
    ripples(r, x => x < 810 || x > 1800), trainlight(-23.4), semaphore(),
    rolling(Array(4).fill(coach()), -23.4), rolling(FREIGHT.map((goods) => goods + cut('M-6-16H146V-11H-6Z', ink) + stroke('M-4-16H144', brass, 2) + carriageGear(21) + carriageGear(119)), -47.4, 'translate(-2700 0)'), viaduct());
  return frame('works', [[0, '#f6ecd8'], [0.5, '#f3d7aa'], [0.7, '#eebd8d'], [1, '#e5a07d']], out.join(''), bleed, WORKS_CUES);
}

function observatory() {
  return frame('obs', [[0, '#121830'], [0.4, '#232849'], [0.7, '#3f3760'], [0.88, '#6a4d6c'], [1, '#8f6474']], drawObservatory(bleed), bleed, OBSERVATORY_CUES);
}

// One gust crosses the square from the west every nine seconds. Whatever hangs,
// stands or flies at x answers when the front reaches x, never before.
const GUST = 9;
const front = (x) => (x - 600) / 640 - GUST;
const hanging = (x, body, hub) => act('hang', body, { delay: front(x), hub });

const MARKET_CUES = turn('hang', GUST, [[0, 0], [.5, -21], [1.2, 9], [1.9, -14], [2.6, 5], [3.4, -8], [4.4, 3], [5.6, -4], [7.2, 1.5], [GUST, 0]])
  + turn('stem', GUST, [[0, 0], [.6, 15], [1.2, 6], [1.8, 12], [2.8, 2], [3.8, 6], [5.4, -1], [7, 2], [GUST, 0]])
  + cue('frill', GUST, [[[0, GUST], 'transform:none'], [.5, 'transform:skewX(-24deg) scaleY(.62)'], [1, 'transform:skewX(-6deg) scaleY(1.25)'], [1.6, 'transform:skewX(-18deg) scaleY(.75)'], [2.4, 'transform:skewX(-3deg) scaleY(1.15)'], [3.4, 'transform:skewX(-9deg) scaleY(.92)'], [5.5, 'transform:none']])
  + cue('scarf', 1.1, [[[0, 1.1], 'transform:skewY(9deg) scaleX(1.05)'], [.55, 'transform:skewY(-12deg) scaleX(.88)']])
  + cue('mill', GUST, round(18, GUST, (a) => `transform:rotate(${n((a * 90) / Math.PI + 24 * (Math.sin(a - .6) + Math.sin(.6)))}deg)`), 'linear')
  + move('kite', GUST, [[[0, GUST], [0, 0, 0]], [.8, [0, 0, 5, 1.05]], [1.6, [0, 0, 1.5, .98]], [2.5, [0, 0, 4, 1.03]], [4.2, [0, 0, -2.6, .97]], [6.2, [0, 0, 1.6, 1.01]], [7.6, [0, 0, -1.6, .99]]])
  + turn('tail', 2.25, [[[0, 2.25], -11], [1.12, 13]])
  + turn('tug', GUST, [[[0, GUST], 0], [.8, 3], [1.5, .5], [2.5, 2.4], [4, -1.2], [6.2, .8]])
  + cue('petal', GUST, [[0, 'opacity:0;transform:translate(0,0) rotate(0)'], [.4, 'opacity:1;transform:translate(14px,-16px) rotate(60deg)'], [2.2, 'opacity:1;transform:translate(150px,-66px) rotate(420deg)'], [4, 'opacity:1;transform:translate(290px,-12px) rotate(700deg)'], [5.2, 'opacity:0;transform:translate(390px,40px) rotate(900deg)'], [GUST, 'opacity:0;transform:translate(390px,40px)']], 'linear')
  + cue('orange', 18, [[[0, 1.1], 'transform:translate(-40px,-32px)'], [1.5, 'transform:translate(-8px,-31px) rotate(160deg)'], [1.8, 'transform:translate(6px,0) rotate(260deg)'], [2, 'transform:translate(17px,-9px) rotate(330deg)'], [2.2, 'transform:translate(27px,0) rotate(400deg)'], [4.6, 'transform:translate(116px,0) rotate(910deg)'], [[5.2, 9.2], 'transform:translate(118px,0) rotate(930deg)'], [10.8, 'transform:translate(250px,-9px) rotate(1900deg)'], [[12.6, 18], 'transform:translate(330px,-9px) rotate(2400deg)']], 'linear')
  + turn('paw', 18, [[[0, 8.4], 0], [8.9, -64], [9.2, 12], [[9.8, 18], 0]])
  + turn('cattail', 18, [[[0, 4.4, 18], 0], [5, 22], [5.6, -8], [6.4, 20], [7.2, -8], [8, 16], [9.2, -14], [10.2, 8], [12, -4], [15, 9]])
  + move('cross', 27, [[0, [0, 0]], [[14.5, 27], [372, 0]]], 'linear')
  + cue('gait', .84, [[[0, .84], 'transform:none'], [.42, 'transform:translateY(-2.5px) rotate(2.5deg)']])
;

function mill() {
  const sail = cut('M1-36V-138H27L22-36Z', '#ad7551')
    + stroke('M1-141V0M22-36L27-138H0M0-36H22M0-62H24M0-87H25M0-112H26', ink, 4)
    + stroke('M0-138H27L22-36M13-137L11-36M-2-141V-11', gilt, 2);
  return at(849, 225, cut('M-68 270L-40 0H40L68 270Z', slate)
    + cut('M-54 4Q-28-3 0-64Q27-3 54 4ZM10 5H40L68 270H25ZM-65 104H65L48 121H-48Z', shadow)
    + stroke('M-54 4H54M0-68Q26-6 54 4M40 5L66 190M-66 103H66M-66 87H66', brass, 3)
    + at(-63, 104, stroke(row(10, 14, 'v-18'), ink, 3)) + at(-7, 71, panes(1, 0))
    + '<g class="pl-mill"><g transform="rotate(27)">'
    + repeat(4, i => `<g transform="rotate(${90 * i})">${sail}</g>`) + '</g></g>'
    + ring(0, 0, 15, brass, 4, ink) + circle(0, 0, 6, fill(gilt)));
}

function kite(x, y, anchor, color, angle, scale, swallow = false) {
  const wing = cut('M0-39Q-18-20-100-49Q-76 1-42 4L-59 14Q-28 22-9 11L-35 64L0 37Z', color, ` stroke="${brass}" stroke-width="2"`)
    + cut('M-93-43Q-46-4-9-16Q-43 11-93-43M-42 12L-18 2-9 7ZM-24 48L-4 11-4 27Z', lamp)
    + stroke('M-98-47Q-60-10 0-9M-82-23Q-55 5-27-2', '#813444', 2);
  const silk = swallow ? wing + `<g transform="scale(-1 1)">${wing}</g>`
    + cut('M0-42L9-9 0 32-9-9Z', ink) + cut('M0-27L4-9 0 10-4-9Z', gilt)
    : cut('M0-48L35-10 0 48-35-10Z', color, ` stroke="${brass}" stroke-width="2"`)
      + cut('M0-48L35-10 0-15-35-10ZM-23 2L0 18 23 2 0 34Z', lamp) + stroke('M0-48V48', ink, 2);
  const tail = stroke('M0 35C-19 80 66 56 46 105S81 131 99 153', color, 3)
    + cut('M3 49l15 17 1-14-17 10ZM34 86l23 13-2-16-18 18ZM34 130l18 12 3-14-20 14Z', brass);
  return `<g class="pl-kite" style="transform-origin:${anchor}px 524px;animation-delay:${n(front(x))}s">`
    + stroke(`M${anchor} 524Q${x - 42} 324 ${x} ${y}`, '#6b5363', 1.8)
    + at(x, y, silk + `<g class="pl-tail" style="transform-origin:0px 35px">${tail}</g>`, ` rotate(${angle}) scale(${scale})`) + '</g>';
}

function festoon(x, y, length, sag, count) {
  return at(x, y, stroke(`M0 0q${length / 2} ${2 * sag} ${length} 0`, ink, 3)
    + `<g class="pl-bulbs">` + repeat(count - 1, i => {
      const t = (i + 1) / count;
      return at(n(t * length), n(4 * sag * t * (1 - t)), hanging(x + t * length,
        cut('M-2 0H2V9H7V34H-7V9H-2Z', ink) + cut('M-6 11Q-16 21-6 31H6Q16 21 6 11Z', i % 3 ? lamp : '#f48852')
        + stroke('M0 11Q-6 20 0 30', '#fff3cf', 3)
        + stroke('M0 34V42M-3 42H3', brass, 1.6)));
    }) + '</g>');
}

function visitor(x, y, scale, coat = ink) {
  return at(x, y, circle(0, -36, 6, fill(ink)) + cut('M-4-30H4L9-9H-10Z', coat)
    + stroke('M-4-12L-5 0M3-12L6 0', ink, 4, ' class="pl-boots"') + stroke('M-5-30H4', brass, 2), ` scale(${scale})`);
}

function wares(kind) {
  if (kind === 'pottery') return repeat(6, i => at(i * 27 - 68, 125,
    cut('M-7-4Q-14-14-5-24L-7-31H7L5-24Q14-14 7-4Z', i % 2 ? '#669797' : '#bf6543')
    + stroke('M-9-15H9M-7-30H7', gilt, 3), ` scale(1 ${i % 2 ? 1 : 1.45})`));
  if (kind === 'bread') return repeat(4, i => at(i * 40 - 60, 121,
    cut('M-17-1Q-26-20-4-24Q12-28 18-12L16-1Z', '#db8d40')
    + stroke('M-11-19L-6-11M-1-22L4-14M9-20L13-12', gilt, 3)));
  return repeat(3, i => at(i * 58 - 58, 115, cut('M-25-4H25L19 13H-19Z', '#9b5844')
    + cut('M-22-4q-2-12 8-10q4-12 15-5q10-10 13 5q8-3 8 10Z', [lamp, '#d56641', '#97a578'][i])
    + stroke('M-24-3H24M-21 5H21', brass, 3)));
}

// Hung under the awning in front of the counter: cups, pretzels, or garlic.
const HUNG = {
  pottery: stroke('M0-2V6', ink, 2) + cut('M-7 6H7L5 19H-5Z', '#cd9350') + stroke('M7 9q7 1 1 7M-7 9H7', gilt, 2),
  bread: stroke('M0-2V5', ink, 2) + stroke('M0 21C-13 13-9 3-3 6S7 15 3 20M0 21C13 13 9 3 3 6S-7 15-3 20', '#db8d40', 3.2),
  fruit: stroke('M0-2V22', '#49706b', 2) + repeat(3, i => cut(`M-${7 - i} ${8 + 6 * i}q${7 - i}-9 ${14 - 2 * i} 0q-${7 - i} 7-${14 - 2 * i} 0z`, i % 2 ? '#fff3cf' : '#97a578')),
};

function shop(x, y, k, cloth, kind) {
  const stripes = repeat(9, i => {
    const a = (i - 4.5) * 20, b = (i - 4.5) * 26;
    return cut(`M${a} 0h20L${b + 26} 50v5q-13 20-26 0v-5Z`, i % 2 ? '#ffdc9d' : cloth);
  });
  return at(x, y, cut('M-100 0H100V200H-100Z', ink)
    + cut('M-88 53H88V125H-88Z', '#8d5350') + at(-72, 112, panes(5, 32), ' scale(1 1.8)')
    + visitor(kind === 'fruit' ? 17 : -34, 130, 1.5) + wares(kind) + cut('M-109 124H109V138H-109Z', slate)
    + stroke('M-105 125H105M-89 52V124M89 52V124M-84 149H84V184H-84Z', brass, 3)
    + [-52, 2, 62].map(hx => at(hx, 58, hanging(x + hx * k, HUNG[kind]))).join('')
    + stripes + repeat(9, i => at(26 * i - 104, 57, act('frill', cut('M-13-2H13V3Q0 23-13 3Z', i % 2 ? '#fbf0dd' : cloth) + stroke('M-12 5Q0 20 12 5', brass, 1.6), { delay: front(x + (26 * i - 104) * k) })))
    + stroke('M-117 50H117M-95-2H95', ink, 4) + stroke('M-117 48H117M-96-4H96', gilt, 2), ` scale(${k})`);
}

function flowerCart() {
  const blooms = [-82, -50, 16, 44, 81].map((x,i) => at(x, 0, act('stem',
    cut('M-5 1Q-33-51-24-56Q-5-46-2-18L4-65Q15-47 7-27Q29-61 25-41L7 4Z', '#49706b')
    + cut('M-18-33Q-31-57-12-51Q-7-74 4-58Q22-72 16-49Q32-49 18-36Q0-47-18-33Z', i % 2 ? '#dc7046' : lamp)
    , { hub: [0, -14], delay: front(1650 + x) })
    + cut('M-15-21H15L9 1H-9Z', '#b36047') + stroke('M-15-21H15', gilt, 3), ` scale(1 ${[.8,1.2,1,.8,1.4][i]})`)).join('')
    + repeat(9, i => at(24 * i - 92, -48 - 13 * (i % 3), act('petal', cut('M-6 0Q-1-8 7-3Q3 6-6 0Z', i % 3 ? '#dc7046' : lamp), { delay: front(1640) + .34 * (i % 5), hidden: true })));
  return at(1650, 539, visitor(-13, -2, 1.94) + stroke('M-32-46L-49-34-46-22M6-46L20-55', ink, 7) + blooms
    + cut('M-117-5H118L108 24H-108Z', slate) + stroke('M-116-4H116M-108 20H108', brass, 4)
    + [-74, 74].map(x => at(x, 31, ring(0, 0, 25, ink, 7, shadow) + ring(0, 0, 23, brass, 2)
      + stroke('M-22 0H22M0-22V22M-15-15L15 15M15-15L-15 15', brass, 2))).join(''));
}

function market() {
  const r = rng(303), L = LIGHTS.gold;
  const out = [districtSky(r, 'm', 1456, 207, 92, [[220, 154, 383], [1840, 177, 465]]),
    skyline(r, { x0: 0, x1: W, base: 508, hMin: 44, hMax: 150, wMin: 45, wMax: 86, s: L.layers.mid, sunX: 1456, detail: 4, roofs: ['mansard', 'gable', 'cone'] }),
    mill(), cut('M0 483H2400V600H0Z', '#937482'), cut('M1162 483H1288L1481 600H901Z', '#f6d6a6'),
    cut('M1470 485L1633 491 1810 600H1515ZM1160 483H1290L1319 501H1121Z', '#fbe6b0', ' opacity=".3"'),
    stroke('M1034 574h242m-125-27h215m-287 37h82m24-74h85m-11 18h64m-199 4h83', '#d6a38f', 4),
    kite(1040, 189, 965, '#386883', -15, .83), kite(1630, 152, 1642, '#ac603d', 16, .68),
    kite(1262, 126, 1214, '#b74839', 13, 1, true)];
  for (const [x0, x1] of [[-bleed, 670], [1786, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 604, hMin: 180, hMax: 308, wMin: 88, wMax: 152,
      s: L.layers.near, sunX: 1456, detail: 8, dark: true, roofs: ['gable', 'mansard', 'cone'] }));
  }
  for (const x of [600, 1032, 1432, 1829]) out.push(stroke(`M${x} 330V600`, ink, 7), ring(x, 329, 7, ink, 4, brass));
  const stroller = (coat, k, hat) => act('gait', visitor(0, 0, k, coat) + hat);
  const parasol = stroke('M9-24V-49', brass, 2) + cut('M-14-47Q-8-66 9-66T32-47Q20-52 9-47Q-2-52-14-47Z', '#b74839') + stroke('M9-66Q1-58 0-49M9-66Q17-58 18-49', gilt, 1.6);
  out.push(festoon(600, 342, 432, 38, 7), festoon(1032, 342, 400, 66, 7), festoon(1432, 342, 397, 55, 7),
    act('cross', at(1008, 517, stroller('#a8574a', 1.05, parasol)) + at(978, 518, stroller('#614b66', .92, cut('M-9-39H9L5-49H-5Z', ink))), { delay: -4 }),
    at(1108, 588, act('orange', circle(0, -9, 9, ` fill="#dc7046" stroke="${ink}" stroke-width="1.5"`) + stroke('M-4-15q-3 3-2 7', gilt, 2) + cut('M1-17q5-7 9-2q-4 4-9 2z', '#49706b'), { hub: [0, -9], rest: 'translate(118 0)' })),
    shop(753, 431, 1, '#a14c3f', 'pottery'), shop(995, 454, .82, '#b87a39', 'bread'),
    shop(1410, 450, .86, '#357175', 'fruit'), flowerCart(),
    visitor(1150, 518, .86, '#614b66'), visitor(1129, 518, .7), visitor(1294, 541, .92),
    cut('M1111 582Q1190 575 1270 583Q1196 587 1111 582Z', '#a3828c', ' class="pl-ground"'),
    act('tug', visitor(1188, 581, 1.5) + stroke('M1187 541L1207 536 1214 524M1181 541L1166 553', ink, 6)
      + act('scarf', cut('M1194 535Q1167 546 1146 533Q1151 547 1162 546L1153 552Q1176 549 1194 541Z', '#b74839'), { hub: [1194, 537] }), { hub: [1188, 581], delay: front(1262) }),
    act('cattail', stroke('M1238 579q-17 2-14-11t-4-9', ink, 4), { hub: [1238, 579] }),
    cut('M1232 581Q1232 564 1245 564L1243 554L1251 559L1258 554L1256 566L1252 580Z', ink),
    act('paw', stroke('M1240 573L1230 580', ink, 4.5, ' stroke-linecap="round"'), { hub: [1240, 573] }));
  return frame('market', [[0, '#f7e9cf'], [0.5, '#f5d2a0'], [0.75, '#f0b585'], [1, '#e79b78']], out.join(''), bleed, MARKET_CUES);
}

function rotunda() {
  const ribs = [-.93, -.73, -.42, 0, .42, .73, .93].map(k => `M${n(16 * k)}-137Q${n(151 * k)}-110 ${n(151 * k)} 0`).join('');
  return at(1200, 221,
    '<defs><linearGradient id="patina" x1="0" y1=".3" x2="1" y2=".6"><stop stop-color="#ffe2a6"/><stop offset=".23" stop-color="#a3828c"/><stop offset=".47" stop-color="#614b66"/><stop offset="1" stop-color="#3f334a"/></linearGradient></defs>'
    + cut('M-153 0Q-136-132 0-142Q136-132 153 0Z', 'url(#patina)', ` stroke="${ink}" stroke-width="4"`)
    + stroke(ribs, shadow, 6) + stroke(ribs, brass, 2.8, ' transform="translate(-2 0)"')
    + stroke('M-152-4Q-135-133 0-142M-149-20H149M-145-27H145', gilt, 2.5)
    + cut('M-27-139V-148H-18V-179H-24Q-7-186 0-209Q7-186 24-179H18V-148H27V-139Z', shadow)
    + cut('M-12-155V-173H12V-155Z', lamp) + stroke('M-4-175V-154M4-175V-154', ink, 3)
    + stroke('M-28-139H28M-23-179H22M0-193V-209', brass, 3) + circle(0, -204, 4, fill(gilt))
    + cut('M-162-6H162V4L149 14V77L182 77 192 125H-192L-182 77H-149V14L-162 4Z', slate)
    + cut('M-161 1H161L149 17H-149ZM-162 66H162V82H-162Z', ink)
    + stroke('M-162-6H162M-153 11H153M-162 66H162M-149 83H149M-179 74H179', brass, 3)
    + at(-132, 58, panes(11, 25), ' scale(1 1.22)')
    + repeat(11, i => at(25 * i - 132, 58, act('lantern', cut('M-3 1v-28q10-14 20 0v28z', '#fff8e6') + stroke('M7 0v-34', shadow, 2) + circle(7, -10, 4, fill('#ff9a4e')), { delay: .4 * i - 10, hidden: true })))
    + at(-140, 64, stroke(row(12, 25, 'v-47'), brass, 2.5)));
}

function gallery() {
  return cut('M142 472V341L178 296H413L456 347V476Z', '#614b66')
    + cut('M148 339L177 292H420L465 339ZM165 343H439V356H165ZM168 442H466V467H168Z', shadow)
    + stroke('M146 339H463M180 294H410M175 449H466', brass, 3)
    + at(199, 433, panes(5, 22), ' scale(1.6 2.2)')
    + at(202, 333, cut(row(5, 34, 'l6-13 9-3 7 7v9z'), ink) + stroke(row(5, 34, 'l6-13 9-3 7 7'), brass, 2))
    + cut('M373 472V286L361 275Q396 249 415 160Q432 249 467 275L455 286V472Z', slate)
    + cut('M361 275Q396 249 415 160Q432 249 467 275ZM390 465V375A25 25 0 0 1 440 375V465Z', shadow)
    + stroke('M415 143V175L394 275M415 175L436 275M362 275H467M372 284H455M368 337H461M378 350V455M451 350V455', brass, 2.5)
    + circle(415, 155, 5, fill(brass)) + ring(415, 385, 13, brass, 3, lamp) + at(388, 326, panes(3, 20));
}

function portico() {
  const column = cut('M-16 0H16V9H10L12 86H16V96H-16V86H-12L-10 9H-16Z', '#614b66')
    + stroke('M-16 0H16M-16 8H16M-9 10L-11 86M-15 86H15M-16 95H16', brass, 2.5)
    + stroke('M-2 13V82M5 13V82', shadow, 3);
  return at(1200, 362, cut('M-192 0H192V105H-192Z', ink)
    + cut('M-208-14L0-85 208-14V-2L191 6H-191L-208-2Z', slate, ` stroke="${ink}" stroke-width="4"`)
    + cut('M-162-22L0-74 162-22Z', shadow)
    + stroke('M-210-14L0-85 210-14ZM-163-22L0-74 163-22ZM-202-4H202', brass, 3)
    + ring(0, -45, 17, brass, 4, ink) + circle(0, -45, 10, fill(lamp))
    + at(0, -45, act('rose', stroke('M0-13V-6M0 13V6M-13 0H-6M13 0H6M-9-9L-4-4M9 9L4 4M9-9L4-4M-9 9L-4 4', brass, 2.4) + ring(0, 0, 4, brass, 1.6, '#fff3cf')))
    + stroke('M-103-30L-29-46M103-30L29-46M-45 103V59A45 45 0 0 1 45 59V103', brass, 3)
    + cut('M-36 103V59A36 36 0 0 1 36 59V103Z', lamp)
    + stroke('M0 22V103M-38 60H38M-26 34L0 60 26 34M-23 103V62M23 103V62', shadow, 4)
    + at(-163, 88, panes(3, 39), ' scale(1 2)') + at(71, 88, panes(3, 39), ' scale(1 2)')
    + [-177,-138,-99,-60,60,99,138,177].map(x => at(x, 6, column)).join('')
    + cut('M-196 103H196L242 153H-242Z', shadow)
    + stroke(repeat(7, i => `M${-196 - i * 7} ${104 + 8 * i}h${392 + i * 14}`), '#f6dcaa', 3)
    + act('fan', cut('M-30 104H30L74 152H-74Z', lamp, ' opacity=".38"'), { hub: [0, 104] })
    + visitor(-12, 106, .83) + act('reader', act('step', visitor(66, 126, 1, '#a8574a') + cut('M71 104H82V113H71Z', '#fff3cf')))
    + act('reader', act('step', visitor(91, 126, .79, '#614b66'), { delay: -.3 }), { delay: .5 - SHELF }));
}

// Pages leave through the lantern above the dome, beat like wings on the wind,
// and one of them comes down to the boat waiting on the canal.
const SHELF = 16;
const PAGES = [[1410, 195, -29, 1, 0], [1516, 134, 20, .73, 3.1], [1620, 99, -18, .82, 6.4], [1780, 127, 23, .62, 9.6], [1934, 82, -10, .46, 12.7]];

function leaves() {
  const half = cut('M0-7Q9-16 24-13L18 12Q7 11 0 18Z', lamp, ' stroke="#ac734b" stroke-width="2"');
  const sheet = cut('M-24-13Q-10-16 0-7Q9-16 24-13L18 12Q7 11 0 18Q-6 11-19 11Z', '#fff3cf', ' stroke="#ac734b" stroke-width="2"')
    + cut('M0-7Q9-16 24-13L18 12Q7 11 0 18Z', lamp) + stroke('M0-7V17M-17-6L-6-2M-15 1L-7 4', '#8a6a5a', 2);
  const letter = cut('M-24-13Q-10-16 0-7L0 18Q-6 11-19 11Z', '#fff3cf', ' stroke="#ac734b" stroke-width="2"') + half
    + stroke('M-17-6L-6-2M-15 1L-7 4M6-3L17-7M6 4L15 1', '#8a6a5a', 1.8);
  return PAGES.map(([x, y, a, k, start], i) => act(`page${'abcde'[i]}`, at(x, y, act('beat', sheet, { delay: -.17 * i }), ` rotate(${a}) scale(${k})`), { delay: start - SHELF })).join('')
    + act('letter', act('beat', letter), { hidden: true });
}

const LIBRARY_CUES = (() => {
  const from = [1200, 38];
  const flight = PAGES.map(([x, y, a], i) => cue(`page${'abcde'[i]}`, SHELF, [0, .6, 2, 4, 6.5, 9, 12, 15, SHELF].map((t) => {
    const go = t / SHELF;
    const ease = go ** .82;
    const px = from[0] + (x + 620 - from[0]) * ease;
    const py = from[1] + (y - from[1]) * Math.sin(Math.min(1, go * 1.9) * Math.PI / 2) + 24 * Math.sin(go * 9 + i) * Math.min(1, go * 4);
    return [t, `opacity:${t < .5 || t > 15.5 ? 0 : 1};transform:translate(${n(px)}px,${n(py)}px) rotate(${n(9 * Math.sin(go * 11 + i))}deg) scale(${n(Math.min(1, .3 + go * 4) * 10) / 10}) translate(${-x}px,${-y}px)`];
  })));
  return flight.join('')
    + cue('beat', .84, [[[0, .84], 'transform:none'], [.42, 'transform:scale(.62,1.12) translateY(-5px)']])
    + cue('letter', SHELF, [[[0, .8], 'opacity:0;transform:translate(1206px,36px) scale(.3)'], [1.4, 'opacity:1;transform:translate(1262px,52px) rotate(14deg) scale(.7)'], [3, 'opacity:1;transform:translate(1390px,142px) rotate(-22deg)'], [4.4, 'opacity:1;transform:translate(1326px,226px) rotate(20deg)'], [6, 'opacity:1;transform:translate(1470px,316px) rotate(-22deg)'], [7.4, 'opacity:1;transform:translate(1432px,392px) rotate(18deg)'], [8.8, 'opacity:1;transform:translate(1566px,464px) rotate(-12deg) scale(.9)'], [[9.7, 12.6], 'opacity:1;transform:translate(1553px,512px) rotate(8deg) scale(.7)'], [[13.6, SHELF], 'opacity:0;transform:translate(1546px,524px) scale(.4)']])
    + turn('catch', SHELF, [[[0, 7.6, 13, SHELF], 0], [[9.2, 12], -46]])
    + move('surge', 4, [[[0, 4], [-8, 0, .5]], [1, [22, -2, -1.2]], [2.4, [8, 1, .6]]])
    + turn('oar', 4, [[[0, 4], -13], [1.1, 15], [2, 6]])
    + turn('lean', 4, [[[0, 4], 5], [1.1, -7]])
    + cue('eddy', 4, [[[0, .7], 'opacity:0;transform:scale(.2)'], [1.1, 'opacity:.9;transform:scale(.5)'], [3.4, 'opacity:0;transform:translate(-46px,0) scale(1.7)'], [4, 'opacity:0;transform:scale(.2)']], 'linear')
    + show('lantern', 11, [[[0, .9, 11], 0], [[.25, .55], 1]], 'linear')
    + turn('rose', 24, [[0, 0], [24, 360]], 'linear')
    + cue('fan', SHELF, [[[0, 1, SHELF], 'opacity:.35;transform:scaleX(.5)'], [[2.4, 7], 'opacity:1;transform:scaleX(1)'], [9, 'opacity:.35;transform:scaleX(.5)'], [[12, 15], 'opacity:1;transform:scaleX(1)']])
    + cue('reader', SHELF, [[[0, 1.4], 'opacity:0;transform:translate(-66px,-30px)'], [2.2, 'opacity:1;transform:translate(-62px,-24px)'], [[6.4, 11], 'opacity:1;transform:none'], [14.4, 'opacity:1;transform:translate(-62px,-24px)'], [[15, SHELF], 'opacity:0;transform:translate(-66px,-30px)']])
    + cue('step', .7, [[[0, .7], 'transform:none'], [.35, 'transform:translateY(-2.4px)']])
    + cue('gull', 1, [[[0, 1], 'transform:scaleY(1)'], [.5, 'transform:scaleY(-.35)']])
    + move('glide', 18, [[[0, 18], [0, 0]], [5, [66, -34]], [9, [128, 6]], [13, [60, 26]]])
    + cue('flag', 1.2, [[[0, 1.2], 'transform:skewY(-13deg) scaleX(.9)'], [.6, 'transform:skewY(12deg) scaleX(1.08)']])
    + LAPPING;
})();

function gulls(lines, color) {
  return act('glide', lines.map((d, i) => cut(d, color, ` class="pl-gull" style="transform-box:fill-box;transform-origin:50% 60%;animation-delay:-${n(i * .37)}s;animation-duration:${n(.95 + i * .14)}s"`)).join(''));
}

function canal(r) {
  const out = [water('lib', 469, [[0, '#f1c590'], [.45, '#e3a27f'], [1, '#c98a7f']], 890, '#fff6e6', r, bleed),
    cut('M745 470H1655L1600 506H1419L1459 519H950L1011 502H796Z', shadow, ' opacity=".45"')];
  out.push(ripples(r, x => x > 782 && x < 1611));
  for (const side of [-1, 1]) out.push(at(1200, 0, gallery()
    + cut('M161 460H485V476H161ZM485 506V441H2170V506H2137' + 'q-99-99-198 0h-38'.repeat(7) + 'Z', shadow)
    + stroke('M160 459H485M485 440H2170M485 425H2170', brass, 3)
    + at(485, 441, stroke(row(85, 20, 'v-17'), ink, 3))
    + repeat(8, i => at(497 + 236 * i, 441, stroke('M0 0V-49', ink, 5) + ring(0, -48, 9, ink, 3, lamp))), ` scale(${side} 1)`));
  out.push(at(1440, 568, stroke('M-52 16H-14M-88 24H-30M-120 14H-66', gilt, 3, ' class="pl-lap"') + act('surge',
    act('lean', visitor(52, -10, 1.13, '#a8574a'), { hub: [52, -10] })
    + act('oar', stroke('M6-62L75 7M50-38L34-45 24-45', ink, 4) + stroke('M66-4L82 12', ink, 8), { hub: [38, -30] })
    + stroke('M40-60H63M6-61L28-40M21 14H102M126 14H177', brass, 3)
    + cut('M-17-36Q-1-10 64-17H169Q195-17 203-44Q207-6 163 5H24Q-10 3-17-36ZM86-17Q94-47 146-40L167-17Z', ink)
    + stroke('M-16-36Q-7-5 47-9H153Q197-8 203-42M86-17Q94-47 146-40L167-17M6 11H164M55 18H97', brass, 3)
    + cut('M104-20V-33H117V-20ZM123-20V-33H137V-20Z', lamp)
    + circle(70, -48, 5.5, fill(ink)) + cut('M65-43H76L82-14H60Z', '#614b66') + act('catch', stroke('M73-38L84-26 90-20', ink, 4), { hub: [73, -38] })
    + stroke('M203-44V-60', ink, 2.5) + cut('M197-60H209L207-50H199Z', lamp, ` stroke="${ink}" stroke-width="1.6"`))
    + at(86, 14, act('eddy', stroke('M-30 0a30 6 0 1 0 60 0a30 6 0 1 0-60 0M-15 0a15 3 0 1 0 30 0a15 3 0 1 0-30 0', gilt, 2), { hidden: true }))));
  return out.join('');
}

function library() {
  const r = rng(404);
  const out = [districtSky(r, 'l', 894, 172, 74, [[189, 198, 425], [1848, 247, 430]])];
  for (const [x0, x1] of [[-bleed, 728], [1655, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 472, hMin: 48, hMax: 153, wMin: 64, wMax: 131,
      s: LIGHTS.gold.layers.mid, sunX: 894, detail: 5, roofs: ['mansard', 'gable', 'dome', 'cone'] }));
  }
  out.push(gulls(['M539 195q15-4 26 5q11-10 23-9q-16 4-23 14q-11-9-26-10', 'M628 175q9-4 19 4q9-7 18-5q-10 3-18 10q-9-7-19-9', 'M601 211q6-3 14 3q9-6 17-4q-10 2-17 8q-7-6-14-7'], slate),
    canal(r), [785, 1615].map((x, i) => at(x, 146, act('flag', pennant, { delay: -.4 * i }))).join(''), rotunda(), portico());
  out.push(leaves());
  return frame('lib', [[0, '#f6efe3'], [0.5, '#f1e1cc'], [0.8, '#e9cbb3'], [1, '#e0b9a2']], out.join(''), bleed, LIBRARY_CUES);
}

// The missing dial and its socket are the same casting on both plates.
function dial(hand = '', hands = '') {
  const pointers = cut('M-25-16L-16-15 6 1 2 6-19-9ZM-7 4L23-25 32-28 28-20-4 8Z', ink);
  return '<defs><radialGradient id="opal"><stop stop-color="#fff8e6"/><stop offset=".76" stop-color="#ffe2a6"/><stop offset="1" stop-color="#ffb451"/></radialGradient></defs>'
    + ring(0, 0, 61, ink, 6, brass) + ring(0, 0, 55, ink, 6, 'url(#opal)')
    + circle(0, 0, 57, ` fill="none" stroke="${gilt}" stroke-width="2" stroke-dasharray="2 4"`)
    + repeat(12, i => stroke(i % 3 ? 'M0-48v7' : 'M-3-48L0-37 3-48', ink, 3, ` transform="rotate(${30 * i})"`))
    + ring(0, 0, 35, brass, 1.5) + (hands ? act(hands, pointers) : pointers)
    + (hand && act(hand, stroke('M0 12V-42', '#b74839', 2) + circle(0, -30, 3.4, fill('#b74839')))) + ring(0, 0, 5, ink, 3, brass);
}

const steeple = 'M-64 120L-47 105Q-15 80 0 37Q15 80 47 105L64 120ZM-55 120V181H55V120M-48 120L-29 111 0 37 29 111 48 120';
const lancets = 'M-40 177V150A18 18 0 0 1-4 150V177ZM4 177V150A18 18 0 0 1 40 150V177Z';
function belfry() {
  const bell = cut('M-14 0Q-9-3-9-11Q-9-23 0-23T9-11Q9-3 14 0Z', brass)
    + stroke('M-13-2H13M-7-9Q-7-19-2-20', gilt, 2) + circle(0, 2, 3, fill(lamp));
  return cut(steeple, shadow) + cut('M0 37L-29 111-62 120Q-18 78 0 37ZM-54 122H-37V181H-54Z', '#614b66')
    + cut('M-62 120H62V131H-62ZM-72 186L-62 119-51 186ZM72 186L62 119 51 186ZM-18 120L0 87 18 120Z', ink)
    + stroke('M0 17V38L-29 111-48 120M0 37L29 111 48 120M-64 120H64M-61 129H61M-18 120L0 88 18 120M-68 165L-62 124M62 124L56 165', brass, 3)
    + stroke('M-64 120Q-15 76 0 37M-55 130V178M-19 75H19', gilt, 2.5)
    + stroke('M-61 116L-58 96-53 112M61 116L58 96 53 112M-28 93L-4 50M28 93L4 50', brass, 2.6)
    + circle(0, 32, 6, fill(brass)) + circle(0, 109, 5, fill(lamp))
    + cut(lancets, ink, ` stroke="${brass}" stroke-width="2.5"`) + at(-22, 170, act('bell', bell, { hub: [0, -25] })) + at(22, 170, act('bell', bell, { hub: [0, -25], delay: .55 }))
    + stroke('M-38 146H-6M6 146H38', brass, 2.4);
}

// One pen line for the roof still missing, so the nib can follow it.
const EAVES = [[[-64, 120], [-47, 105]], [[-47, 105], [-15, 80], [0, 37]], [[0, 37], [15, 80], [47, 105]], [[47, 105], [64, 120]], [[64, 120], [-64, 120]]];
const ROOF = 'M-64 120L-47 105Q-15 80 0 37Q15 80 47 105L64 120Z';

function gate(unfinished = false) {
  const crown = unfinished
    ? stroke(steeple + lancets + 'M0 15V201M-87 118H87M-98 180H98M-78 180V275M78 180V275', '#8a6a5a', 3, ' class="pl-draw" stroke-dasharray="8 4"')
      + cut('M-78 263V196H-43V211H-6V226H42V246H76V263Z', '#614b66')
      + stroke('M-78 197H-43V211H-6V226H42V246H76M-55 196V211M-32 212V226', brass, 3)
      + act('ink', stroke(ROOF, brass, 4, ' pathLength="1" stroke-dasharray="1" class="pl-trace"') + stroke(lancets, brass, 3, ' pathLength="2" stroke-dasharray="1" class="pl-trace"'), { hidden: true })
      + act('nib', cut('M0 0L-5-13 9-46 21-41 8-8Z', ink) + cut('M0 0L-5-13 8-8Z', brass) + stroke('M9-46L21-41M5-34L15-30', gilt, 3), { hidden: true })
    : belfry() + cut('M-77 181H77V267H-77ZM-87 179H87V190H-87Z', slate)
      + stroke('M-88 179H88M-87 189H87M-74 190V267M74 190V267', brass, 3)
      + cut('M-69 196H-42L-69 221ZM69 196H42L69 221Z', brass) + stroke('M-52 187H52', gilt, 2);
  return crown + cut('M-76 259H76V309H69V391H89V448H-89V391H-69V309H-76Z', slate)
    + cut('M-76 263H-53V446H-88V391H-69V307H-76Z', '#614b66')
    + cut('M-83 302H83L72 318H-72ZM-79 379H79V395H-79ZM-99 434H99V448H-99Z', ink)
    + stroke('M-83 302H83M-77 311H77M-79 380H79M-78 392H78M-99 434H99M-68 318V379M68 318V379', brass, 3)
    + at(-63, 316, cut(row(10, 13, 'h8v4h-8z'), brass))
    + cut('M-89 391V350L-80 328-72 350V391ZM89 391V350L80 328 72 350V391Z', shadow)
    + stroke('M-89 391V350L-80 328M72 391V350L80 328M-87 353H-74M87 353H74', brass, 2.5)
    + at(-45, 369, panes(3, 38), ' scale(1 1.45)')
    + stroke('M-56 377V323M-19 377V323M19 377V323M56 377V323M-89 397H89', brass, 2.4)
    + cut('M-29 444V416A29 29 0 0 1 29 416V444Z', ink, ` stroke="${brass}" stroke-width="3"`)
    + cut('M-20 444V417A20 20 0 0 1 20 417V444Z', lamp) + stroke('M0 397V444M-19 417H19', slate, 3)
    + (unfinished ? ring(0, 241, 63, brass, 5, ink) + ring(0, 241, 54, '#614b66', 4)
      + stroke('M-62 241H62M0 179V303', '#8d7a74', 2, ' stroke-dasharray="8 6"') : at(0, 241, dial('second')));
}

function crossing() {
  // Every span reflects its own pier, including the mirrored left bank.
  const underside = cut('M-23 78H23L31 91H17L24 101H7L18 115H-18L-10 100H-24L-16 91H-31Z', shadow, ' opacity=".57"')
    + cut('M12 76C28-3 262-3 278 76L249 61Q148 22 39 62Z', slate, ' opacity=".42"')
    + stroke('M-12 86H9M-7 99H17M-17 108H3M-4 123H11', lamp, 2.4);
  const arch = underside + cut('M0 0H290V73H271C253-5 37-5 19 73H0Z', shadow)
    + cut('M-17 70L-10 18H10L17 70ZM-22 69H22V80H-22Z', ink)
    + stroke('M0 0H290M0 12H290M19 69C31-10 259-10 271 69M-22 69H22M-11 21H11', brass, 3)
    + stroke('M-7 26L-11 63M26 52L18 44M45 35L37 25M73 24L69 15M217 24L221 15M245 35L253 25M264 52L272 44', brass, 2.5)
    + stroke('M0-16H290M0-16V-52', ink, 4) + ring(0, -54, 9, ink, 4, lamp)
    + stroke('M0-17H290M-8-65H8', brass, 2) + stroke(row(29, 10, 'v-16'), ink, 2.6);
  const spans = repeat(8, i => `<use href="#stone" x="${290 * i}"/>`);
  return at(1270, 389, `<defs><g id="stone">${arch}</g></defs>` + at(93, 0, spans) + at(-93, 0, spans, ' scale(-1 1)')
    + cut('M-109 0H109V77H-109ZM-120 76H120V86H-120Z', ink)
    + stroke('M-120 76H120M-112 63H112', brass, 3)) + at(1270, 0, gate())
    + at(1270, 446, repeat(5, i => stroke(`M${-36 - 6 * i} ${i * 6}h${72 + 12 * i}`, gilt, 3)));
}

function cutter() {
  return at(847, 532, act('shade', cut('M-108 6H160L118 19H42L85 30H-40L-14 21H-82Z', shadow, ' opacity=".56"'))
    + '<g class="pl-tide">' + stroke('M-112-30L-14-258 170-54M-14-34V-280M-31-62L140-89', ink, 4)
    + act('flag', cut('M-14-276Q7-288 21-277T72-278Q51-260 24-263T-14-258Z', '#b74839'), { hub: [-14, -267] })
    + cut('M-22-237Q-80-170-107-75Q-60-95-22-88Z', '#bf6543', ` stroke="${ink}" stroke-width="3"`)
    + cut('M-20-212Q-66-155-90-92L-75-96Q-58-149-20-189Z', lamp)
    + act('sail', cut('M-4-248Q103-181 131-89Q34-97-4-68Z', '#fff3cf', ` stroke="${ink}" stroke-width="4"`)
    + cut('M-1-242Q66-168 62-90L126-92Q104-165-1-242Z', '#f6d6a6')
    + stroke('M-2-210Q67-168 99-92M-3-163Q28-137 32-84M-2-118Q40-143 110-132', brass, 2.5), { hub: [-4, -160] }) + stroke('M-103-76Q-80-141-24-221', brass, 2.5)
    + visitor(-63, -31, .98) + stroke('M-73-68H-51', ink, 4) + act('hail', stroke('M-59-58L-46-48-41-61', ink, 4), { hub: [-59, -58] })
    + cut('M-127-43Q-62-23 89-31L170-55Q154-11 99 0H-94ZM1-31L13-64H78L94-31Z', ink)
    + stroke('M-122-38Q31-2 162-47M-106-13H113M7-64H83M-108-2H127', brass, 3)
    + at(16, -40, cut(row(4, 16, 'v-15h10v15z'), lamp)) + ring(143, -41, 6, ink, 2, lamp)
    + at(143, -41, act('blink', flare(52) + cut('M0-34L4-4 34 0 4 4 0 34-4 4-34 0-4-4Z', '#fff8e6'), { hidden: true })) + '</g>'
    + stroke('M-170 4H17M58 5H177M-95 22H-29M106 12H213M-21 28H71', gilt, 3, ' class="pl-lap"'));
}

function lampPost() {
  return cut('M-17 0V-11H-10L-5-111-15-123-23-166H-28Q-8-179 0-199Q8-179 28-166H23L15-123 5-111 10-11H17V0Z', ink)
    + cut('M-18-162H18L12-127H-12Z', lamp) + cut('M-16-161H-4V-128H-11Z', '#fff8e6')
    + stroke('M-26-166H26M-15-123H15M-9-112H9M-11-20H11M-3-103L-6-29', brass, 3)
    + stroke('M-9-162L-6-126M9-162L6-126', shadow, 3) + circle(0, -194, 4, fill(brass));
}

function promenade() {
  const chain = cut('M-11 0V-62L-15-69H15L11-62V0Z', ink) + stroke('M0-55Q55 1 110-55', ink, 5)
    + stroke('M-15-70H15M-10-60H10M-7-49V-7', brass, 3);
  return at(1470, 561, cut('M-94 39L0 0H1900V39Z', ink) + stroke('M0 0H1900M-34 16H1515M-71 31H1300', brass, 3)
    + `<defs><g id="chain">${chain}</g></defs>` + repeat(15, i => `<use href="#chain" x="${215 + 110 * i}"/>`)
    + at(152, -186, act('reply', flare(120)
      + stroke('M0-58V-84M41-41L59-59M58 0H84M-41-41L-59-59M-58 0H-84', gilt, 4), { hidden: true }))
    + at(152, 0, lampPost(), ' scale(1.26)') + visitor(26, 0, 2.32) + act('hop', visitor(72, 0, 1.75, '#a8574a'))
    + act('wave', stroke('M19-65L-6-61-21-80', ink, 7), { hub: [19, -65] }) + stroke('M34-67L57-46 72-52', ink, 7)
    + act('flag', cut('M15-72Q49-68 72-94L66-82 84-87Q60-62 16-65Z', '#b74839'), { hub: [16, -69] }));
}

function quayside() {
  const dormers = cut(row(5, 41, 'v-17l11-11 11 11v17z'), ink) + stroke(row(5, 41, 'm-2-15 13-15 13 15'), brass, 2.5)
    + cut(row(5, 41, 'm6-4v-11h10v11z'), lamp);
  const house = cut('M0 0V-95L41-151H211L252-95V0Z', '#614b66')
    + cut('M-6-95L38-156H214L258-95ZM-2-92H255V-81H-2ZM0-22H252V0H0Z', shadow)
    + stroke('M-6-95H258L214-156H38M0-81H252M0-21H252M239-80V0', brass, 3)
    + at(33, -99, dormers) + at(17, -31, panes(10, 23)) + at(12, -26, stroke(row(11, 23, 'v-51'), brass, 2));
  return '<defs><g id="wharf">' + house + '</g></defs>'
    + [[-832,1.2],[-251,.78],[214,1],[1726,.82],[2210,1.22],[2966,.98]]
      .map(([x,k]) => at(x, 399, '<use href="#wharf"/>', ` scale(${k})`)).join('');
}

// The bell strikes, its wake reaches the cutter, the cutter's bow lamp answers
// across the water, and the lamp on the quay and the waiting pair reply.
const TOLL = 12;
const RELAY = [[1012, 505], [1072, 520], [1136, 511], [1204, 530], [1276, 521], [1350, 536], [1424, 526], [1498, 540]];

function toll() {
  return at(1270, 158, repeat(3, i => act('ring', ring(0, 0, 200, brass, 3.4) + circle(0, 0, 186, ` fill="none" stroke="${gilt}" stroke-width="3" stroke-dasharray="3 11"`), { delay: .35 + 1.1 * i, hidden: true })));
}

function wake() {
  return at(1270, 480, repeat(3, i => act('wake', `<ellipse rx="420" ry="66" fill="none" stroke="${gilt}" stroke-width="4"/><ellipse rx="396" ry="60" fill="none" stroke="${slate}" stroke-width="3"/>`, { delay: .7 + 1.1 * i, hidden: true })));
}

function relay() {
  return RELAY.map(([x, y], i) => at(x, y, act('relay', flare(34) + cut('M-40 0L-6-3 0-13 6-3 40 0 6 3 0 9-6 3Z', '#fff8e6') + stroke('M-20 13H16M-9-13H-22', lamp, 3), { delay: 5.1 + .16 * i, hidden: true }))).join('');
}

function strollers() {
  const wheel = (x) => ring(x, -9, 9, ink, 2.4) + at(x, -9, act('axle', stroke('M-8 0H8M0-8V8', ink, 1.4)));
  const cyclist = wheel(-15) + wheel(15) + stroke('M-15-9L-5-24H9L15-9M-5-24L2-9H15', ink, 2.6) + circle(3, -50, 5.5, fill(ink)) + cut('M-8-25L-4-44H6L4-25Z', '#a8574a') + stroke('M3-40L12-27M-4-25L3-12', ink, 3.4, ' class="pl-pedal"');
  const parasol = visitor(0, 0, 1, '#614b66') + stroke('M8-26V-50', brass, 2) + cut('M-14-48Q-7-64 8-64T30-48Q8-55-14-48Z', '#b74839');
  return act('stroll', repeat(4, i => at(1440 * i - 2300, 388, act('jog', visitor(0, 0, 1.05)) + at(34, 0, act('jog', visitor(0, 0, .8, '#a8574a'), { delay: -.3 }))
    + at(420, 0, cyclist) + at(860, 0, act('jog', parasol, { delay: -.2 })))));
}

const TOWER_CUES = turn('bell', TOLL, [[[0, .15], 0], [.45, 34], [1, -31], [1.55, 29], [2.1, -26], [2.65, 21], [3.2, -14], [3.8, 8], [4.4, -4], [[5, TOLL], 0]])
  + cue('ring', TOLL, [[0, 'opacity:0;transform:scale(.2)'], [.2, 'opacity:.95;transform:scale(.36)'], [[3.4, TOLL], 'opacity:0;transform:scale(1.75)']], 'cubic-bezier(.2,.6,.5,1)')
  + cue('wake', TOLL, [[0, 'opacity:0;transform:scale(.22)'], [.4, 'opacity:.75;transform:scale(.4)'], [[4.2, TOLL], 'opacity:0;transform:scale(1.55)']], 'cubic-bezier(.2,.6,.6,1)')
  + move('tide', TOLL, [[[0, TOLL], [0, 2, -.5]], [1.6, [2, -1, .6]], [2.7, [-3, 2, -2.6]], [3.6, [4, -5, 2.6]], [4.5, [0, 1, -1.8]], [5.5, [3, -3, 1.3]], [7, [0, 2, -.8]], [9.4, [5, -2, .8]]])
  + cue('shade', TOLL, [[[0, TOLL], 'transform:scaleX(1)'], [2.7, 'transform:scaleX(1.05) skewX(5deg)'], [3.6, 'transform:scaleX(.94) skewX(-6deg)'], [4.5, 'transform:scaleX(1.03) skewX(3deg)'], [7, 'transform:scaleX(.99)']])
  + cue('sail', 6, [[[0, 6], 'transform:scaleX(1)'], [1.8, 'transform:scaleX(1.05) skewY(-1deg)'], [3.6, 'transform:scaleX(.95) skewY(1deg)']])
  + turn('hail', TOLL, [[[0, 3.8, 6.4, TOLL], 0], [4.1, -46], [4.5, 6], [4.9, -46], [5.3, 6], [5.7, -40]])
  + cue('blink', TOLL, [[[0, 4.2, 4.75, 5.3, TOLL], 'opacity:0;transform:scale(.3)'], [4.45, 'opacity:1;transform:scale(1) rotate(20deg)'], [5, 'opacity:1;transform:scale(1.2) rotate(50deg)']])
  + cue('relay', TOLL, [[[0, .9, TOLL], 'opacity:0;transform:scale(.5)'], [.25, 'opacity:1;transform:scale(1.15)']])
  + cue('reply', TOLL, [[[0, 6.4, 7.7, 10, TOLL], 'opacity:0;transform:scale(.5)'], [6.9, 'opacity:1;transform:scale(1)'], [8.3, 'opacity:1;transform:scale(1.15)']])
  + turn('wave', TOLL, [[[0, 6.8, 10.4, TOLL], 0], [7.1, 24], [7.5, -22], [7.9, 24], [8.3, -22], [8.8, 22], [9.3, -16]])
  + cue('hop', TOLL, [[[0, 7, 7.5, 8, 8.5, TOLL], 'transform:none'], [[7.25, 7.75, 8.25], 'transform:translateY(-9px)']])
  + turn('second', 60, Array.from({ length: 60 }, (_, i) => [[i, i + .82], i * 6]).concat([[60, 360]]), 'ease-in')
  + '.pl-axle{animation:ps 1.5s linear infinite}'
  + move('stroll', 48, [[0, [0, 0]], [48, [1440, 0]]], 'linear')
  + cue('jog', .8, [[[0, .8], 'transform:none'], [.4, 'transform:translateY(-3px)']])
  + cue('gull', 1.1, [[[0, 1.1], 'transform:scaleY(1)'], [.55, 'transform:scaleY(-.4)']])
  + move('glide', TOLL, [[[0, .5, TOLL], [0, 0]], [2.2, [34, -46, -4]], [5, [96, -18, 2]], [8.4, [52, 12, 1]]])
  + cue('flag', 1.2, [[[0, 1.2], 'transform:skewY(-6deg) scaleX(.94)'], [.6, 'transform:skewY(7deg) scaleX(1.05)']])
  + LAPPING;

function tower(night = false) {
  const r = rng(505);
  const out = [night ? stars(rng(88), 135, 315, '#f1e6cf', '#e2bf7c') : '',
    districtSky(r, 't', 1028, 180, 98, [[96, 153, 508], [1750, 145, 500]]),
    skyline(rng(507), { x0: 450, x1: 1790, base: 412, hMin: 40, hMax: 99, wMin: 26, wMax: 63,
      s: LIGHTS.gold.layers.far, sunX: 1028, roofs: ['mansard', 'gable', 'dome', 'cone'] })];
  for (const [x0, x1] of [[-bleed, 618], [1626, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 421, hMin: 66, hMax: 179, wMin: 50, wMax: 100,
      s: LIGHTS.gold.layers.mid, sunX: 1028, roofs: ['gable', 'spire', 'mansard', 'dome'], detail: 5 }));
  }
  out.push(toll(), gulls(['M642 177q30-5 45 9q25-21 54-15q-28 1-54 27q-17-17-45-21', 'M732 147q21-3 33 7q15-17 41-14q-22 4-41 22q-17-14-33-15', 'M737 199q14-3 23 3q10-11 25-10q-13 5-24 17q-10-7-24-10'], shadow),
    water('t', 420, [[0, '#f1c590'], [.5, '#e3a27f'], [1, '#c98a7f']], 1028, '#fff3cf', r, bleed),
    at(1270, 465, act('shade', cut('M-121 0H121V26H91L113 38H56L81 72H39L62 107H-54L-37 87H-76L-46 60H-87L-66 37H-113L-93 19H-121Z', shadow, ' opacity=".54"'))),
    ripples(r, x => Math.abs(x - 1028) < 115),
    at(1270, 478, stroke('M-48 0H37M-19 8H49M-34 16H25M-57 37H-15M-22 44H44M-52 69H33M-37 76H50M-31 92H9M-55 100H35', lamp, 4, ' class="pl-lap"')),
    wake(), quayside(), strollers(), crossing(), relay(), cutter(), promenade());
  const scene = frame('tower', [[0, '#f6ecd8'], [.42, '#f4dcb2'], [.7, '#f0c48f'], [1, '#e8a57c']], out.join(''), bleed, TOWER_CUES);
  return night ? nightPlate(scene, 0) : scene;
}

function elevations() {
  const pen = '#8a6a5a';
  const outline = 'M0 0V-147H252V0M-12-148H264L126-218ZM-26-131H277M0-13H252M-15 0H266';
  const dome = 'M0-148V-205H252V-148M-8-205H260M9-205Q21-315 126-315Q231-315 243-205M55-205Q61-315 126-315Q191-315 197-205M101-314V-347L126-374 151-347V-314M91-347H161M126-395V16';
  const front = stroke(outline, pen, 3) + at(14, -14, stroke(row(6, 39, 'v-82a14 14 0 0 1 28 0v82z'), pen, 2.5))
    + stroke('M-26-3V-252M278-3V-252M-42-234H289M-34-226l16-16M270-226l16-16M0-168V32M252-168V32', pen, 1.6);
  const wing = front + stroke(dome, pen, 3, ' class="pl-draw" stroke-dasharray="8 4"')
    + stroke('M-22-205H294M126-363V-219M-34-315H281M261-327V-188M253-307l16-16M253-197l16-16', pen);
  return '<defs><g id="draft">' + front + '</g><g id="dome">' + wing + '</g></defs><g opacity=".73">'
    + [[-822,.86,1],[-524,.76,0],[-287,1.06,1],[75,1.04,0],[432,.9,1],[1785,.9,0],[2098,1.08,1],[2440,.68,0],[2700,.98,1],[3026,1,0]]
      .map(([x, k, domed]) => at(x, 468, `<use href="#${domed ? 'dome' : 'draft'}"/>`, ` scale(${k})`)).join('')
    + stroke('M735 277H989M817 190H1159M834 143H1168M881 107V477M873 151l16-16M873 285l16-16M815 475V331H989M834 475V357H964', pen, 1.8)
    + '</g>';
}

function scaffold() {
  const stage = stroke('M0 0H180M0-49H180M0 0L84-79 168 0', '#ac6944', 5)
    + stroke('M0 0H180', ink, 9) + stroke('M-6-4H186', brass, 3);
  return at(829, 475, repeat(3, i => at(84 * i, 0, stroke('M0 0V-301', ink, 7) + stroke('M-3 0V-301', brass, 2)))
    + repeat(3, i => at(0, -82 * i, stage))
    + stroke('M0-246H180M0-264H168', ink, 7) + stroke('M-7-249H187M-5-267H172', brass, 3)
    + at(-92, 4, stroke('M0 0V-216M32 0V-216', ink, 6) + stroke(repeat(10, i => `M0 ${-17 - 19 * i}h32`), brass, 5), ' rotate(24)')
    + visitor(116, -249, 1.32) + stroke('M103-298H129', ink, 5)
    + act('beckon', stroke('M120-286L132-277 144-303M137-305L153-300', ink, 5), { hub: [120, -286] })
    + act('cloth', cut('M0-234Q43-207 91-233L91-181Q47-169 15-188L7-179Z', '#a8574a')
    + stroke('M0-234Q43-207 91-233M8-214Q40-191 90-215', lamp, 2.5), { hub: [0, -234] }));
}

function hoist() {
  // Keep the pivot at the trolley axle, not at the centre of the load.
  const roller = (x) => ring(x, 0, 7, brass, 3, ink) + at(x, 0, act('roll', stroke('M-5 0H5M0-5V5', gilt, 2)));
  return at(1490, 142, stroke('M-28 0V322H28V0M-301-14L0-99 165-14M-134-16L0-99 82-16M-22 0L0-99 22 0', ink, 5)
    + stroke(repeat(6, i => `M-26 ${i * 53}l52 53h-52l52-53`), ink, 6)
    + stroke(repeat(6, i => `M-24 ${i * 53}l52 53`), brass, 2)
    + stroke('M-30 0V322M25 0V322M-300-16L0-100 165-16M-134-16L0-99 82-16', brass, 3)
    + cut('M-53 334V315H53V334ZM-42 315V304H42V315ZM98-2H172V50H98Z', slate)
    + stroke('M-53 315H53M-41 304H41M97 42H173M106 0V49M126 0V49M146 0V49M166 0V49', brass, 3)
    + stroke('M-310 0V-29H177V0ZM-323 0H181', ink, 8)
    + at(-307, -1, stroke(row(11, 43, 'l21-27 22 27'), '#614b66', 5))
    + stroke('M-314-33H181M-323 2H181M-27 0L0-99 26 0', brass, 3)
    + cut('M-27-6V-42L0-101 27-42V-6ZM-72 48V19L-55-9H29V48ZM-82 43H41V54H-82Z', ink)
    + cut('M-63 32V20L-50 0H-37V32ZM-30 0H-9V32H-30ZM-3 0H18V32H-3Z', lamp)
    + at(-35, 32, act('lever', circle(0, -21, 5, fill(ink)) + cut('M-6-15H6L9 0H-9Z', '#a8574a') + stroke('M-2-12L-14-6-15-15', ink, 3)))
    + stroke('M-82 44H41M-58-10H29M-63 17H19M-23-33L0-101 24-33', brass, 3)
    + ring(0, -95, 7, ink, 4, lamp) + stroke('M0-104V-116', ink, 3)
    + act('flag', cut('M0-115Q22-122 34-114T70-111Q42-95 28-102T0-100Z', '#b74839'), { hub: [0, -108] })
    + at(-211, 0, act('trolley', cut('M-27-10H27V12H-27Z', ink) + roller(-14) + roller(14)
      + '<g class="pl-load">' + stroke('M-9 9V46H9V9M0 51Q11 61 0 67L-53 110M0 67L53 110', ink, 4)
      + ring(0, 47, 10, brass, 3, ink) + at(0, 148, dial('', 'flurry'), ' rotate(-9)') + '</g>'))
    + at(-357, 130, act('clink', cut('M0-30L4-6 26-14 8 0 26 14 4 6 0 30-4 6-26 14-8 0-26-14-4-6Z', '#fff8e6'), { hidden: true })));
}

function wrongTurn() {
  const arrow = cut('M-11-18H93L119 0 93 18H-11Z', ink) + stroke('M-7-14H92L111 0 92 14H-7', brass, 3)
    + stroke('M15-6H66M75 8H92', '#614b66', 2) + circle(0, 0, 4, fill(gilt));
  return at(1353, 581, cut('M-63 4Q-4-17 92 3Q74 14-63 4', shadow, ' opacity=".42"')
    + at(0, 0, lampPost(), ' scale(1.08)') + at(0, -101, act('swap', arrow), ' rotate(7) scale(-1 1)') + at(0, -60, act('creak', arrow), ' rotate(-12)')
    + cut('M-189 1Q-150-8-99 1Q-140 10-189 1', shadow, ' opacity=".6"')
    + visitor(-152, 0, 2.24) + stroke('M-174-88H-132', ink, 8) + act('chart', stroke('M-159-63L-141-42-125-58M-145-63L-102-52', ink, 8)
    + cut('M-136-68L-117-61-99-73-84-67-97-35-112-40-133-31-146-37Z', '#fff3cf', ` stroke="${ink}" stroke-width="3"`)
    + stroke('M-117-61L-133-31M-99-73L-112-40', brass, 3), { hub: [-152, -62] })
    + act('scarf', cut('M-169-70Q-192-62-210-80Q-204-58-191-57L-204-50Q-178-49-148-68Z', '#b74839'), { hub: [-160, -69] }));
}

function mist() {
  return '<defs><linearGradient id="fog" x2="0" y2="1"><stop stop-color="#f2ebe1" stop-opacity="0"/><stop offset=".7" stop-color="#f2ebe1" stop-opacity=".75"/><stop offset="1" stop-color="#f2ebe1" stop-opacity="0"/></linearGradient></defs>'
    + rect(-bleed, 246, W + 2 * bleed, 265, fill('url(#fog)'))
    + '<g class="pl-fog">' + cut('M-1060 395Q-513 277 316 394T1178 418Q587 477-1060 412ZM1662 369Q2184 347 2525 324T3420 341Q2872 335 2244 379T1662 369', '#f2ebe1', ' opacity=".28"') + '</g>';
}

// The clock is hoisted home, kisses the socket and swings away again: the hands
// scatter, the signs change their mind, and the pen carries on with the roof.
const SITE = 14;
const NIB = walk(EAVES, 13);
const SITE_CUES = move('trolley', SITE, [[[0, .5, 11.4, SITE], [0, 0]], [[3.7, 6.6], [-64, 0]]])
  + turn('roll', SITE, [[[0, .5, 11.4, SITE], 0], [[3.7, 6.6], -520]])
  + turn('load', SITE, [[[0, SITE], 0], [1.4, -6], [2.7, -2], [4.2, 9.2], [5.3, -6], [6.4, 4], [8.2, 6.5], [10.2, -1], [11.7, -6], [12.8, 3]])
  + cue('clink', SITE, [[[0, 4.1, 4.8, SITE], 'opacity:0;transform:scale(.3)'], [4.35, 'opacity:1;transform:scale(1.1) rotate(24deg)']])
  + turn('flurry', SITE, [[[0, 4.2], 0], [5.6, 520], [6.6, 690], [7.6, 720], [[7.61, SITE], 0]], 'ease-out')
  + turn('lever', SITE, [[[0, .3, 3.7, 6.4, 11.4, SITE], 0], [[.7, 3], -12], [[7, 10.8], 11]])
  + turn('beckon', SITE, [[[0, .4, 3.8, 9.4, SITE], 0], [[.9, 1.9, 2.9], -34], [[1.4, 2.4, 3.4], 14], [4.4, -52], [6, -52], [[10, 10.8, 11.6], -30], [[10.3, 11.1, 11.9], 24]])
  + cue('trace', SITE, [[[0, 5.4], 'stroke-dashoffset:1'], [[9, SITE], 'stroke-dashoffset:0']], 'linear')
  + show('ink', SITE, [[[0, 5.3, 13, SITE], 0], [[5.4, 11.4], 1]])
  + cue('nib', SITE, [[[0, 4.9], `opacity:0;transform:translate(${NIB[0][0] - 40}px,60px)`], ...NIB.map(([x, y], i) => [5.4 + .3 * i, `opacity:1;transform:${place([x, y, i % 2 ? 5 : -5, 1.35])}`]), [[9.7, SITE], `opacity:0;transform:translate(${NIB[0][0] - 40}px,60px)`]], 'linear')
  + cue('swap', SITE, [[[0, 5, 12.4, SITE], 'transform:scaleX(1)'], [5.35, 'transform:rotate(38deg) scaleX(-1.06)'], [5.7, 'transform:rotate(24deg) scaleX(-.96)'], [[6, 12], 'transform:rotate(30deg) scaleX(-1)']])
  + turn('creak', SITE, [[[0, 5.2, 8, SITE], 0], [5.6, 13], [6.1, -9], [6.6, 6], [7.2, -3], [12.6, 5]])
  + turn('chart', SITE, [[[0, 5.8, 9.2, SITE], 0], [6.3, -17], [7.3, -13], [8.3, -17]])
  + cue('scarf', 1.1, [[[0, 1.1], 'transform:skewY(-9deg) scaleX(.94)'], [.55, 'transform:skewY(10deg) scaleX(1.1)']])
  + cue('cloth', 2.6, [[[0, 2.6], 'transform:skewY(-2deg)'], [1.3, 'transform:skewY(3deg) scaleY(1.07)']])
  + cue('flag', 1.2, [[[0, 1.2], 'transform:skewY(-6deg) scaleX(.94)'], [.6, 'transform:skewY(7deg) scaleX(1.05)']])
  + show('warn', 1.8, [[[0, .7, 1.8], 0], [[.15, .5], 1]])
  + '.pl-fog{animation-duration:17s}';

function worksite() {
  const timber = cut('M0 0V-45H139V0Z', shadow) + stroke('M0-45H139M-9-30H129M4-15H143M21-47V0M103-47V0', brass, 4);
  const barricade = stroke('M-90 0L-80-80M90 0L80-80', ink, 10) + cut('M-109-67H109V-25H-109Z', ink)
    + at(-103, -30, cut(row(5, 38, 'l19-32h19l-19 32z'), brass)) + stroke('M-109-67H109', gilt, 3)
    + repeat(2, i => ring(160 * i - 80, -85, 10, ink, 4, '#ff9a4e') + at(160 * i - 80, -85, act('warn', flare(40) + circle(0, 0, 7, ' fill="#fff8e6"'), { delay: .9 * i - 1.8, hidden: true })));
  return cut('M-960 465H3360V600H-960Z', '#a3828c')
    + cut('M-960 487H972L905 522H588L450 545H-960ZM1585 488H3360V556H1905L1946 530H1485Z', '#937482')
    + cut('M1034 466C1031 517 853 549 740 600H1170C1070 540 1130 517 1105 466Z', '#f6d6a6')
    + stroke('M1028 495H1108M991 515H1107M920 541H1105M848 568H1122M798 586H1142M1067 495L1056 515M997 517L945 541M1065 541L1044 568M924 568L860 600', '#c2a09a', 3)
    + cut('M670 482H1003L1050 472H1115L1155 484H1562L1454 500H1193L1152 491H671Z', shadow, ' opacity=".52"')
    + mist() + at(1066, 28, gate(true)) + scaffold() + hoist()
    + at(578, 482, timber) + at(603, 437, timber) + at(772, 503, timber) + at(1690, 500, timber)
    + cut('M395 549H678L719 567H453ZM1496 555H1706L1797 575H1567Z', shadow, ' opacity=".46"')
    + at(1610, 558, barricade) + at(577, 553, barricade) + wrongTurn();
}

function unwritten() {
  const r = rng(606), { core, disc, halo } = LIGHTS.gold.sun;
  const out = [sun('site', 730, 167, 78, core, disc, halo, .45),
    ridge(r, { x0: -bleed, x1: W + bleed, base: 479, top: 333, rough: 43, step: 40, color: '#e8bb9a' }),
    skyline(r, { x0: -bleed, x1: W + bleed, base: 470, hMin: 43, hMax: 130, wMin: 54, wMax: 94, s: LIGHTS.gold.layers.far, sunX: 730 }),
    elevations(), worksite()];
  return frame('unw', [[0, '#f6ecd8'], [.55, '#f4dcb2'], [.74, '#f0c48f'], [1, '#e8a57c']], out.join(''), bleed, SITE_CUES);
}

// The finale is the opening terrace again at the end of the day, with the same
// tower, arch and telescope behind it. One clock runs the round: the traveller
// trims a lamp, walks on, and the city answers the last one until the telescope
// finds the evening star.
const EVENING = 36;
const TERRACE = 586, COPING = 526, GLASS = 446;
const LAMPS = Array.from({ length: 15 }, (_, i) => 80 + 160 * i);
// [second the flame catches, lamp, side he stands on (-1 is its left)]
const ROUND = [[.8, 5, 1], [4, 6, -1], [8, 7, -1], [12, 8, -1], [16, 9, -1], [23.1, 8, 1], [27.1, 7, 1], [31.1, 6, 1]];
const REACH = 34;
const stops = ROUND.map(([t, lamp, side]) => ({ t, x: LAMPS[lamp] + side * REACH, from: t - .7, to: t === 16 ? 21 : t + .9 }));
const home = stops[0];
const strolls = stops.map((stop, i) => [stop.to, stops[i + 1]?.from ?? 34.4]);
// Each end of his round passes the light on along the terrace.
const planted = (i) => (i < 5 || i > 9) && i % 2 === 0;
const PASSED = LAMPS.flatMap((x, i) => (planted(i) ? [] : i < 5 ? [[x, 1.2 + .4 * (4 - i)]] : i > 9 ? [[x, 16.4 + .4 * (i - 10)]] : ROUND.filter(([, lamp]) => lamp === i).map(([t]) => [x, t])));

const DUSK_CUES = move('evening', EVENING, [[0, [home.x, TERRACE]], ...stops.flatMap(({ x, from, to }, i) => (i ? [[[from, to], [x, TERRACE]]] : [[to, [x, TERRACE]]])), [[34.4, EVENING], [home.x, TERRACE]]], 'linear')
  + cue('face', EVENING, [[[0, 1.45], 'transform:scaleX(-1)'], [[1.7, 17.8], 'transform:scaleX(1)'], [[18.05, EVENING], 'transform:scaleX(-1)']])
  + show('stand', EVENING, [[0, 1], ...strolls.flatMap(([from, to]) => [[from, 0], [to, 1]]), [EVENING, 1]], 'step-end')
  + show('walk', EVENING, [[0, 0], ...strolls.flatMap(([from, to]) => [[from, 1], [to, 0]]), [EVENING, 0]], 'step-end')
  + turn('step', .84, [[[0, .84], 19], [.42, -19]])
  + turn('pole', EVENING, [[0, 2], ...stops.flatMap(({ t }) => [...(t > 1 ? [[t - .75, -26]] : []), [[t - .1, t + .35], 10], [t + .85, -26]]), [35.1, -26], [EVENING, 2]])
  + cue('scarf', .9, [[[0, .9], 'transform:skewY(-9deg) scaleX(.92)'], [.45, 'transform:skewY(10deg) scaleX(1.06)']])
  + turn('doff', EVENING, [[[0, 18.7, 20.6, EVENING], 0], [[19.2, 20], -122]])
  + move('cap', EVENING, [[[0, 19.1, 20.2, EVENING], [0, 0]], [[19.4, 19.9], [7, -9, 16]]])
  + show('pass', EVENING, [[0, 0], [.25, 1], [2, .9], [[13, EVENING], 0]])
  + cue('spark', EVENING, [[0, 'opacity:0'], ...ROUND.flatMap(([t, lamp]) => [[0, 'opacity:0;', .2], [.22, 'opacity:1;', '1.15) rotate(20deg'], [1.2, 'opacity:0;', '.4) rotate(45deg']].map(([after, seen, size]) => [t + after, `${seen}transform:translate(${LAMPS[lamp]}px,${GLASS}px) scale(${size})`])), [EVENING, 'opacity:0']])
  + turn('chime', EVENING, [[[0, 16.5], 0], [16.9, 24], [17.5, -22], [18.1, 18], [18.7, -13], [19.3, 8], [19.9, -3], [[20.6, EVENING], 0]])
  + cue('toll', EVENING, [[[0, 16.8], 'opacity:0;transform:scale(.25)'], [16.85, 'opacity:.8;transform:scale(.3)'], [[20.4, EVENING], 'opacity:0;transform:scale(1)']], 'ease-out')
  + turn('scope', EVENING, [[[0, 17, 33, EVENING], 0], [18.3, 21], [[18.9, 29], 18]])
  // The arch's own lamps start 3.2 seconds behind this clock.
  + cue('beacon', EVENING, [[[0, 14.2], 'opacity:0;transform:scale(.4) rotate(-45deg)'], [14.6, 'opacity:1;transform:scale(1.2)'], [16, 'opacity:.8;transform:scale(1)'], [[22, EVENING], 'opacity:0;transform:scale(.6)']])
  + cue('glint', EVENING, [[[0, 18.7, 19.9, EVENING], 'opacity:0;transform:scale(.2)'], [19.1, 'opacity:1;transform:scale(1.5) rotate(40deg)']])
  + cue('vesper', EVENING, [[[0, 18.6, 23, EVENING], 'transform:scale(.55)'], [19.3, 'transform:scale(1.35) rotate(45deg)'], [20.2, 'transform:scale(1) rotate(45deg)']])
  + cue('roost', EVENING, [[[0, 16.9], 'opacity:0;transform:none'], [17.2, 'opacity:1'], [22.5, 'opacity:1;transform:translate(330px,-96px)'], [[24, EVENING], 'opacity:0;transform:translate(410px,-110px)']], 'cubic-bezier(.3,.2,.6,1)')
  + cue('wing', .5, [[[0, .5], 'transform:scaleY(1)'], [.25, 'transform:scaleY(.3)']])
  + turn('swish', 3.4, [[[0, 3.4], -9], [1.5, 13], [2.1, 6]])
  + turn('gaze', EVENING, [[[0, 1.6], -13], [[2.4, 16.8], 0], [[17.6, 21], 12], [[22, 33.4], 0], [[34.2, EVENING], -13]])
  + move('voyage', 150, [[0, [-700, 14]], [75, [900, -12]], [150, [2500, 14]]], 'linear');

function arch() {
  const colors = { '#c9a161': '#b8935a', '#4a3c4f': '#201a30' };
  return `<g transform="translate(1500 560) scale(-.66 .66) translate(-1800 -742)">${skyObservatory(rng(33), { body: '#352d4b', shade: '#2a2340', rim: '#8a6577', win: '#ffcf7e' })
    .replaceAll('#spark', '#flare').replace(/ class="(?:solid|wash)"/g, '').replace(/#[0-9a-f]{6}/g, (hex) => colors[hex] || hex)}</g>`;
}

function traveller() {
  const coat = '#4a3049', edge = '#f0b478', cloth = '#d2533d', dark = '#120e19';
  const leg = (foot) => stroke(`M0-34L${foot}-2H${foot + 7}`, dark, 6.5, ' stroke-linejoin="round"');
  const legs = act('stand', at(-4, 0, leg(-1)) + at(4, 0, leg(1)))
    + act('walk', at(0, 0, act('step', leg(0), { hub: [0, -36] }) + act('step', leg(0), { hub: [0, -36], delay: -.42 })), { hidden: true });
  const pole = at(13, -56, act('pole', stroke('M0 28V-74', '#b98f58', 3) + stroke('M0-66q8-1 9-9', '#b98f58', 2.4) + at(0, -80, flare(13) + cut('M-3.4 3Q-5-3 0-10Q5-3 3.4 3Z', '#fff1c4')), { rest: 'rotate(10)' }));
  const body = cut('M-9-79H8Q14-52 17-24Q0-19-17-24Q-14-54-9-79Z', coat) + stroke('M8-78Q14-52 17-24', edge, 2) + stroke('M1-74V-24M-14-46H13', dark, 2)
    + circle(1, -88, 8.5, fill(dark)) + stroke('M8-93Q11-88 7-82', edge, 1.6)
    + act('cap', cut('M-10-92H17L9-97Q8-105-1-105Q-11-104-10-92Z', dark) + stroke('M9-97Q8-105-1-105', edge, 1.4), { hub: [0, -92] })
    + act('doff', stroke('M-7-74L-13-54-5-44', coat, 6, ' stroke-linecap="round" stroke-linejoin="round"'), { hub: [-7, -74] });
  return act('evening', act('face', legs + body + pole + stroke('M5-73L13-56', coat, 6.5, ' stroke-linecap="round"') + circle(13, -56, 3.6, fill(dark)))
    + act('scarf', cut('M-9-83H9L8-76Q22-70 33-79L30-72 40-69Q22-60 5-75H-8Z', cloth), { hub: [0, -80] }), { rest: `translate(${LAMPS[7] - REACH} ${TERRACE})` });
}

function cat() {
  const fur = '#120e19';
  return at(988, COPING, act('swish', stroke('M9-3Q25-2 21 12T29 27', fur, 4, ' stroke-linecap="round"'), { hub: [9, -3] })
    + cut('M-8 0Q-12-18-2-24Q10-22 13-7Q14 0 9 0Z', fur) + stroke('M0-24Q11-21 13-6', '#f0b478', 1.3)
    + act('gaze', circle(-5, -27, 6.6, fill(fur)) + cut('M-11-29L-11-38-6-33ZM-4-33L1-38 1-29Z', fur) + stroke('M-9-27h1.6M-4.5-27h1.6', '#ffd98a', 1.6), { hub: [-3, -21] }));
}

// What repeats is drawn once: as tiles for what stands on the pedestals, 320 wide where urns and lamps take turns.
function terrace() {
  const stone = '#1d1829', top = '#cf9a5c';
  const glow = (r) => circle(0, 0, r, fill('url(#lamplight)'));
  const urn = cut('M-13 0V-4H-5L-6-10Q-18-14-17-34H17Q18-14 6-10L5-4H13V0ZM-26-46Q-33-62-18-70Q-14-86 0-84Q14-88 19-71Q33-64 27-48Q24-34 0-34Q-22-34-26-46Z', '#17121f')
    + stroke('M-19-34H19M-15-30Q-15-16-6-11M4-84Q14-86 19-71Q32-64 27-49', top, 1.6) + stroke('M-6-62q6-6 12-2M4-50q7-5 12-1M-16-52q5-4 9-1', '#8a5a62', 1.6);
  const lamp = (x) => at(x, GLASS, glow(70)) + at(x, 520, lampPost().replaceAll(ink, '#120e19').replaceAll(shadow, '#2a2038'), ' scale(.52)');
  const tile = (id, width, height, body) => `<pattern id="${id}" width="${width}" height="${height}" patternUnits="userSpaceOnUse" y="${COPING}">${body}</pattern>`;
  const standing = (id, width, body) => tile(id, width, 160, at(0, 160 - COPING, body));
  return `<defs><radialGradient id="lamplight"><stop stop-color="#ffe9bd" stop-opacity=".9"/><stop offset=".3" stop-color="#ffc27d" stop-opacity=".45"/><stop offset="1" stop-color="#f29a6c" stop-opacity="0"/></radialGradient><linearGradient id="haze" x2="0" y2="1"><stop stop-color="#b9707a" stop-opacity="0"/><stop offset="1" stop-color="#c07a7c" stop-opacity=".62"/></linearGradient>`
    + `${tile('rail', 20, 60, baluster(3, 10, 48, 14, stone))}${standing('row', 160, lamp(80))}${standing('turns', 320, at(80, 520, urn) + lamp(240))}</defs>`
    + rect(0, 400, W, 186, fill('url(#haze)'))
    + PASSED.map(([x, t]) => at(x, GLASS, act('pass', glow(112), { delay: t - EVENING, hidden: true }))).join('')
    + rect(0, COPING, W, 60, fill('url(#rail)')) + cut(`M0 ${COPING}H${W}V${COPING + 10}H0ZM0 574H${W}V590H0Z`, stone)
    + stroke(`M0 ${COPING}H${W}`, top, 2) + stroke(`M0 575H${W}`, top, 1.2, ' opacity=".5"')
    + `<g class="fixtures" data-round='${JSON.stringify(stops)}' data-lamps='${JSON.stringify(PASSED)}'>`
    + at(LAMPS[0], 0, cut(row(LAMPS.length, 160, 'm-21 520h42v7h-4v61h-34v-61h-4z'), stone) + stroke(row(LAMPS.length, 160, 'm-21 520h42'), top, 2) + stroke(row(LAMPS.length, 160, 'm-10 536h20v34h-20z'), top, 1.2, ' opacity=".55"'))
    + cut(`M0 366H800V${COPING}H0ZM1600 366H${W}V${COPING}H1600Z`, 'url(#turns)') + rect(800, 366, 800, 160, fill('url(#row)')) + '</g>'
    + act('spark', cut('M0-34L4-4 34 0 4 4 0 34-4 4-34 0-4-4Z', '#fff6da'), { hidden: true });
}

function dusk() {
  const r = rng(707);
  const L = LIGHTS.dusk;
  const near = { ...L.layers.near, late: 0.2 };
  const out = [];
  out.push(stars(r, 70, 330, '#f1e6cf', '#e2bf7c', 220));
  out.push(`<path d="M1730 160A40 40 0 1 0 1730 236A32 32 0 1 1 1730 160Z" fill="#f4e7c8"/>`);
  out.push([[90, 150, 1.1], [620, 118, .8], [980, 208, .9], [1660, 132, 1.2], [2010, 214, .8]].map(([x, y, k], i) => at(x, y, `<g class="pl-fog" style="animation-delay:${-9 * i}s">${cut('M0 0Q90-10 210-5Q330-14 460 0Q260 7 0 0Z', y > 200 ? '#c0838a' : '#f3c39f', ' opacity=".5"')}</g>`, ` scale(${k})`)).join(''));
  out.push(at(1108, 112, flare(26) + act('vesper', cut('M0-22L3-3 22 0 3 3 0 22-3 3-22 0-3-3Z', '#fff6da'), { rest: 'scale(.55)' })));
  out.push(ridge(r, { x0: 0, x1: W, base: 470, top: 410, rough: 14, step: 24, color: '#5d4b6d' }));
  out.push(skyline(r, { x0: 0, x1: W, base: 472, hMin: 14, hMax: 60, wMin: 14, wMax: 30, s: { ...L.layers.far, body: '#4f4064', shade: '#47395b' }, sunX: 1200, detail: 2.2 }));
  out.push(at(0, 316, act('voyage', cut('M66 0Q54-20 0-21Q-44-20-64-5L-80-17V15L-64 4Q-44 20 0 20Q52 19 66 0Z', '#3f3557') + stroke('M62-6Q48-20 0-21Q-40-20-60-7M-60 0H60', '#9a6f7c', 1.4) + cut('M-18 24H20L15 33H-13Z', '#2c2540') + cut('M-11 26h5v4h-5zM-2 26h5v4h-5zM7 26h5v4h-5z', '#ffcf7e'), { delay: -62, rest: 'translate(640 0)' })));
  out.push('<g class="district">', skyline(r, { x0: 0, x1: W, base: 540, hMin: 50, hMax: 170, wMin: 30, wMax: 70, s: { ...L.layers.mid, terrace: true }, sunX: 1200, detail: 3.2 }), '</g>');
  out.push(arch());
  const cx = 1500;
  out.push(clockTowerShape({ cx, base: 560, k: 0.66, body: L.layers.mid.body, face: '#ffd78f', gilt: '#b8935a', rim: '#7d5d73', windows: '#ffcf7e' }));
  out.push([1492, 1508].map((x) => at(x, 238, act('chime', cut('M-4 14Q-4 4 0 2Q4 4 4 14L6 17H-6Z', '#2a2340')))).join(''));
  out.push(at(cx, 246, [0, .9].map((late) => act('toll', circle(0, 0, 120, ' fill="none" stroke="#ffe0a3" stroke-width="2.4"'), { delay: late, hidden: true })).join('')));
  out.push(act('roost', [[1380, 238, 1], [1402, 244, .8], [1426, 236, .9], [1446, 242, .7]].map(([x, y, k], i) => at(x, y, act('wing', stroke('M-11-5Q-5-7 0 0Q5-7 11-5', '#1d1829', 2.6), { delay: -.13 * i }), ` scale(${k})`)).join(''), { hidden: true }));
  out.push(`<defs><radialGradient id="clock-lamp"><stop offset="0" stop-color="#ffd78f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd78f" stop-opacity="0"/></radialGradient></defs><circle class="pl-lamp" cx="1500" cy="287" r="76" fill="url(#clock-lamp)"/>`);
  // Nobody sees the windows behind the balustrade come and go, so they hold still.
  out.push(skyline(r, { x0: -20, x1: W + 20, base: 600, hMin: 40, hMax: 90, wMin: 50, wMax: 110, s: near, sunX: 1200, detail: 4.5, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat'] })
    .replace(/ class="(?:pl-on|flick)" style="[^"]*"(?= d="M\S+ (\d+))/g, (motion, y) => (y < COPING ? motion : '')));
  out.push(terrace(), rect(0, 586, W, 14, fill('#16131f')), cat(), traveller());
  return frame('dusk', [[0, '#f6efe2'], [0.08, '#f1d7b6'], [0.2, '#d99a7a'], [0.38, '#8a5e78'], [0.6, '#3d3358'], [1, '#16131f']], out.join(''), 0, DUSK_CUES);
}

export const PLATES = { works, observatory, market, library, tower: () => tower(false), 'tower-night': () => tower(true), unwritten, dusk };
