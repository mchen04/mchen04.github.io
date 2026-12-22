import { rng, n, poly, rect, circle, fill, line, LIGHTS, skyline, ridge, cloud, clockTowerShape } from './kit.mjs';
import { cut, stroke, row } from './cupola.mjs';
import { observatory as drawObservatory } from './observatory.mjs';

const W = 2400;
const STYLE = '<style>@media (prefers-reduced-motion:no-preference){.pl-drift,.pl-puff,.pl-spin,.pl-rev,.pl-train,.pl-twinkle,.pl-flutter,.pl-bulbs,.pl-fog,.pl-pennant,.pl-on,.flick{transform-box:fill-box;transform-origin:center}.pl-drift{animation:pc 140s linear infinite}.pl-drift:nth-of-type(2n){animation-duration:180s;animation-delay:-70s}.pl-puff{animation:psmoke 7s linear infinite}.pl-spin{animation:ps 60s linear infinite}.pl-rev{animation:ps 30s linear infinite reverse}.pl-mill{transform-box:view-box;animation:ps 24s linear infinite}.pl-train{animation:pt 46s linear infinite}.pl-twinkle{animation:pw 3.8s ease-in-out infinite alternate}.pl-twinkle:nth-of-type(2n){animation-delay:-1.4s}.pl-twinkle:nth-of-type(3n){animation-duration:5.2s}.pl-flutter{animation:pf 15s linear infinite}.pl-kite{transform-box:view-box;animation:pk 6.4s ease-in-out infinite alternate}.pl-tail{transform-box:view-box;animation:ptail 3s ease-in-out infinite alternate}.pl-bulbs{animation:pb 3.4s ease-in-out infinite alternate}.pl-draw{animation:pr 3s linear infinite}.pl-fog{animation:pd 40s ease-in-out infinite alternate}.pl-pennant{transform-origin:0 50%;animation:penn .9s ease-in-out infinite alternate}.pl-on{animation:pn 1.6s ease-out both}.pl-lamp{animation:pn 2.6s ease-out 1.1s both}.flick{animation:pl 24s step-end infinite}@keyframes pd{to{transform:translateX(70px)}}@keyframes pc{0%{transform:translateX(-90px);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translateX(90px);opacity:0}}@keyframes psmoke{0%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.5)}12%{opacity:.7}100%{opacity:0;transform:translate(38px,-70px) scale(2.1)}}@keyframes ps{to{transform:rotate(360deg)}}@keyframes pt{from{transform:translateX(1300px)}to{transform:translateX(-1700px)}}@keyframes pw{from{opacity:.35}to{opacity:1}}@keyframes pf{0%{opacity:0;transform:translate(0,0) rotate(0)}10%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translate(120px,-34px) rotate(230deg)}}@keyframes pk{from{transform:rotate(-.7deg)}to{transform:rotate(.9deg)}}@keyframes ptail{from{transform:rotate(-3.5deg)}to{transform:rotate(4.5deg)}}@keyframes pb{from{opacity:.7}to{opacity:1}}@keyframes pr{to{stroke-dashoffset:-24}}@keyframes pl{0%{opacity:1}46%{opacity:.1}71%{opacity:1}}@keyframes penn{from{transform:skewY(-20deg) scaleX(.82)}to{transform:skewY(22deg) scaleX(1.12)}}@keyframes pn{from{opacity:0}}}</style>';
const H = 600;

function frame(id, stops, body, bleed = 0) {
  const grad = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const width = W + 2 * bleed;
  const scene = rect(-bleed, 0, width, H, ` fill="url(#${id}-sky)"`) + body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" preserveAspectRatio="xMidYMid slice">${STYLE}<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">${grad}</linearGradient></defs>${bleed ? at(bleed, 0, scene) : scene}</svg>`;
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
const at = (x, y, body, transform = '') => `<g transform="translate(${x} ${y})${transform}">${body}</g>`;
const ring = (x, y, r, c, w, face = 'none') => circle(x, y, r, ` fill="${face}" stroke="${c}" stroke-width="${w}"`);
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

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

function steam(short = false) {
  const curl = short ? 'M-9 4C-17-13 19-15 9-34C-9-64 63-36 84-68Q82-43 48-44C18-45 43-29 23-18Q4-9 9 4Z'
    : 'M-9 4C-28-24 16-28 6-53C-3-85 74-65 80-90Q96-122 160-102Q134-102 131-90C126-66 50-86 45-54C42-35-2-35 9 4Z';
  return cut(curl, '#c2a09a', ' opacity=".72"')
    + cut(short ? 'M-6 0Q26-27 19-32Q9-58 59-49Q20-52 25-31Q26-14-6 0' : 'M-7 1Q-15-17 11-33C58-54 7-70 78-77Q123-82 123-91Q126-75 82-72C44-67 62-44 20-30Q-2-20-7 1', '#fff8ea', ' opacity=".7"')
    + cut('M13-50Q30-74 76-68Q50-65 47-56T13-50', '#fbf0dd', ' class="pl-puff" style="--dx:-37px;--dy:49px;animation-delay:-3s"');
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
    + stroke('M-101-191L-6-287 214-275M-40-187L-6-287 31-187M-103-181H81L228-261M49-186L81-228 101-197 123-244 143-220 165-260 184-242 213-276M197-257V-138H212V-253', ink, 3)
    + cut('M-94-182H-44V-148H-94ZM-24-150V-212H24L40-176V-150ZM-8-277L-5-319-2-277Z', slate)
    + cut('M-16-202H0V-180H-16ZM6-202H18L28-180H6Z', lamp)
    + stroke('M-34-149H47M-102-196H0L219-278M-22-211H25M-9-148L-36-3M-26-67H31M-101-191L-6-287 214-275M50-184H81L228-261', brass, 3)
    + stroke('M-83-183V-148M-58-183V-148M-96-151H-43M82-215L103-198', brass, 2)
    + ring(-6, -287, 5, brass, 2, ink)
    + ring(205, -135, 8, brass, 3, ink) + stroke('M205-128q14 15-1 19l-31 23m31-23 32 23', ink, 3)
    + cut('M170-88H240V-42H170Z', '#614b66') + stroke('M170-88H240V-42H170ZM181-86V-43L230-86V-43', brass, 3)
    + circle(-5, -301, 5, fill(lamp)));
}

function express() {
  const coach = cut('M0-12V-52Q2-59 18-59H123Q138-59 140-52V-12ZM-6-16H146V-11H-6Z', ink)
    + stroke('M0-52H140M4-19H136', brass, 3)
    + at(9, -28, cut(row(7, 18, 'v-13q0-4 4-4h8v17z'), lamp))
    + ring(21, -9, 8, brass, 2, ink) + ring(119, -9, 8, brass, 2, ink);
  return '<style>@keyframes crossing{from{transform:translateX(2600px)}to{transform:translateX(-2600px)}}</style>'
    + '<g class="pl-train" style="animation-name:crossing;animation-duration:80s;animation-delay:-39s">' + at(817, 462,
    at(40, -80, steam(true), ' scale(1.8 .69)')
    + cut('M0-4L15-21V-46H33V-68L25-82H55L47-68V-46H68V-55Q78-68 88-55V-46H110V-66H103V-72H169V-66H162V-16H177V-10H25L23-4Z', ink)
    + cut('M119-61H133V-42H119ZM139-61H153V-42H139Z', lamp)
    + stroke('M15-45H110M26-82H55M24-22H162M103-71H169M47-45V-25M98-45V-25', brass, 3)
    + ring(14, -38, 7, brass, 2, '#fff3cf') + ring(28, -9, 8, brass, 2, ink)
    + repeat(3, i => ring(62 + 40 * i, -16, 15, brass, 3, ink))
    + stroke('M60-12H142', gilt, 4) + repeat(4, i => at(181 + 148 * i, 0, coach))) + '</g>';
}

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
  return stroke(bands[0].join(''), shadow, 2, ' opacity=".28"') + stroke(bands[1].join(''), lamp, 2.5, ' opacity=".6"');
}

function works() {
  const r = rng(101);
  const out = [districtSky(r, 'w', 961, 247, 106, [[62, 135, 336], [2013, 122, 387]])];
  for (const [x0, x1] of [[-bleed, 587], [1820, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 470, hMin: 59, hMax: 169, wMin: 62, wMax: 126,
      s: LIGHTS.gold.layers.mid, sunX: 961, roofs: ['gable', 'flat', 'stepped', 'dome'], detail: 6 }));
  }
  for (const [x, y, k, plume] of [[-211, 187, 1.1, 1], [305, 212, 1, 0], [655, 181, 1.2, 1], [728, 217, 1, 2], [805, 251, .8, 0], [1910, 206, 1.2, 2], [2106, 256, .8, 0], [2617, 222, 1.1, 1]]) {
    out.push(at(x, y, (plume ? steam(plume === 2) : '') + cut('M-12 0H12L21 281H-21Z', slate)
      + stroke('M-17 0H17M-15 10H15M-15 40H15M-17 93H17', ink, 6)
      + stroke('M-17-3H17M11 4L19 227M-15 40H15', brass, 2), ` scale(${k})`));
  }
  out.push(derrick(), at(1130, 270, cut('M-96 205L-10-8H10L96 205H63L0 34-63 205ZM196 205L231 71H249L280 205Z', shadow)
    + `<g transform="rotate(17.8)">${flywheel()}${at(252, 0, flywheel(true))}</g>`),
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
    ripples(r, x => x < 810 || x > 1800), express(), viaduct());
  return frame('works', [[0, '#f6ecd8'], [0.5, '#f3d7aa'], [0.7, '#eebd8d'], [1, '#e5a07d']], out.join(''), bleed);
}

function observatory() {
  return frame('obs', [[0, '#121830'], [0.4, '#232849'], [0.7, '#3f3760'], [0.88, '#6a4d6c'], [1, '#8f6474']], drawObservatory());
}

function mill() {
  const sail = cut('M1-36V-138H27L22-36Z', '#ad7551')
    + stroke('M1-141V0M22-36L27-138H0M0-36H22M0-62H24M0-87H25M0-112H26', ink, 4)
    + stroke('M0-138H27L22-36M13-137L11-36M-2-141V-11', gilt, 2);
  return at(849, 225, cut('M-68 270L-40 0H40L68 270Z', slate)
    + cut('M-54 4Q-28-3 0-64Q27-3 54 4ZM10 5H40L68 270H25ZM-65 104H65L48 121H-48Z', shadow)
    + stroke('M-54 4H54M0-68Q26-6 54 4M40 5L66 190M-66 103H66M-66 87H66', brass, 3)
    + at(-63, 104, stroke(row(10, 14, 'v-18'), ink, 3)) + at(-7, 71, panes(1, 0))
    + '<g class="pl-mill" style="transform-origin:0px 0px"><g transform="rotate(27)">'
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
  return `<g class="pl-kite" style="transform-origin:${anchor}px 524px;animation-duration:${swallow ? 7 : 5}s">`
    + stroke(`M${anchor} 524Q${x - 42} 324 ${x} ${y}`, '#6b5363', 1.8)
    + at(x, y, silk + `<g class="pl-tail" style="transform-origin:0px 35px">${tail}</g>`, ` rotate(${angle}) scale(${scale})`) + '</g>';
}

function festoon(x, y, length, sag, count) {
  return at(x, y, stroke(`M0 0q${length / 2} ${2 * sag} ${length} 0`, ink, 3)
    + `<g class="pl-bulbs">` + repeat(count - 1, i => {
      const t = (i + 1) / count;
      return at(n(t * length), n(4 * sag * t * (1 - t)),
        cut('M-2 0H2V9H7V34H-7V9H-2Z', ink) + cut('M-6 11Q-16 21-6 31H6Q16 21 6 11Z', i % 3 ? lamp : '#f48852')
        + stroke('M0 11Q-6 20 0 30', '#fff3cf', 3));
    }) + '</g>');
}

function visitor(x, y, scale, coat = ink) {
  return at(x, y, circle(0, -36, 6, fill(ink)) + cut('M-4-30H4L9-9H-10Z', coat)
    + stroke('M-4-12L-5 0M3-12L6 0', ink, 4) + stroke('M-5-30H4', brass, 2), ` scale(${scale})`);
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

function shop(x, y, k, cloth, kind) {
  const stripes = repeat(9, i => {
    const a = (i - 4.5) * 20, b = (i - 4.5) * 26;
    return cut(`M${a} 0h20L${b + 26} 50v5q-13 20-26 0v-5Z`, i % 2 ? '#ffdc9d' : cloth);
  });
  return at(x, y, cut('M-100 0H100V200H-100Z', ink)
    + cut('M-88 53H88V125H-88Z', '#8d5350') + at(-72, 112, panes(5, 32), ' scale(1 1.8)')
    + visitor(kind === 'fruit' ? 17 : -34, 130, 1.5) + wares(kind) + cut('M-109 124H109V138H-109Z', slate)
    + stroke('M-105 125H105M-89 52V124M89 52V124M-84 149H84V184H-84Z', brass, 3)
    + stripes + stroke('M-117 50H117M-95-2H95', ink, 4) + stroke('M-117 48H117M-96-4H96', gilt, 2), ` scale(${k})`);
}

function flowerCart() {
  const blooms = [-82, -50, 16, 44, 81].map((x,i) => at(x, 0,
    cut('M-5 1Q-33-51-24-56Q-5-46-2-18L4-65Q15-47 7-27Q29-61 25-41L7 4Z', '#49706b')
    + cut('M-18-33Q-31-57-12-51Q-7-74 4-58Q22-72 16-49Q32-49 18-36Q0-47-18-33Z', i % 2 ? '#dc7046' : lamp)
    + cut('M-15-21H15L9 1H-9Z', '#b36047') + stroke('M-15-21H15', gilt, 3), ` scale(1 ${[.8,1.2,1,.8,1.4][i]})`)).join('');
  return at(1650, 539, visitor(-13, -2, 1.94) + blooms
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
  out.push(festoon(600, 342, 432, 38, 7), festoon(1032, 342, 400, 66, 7), festoon(1432, 342, 397, 55, 7),
    shop(753, 431, 1, '#a14c3f', 'pottery'), shop(995, 454, .82, '#b87a39', 'bread'),
    shop(1410, 450, .86, '#357175', 'fruit'), flowerCart(),
    visitor(1150, 518, .86, '#614b66'), visitor(1129, 518, .7), visitor(1294, 541, .92),
    cut('M1111 582Q1190 575 1270 583Q1196 587 1111 582Z', '#a3828c'), visitor(1188, 581, 1.5),
    stroke('M1187 541L1207 536 1214 524M1181 541L1166 553', ink, 6),
    cut('M1194 535Q1167 546 1146 533Q1151 547 1162 546L1153 552Q1176 549 1194 541Z', '#b74839'),
    cut('M1232 581Q1232 564 1245 564L1243 554L1251 559L1258 554L1256 566L1252 580Z', ink), stroke('M1238 579q-17 2-14-11t-4-9', ink, 4));
  return frame('market', [[0, '#f7e9cf'], [0.5, '#f5d2a0'], [0.75, '#f0b585'], [1, '#e79b78']], out.join(''), bleed);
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
    + at(-132, 58, panes(11, 25), ' scale(1 1.22)') + at(-140, 64, stroke(row(12, 25, 'v-47'), brass, 2.5)));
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
    + stroke('M-103-30L-29-46M103-30L29-46M-45 103V59A45 45 0 0 1 45 59V103', brass, 3)
    + cut('M-36 103V59A36 36 0 0 1 36 59V103Z', lamp)
    + stroke('M0 22V103M-38 60H38M-26 34L0 60 26 34M-23 103V62M23 103V62', shadow, 4)
    + at(-163, 88, panes(3, 39), ' scale(1 2)') + at(71, 88, panes(3, 39), ' scale(1 2)')
    + [-177,-138,-99,-60,60,99,138,177].map(x => at(x, 6, column)).join('')
    + cut('M-196 103H196L242 153H-242Z', shadow)
    + stroke(repeat(7, i => `M${-196 - i * 7} ${104 + 8 * i}h${392 + i * 14}`), '#f6dcaa', 3)
    + visitor(-12, 106, .83) + visitor(66, 126, 1, '#a8574a') + visitor(91, 126, .79, '#614b66'));
}

function leaves() {
  const sheet = cut('M-24-13Q-10-16 0-7Q9-16 24-13L18 12Q7 11 0 18Q-6 11-19 11Z', '#fff3cf', ' stroke="#ac734b" stroke-width="2"')
    + cut('M0-7Q9-16 24-13L18 12Q7 11 0 18Z', lamp) + stroke('M0-7V17M-17-6L-6-2M-15 1L-7 4', '#8a6a5a', 2);
  return [[1410,195,-29,1],[1516,134,20,.73],[1620,99,-18,.82],[1780,127,23,.62],[1934,82,-10,.46]].map(([x,y,a,k], i) =>
    `<g class="pl-flutter" style="animation-duration:${15 + i}s;animation-delay:-${[3,9,4,14,11][i]}s">${at(x,y,sheet,` rotate(${a}) scale(${k})`)}</g>`).join('');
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
  out.push(at(1440, 568, visitor(52, -10, 1.13, '#a8574a') + stroke('M6-62L75 7M50-38L34-45 24-45', ink, 4)
    + stroke('M40-60H63M6-61L28-40M21 14H102M126 14H177', brass, 3)
    + cut('M-17-36Q-1-10 64-17H169Q195-17 203-44Q207-6 163 5H24Q-10 3-17-36ZM86-17Q94-47 146-40L167-17Z', ink)
    + stroke('M-16-36Q-7-5 47-9H153Q197-8 203-42M86-17Q94-47 146-40L167-17M6 11H164M55 18H97', brass, 3)
    + cut('M104-20V-33H117V-20ZM123-20V-33H137V-20Z', lamp)));
  return out.join('');
}

function library() {
  const r = rng(404);
  const out = [districtSky(r, 'l', 894, 172, 74, [[189, 198, 425], [1848, 247, 430]]), leaves()];
  for (const [x0, x1] of [[-bleed, 728], [1655, W + bleed]]) {
    out.push(skyline(r, { x0, x1, base: 472, hMin: 48, hMax: 153, wMin: 64, wMax: 131,
      s: LIGHTS.gold.layers.mid, sunX: 894, detail: 5, roofs: ['mansard', 'gable', 'dome', 'cone'] }));
  }
  out.push(cut('M539 195q15-4 26 5q11-10 23-9q-16 4-23 14q-11-9-26-10M628 175q9-4 19 4q9-7 18-5q-10 3-18 10q-9-7-19-9M601 211q6-3 14 3q9-6 17-4q-10 2-17 8q-7-6-14-7', slate),
    canal(r), rotunda(), portico());
  return frame('lib', [[0, '#f6efe3'], [0.5, '#f1e1cc'], [0.8, '#e9cbb3'], [1, '#e0b9a2']], out.join(''), bleed);
}

function tower(night = false) {
  const r = rng(505);
  const L = night ? LIGHTS.dusk : LIGHTS.gold;
  const out = [];
  if (night) {
    out.push(stars(r, 140, 360, '#f1e6cf', '#e2bf7c'));
    out.push(sun('t', 1240, 330, 110, '#fbf3df', '#efe1c0', '#f4e7c8', 0.35));
  } else out.push(sun('t', 1240, 330, 130, L.sun.core, L.sun.disc, L.sun.halo, 0.9));
  out.push(`<g class="pl-drift">${cloud(r, { x: 300, y: 160, w: 480, h: 90, c: L.cloud, lx: 1 })}</g>`);
  out.push(`<g class="pl-drift">${cloud(r, { x: 1700, y: 130, w: 420, h: 80, c: L.cloud, lx: -1 })}</g>`);
  out.push(ridge(r, { x0: 0, x1: W, base: 432, top: 392, rough: 12, step: 24, color: night ? '#3d3456' : '#e8bb9a' }));
  out.push(skyline(r, { x0: 0, x1: W, base: 434, hMin: 8, hMax: 40, wMin: 12, wMax: 26, s: L.layers.far, sunX: 1240 }));
  out.push(water('tw', 432, [[0, L.water[0]], [1, L.water[2]]], 1240, L.glint, r));
  const s = L.layers.mid;
  const c = night ? '#2a2440' : '#86677a';
  const cx = 1200;
  const base = 520;
  out.push(poly([[cx - 92, base + 12], [cx - 70, base - 4], [cx - 30, base - 9], [cx + 34, base - 8], [cx + 72, base - 3], [cx + 96, base + 12]], fill(night ? '#1d1a2e' : '#6e5568')));
  out.push(clockTowerShape({ cx, base: base - 6, k: 0.68, body: c, face: night ? '#efe1c0' : L.sun.disc, gilt: L.gilt, rim: night ? '#9a8fc4' : '#ffe7b0', windows: night ? '#ffd27a' : L.sun.disc }));
  out.push(skyline(r, { x0: -20, x1: 980, base: 520, hMin: 40, hMax: 170, wMin: 30, wMax: 70, s, sunX: 1240, detail: 3.2 }));
  out.push(skyline(r, { x0: 1440, x1: W + 20, base: 520, hMin: 40, hMax: 170, wMin: 30, wMax: 70, s, sunX: 1240, detail: 3.2 }));
  out.push(rect(0, 518, 980, 10, fill(s.shade)), rect(1440, 518, 980, 10, fill(s.shade)));
  const n2 = L.layers.near;
  out.push(skyline(r, { x0: -20, x1: 700, base: 600, hMin: 30, hMax: 70, wMin: 60, wMax: 110, s: n2, sunX: 1240, detail: 5, dark: true, roofs: ['gable', 'mansard'] }));
  out.push(skyline(r, { x0: 1700, x1: W + 20, base: 600, hMin: 30, hMax: 70, wMin: 60, wMax: 110, s: n2, sunX: 1240, detail: 5, dark: true, roofs: ['gable', 'mansard'] }));
  return night
    ? frame('towern', [[0, '#151a33'], [0.45, '#2b2e52'], [0.7, '#5a4a6e'], [1, '#3a3352']], out.join(''))
    : frame('tower', [[0, '#f6ecd8'], [0.4, '#f4dcb2'], [0.62, '#f0c48f'], [0.72, '#e8a57c'], [1, '#e8a57c']], out.join(''));
}

function unwritten() {
  const r = rng(606);
  const out = ['<style>@media (prefers-reduced-motion:no-preference){.pl-load{transform-box:view-box;transform-origin:1200px 188px;animation:plsway 5.5s ease-in-out infinite alternate}@keyframes plsway{from{transform:rotate(-2.6deg)}to{transform:rotate(2.6deg)}}}</style>'];
  const g = '#b4893f';
  out.push(ridge(r, { x0: 0, x1: W, base: 440, top: 380, rough: 14, step: 26, color: '#e6ddd0' }));
  const ghost = [];
  let x = 200;
  while (x < 2200) {
    const w = r.range(60, 130);
    const h = r.range(80, 260);
    const roof = r.pick(['gable', 'spire', 'dome', 'flat']);
    const top = 470 - h;
    let d = `M${n(x)} 470V${n(top)}`;
    if (roof === 'gable') d += `L${n(x + w / 2)} ${n(top - w * 0.5)}L${n(x + w)} ${n(top)}`;
    else if (roof === 'spire') d += `L${n(x + w / 2)} ${n(top - w * 1.6)}L${n(x + w)} ${n(top)}`;
    else if (roof === 'dome') d += `A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w)} ${n(top)}`;
    else d += `H${n(x + w)}`;
    d += 'V470';
    ghost.push(d);
    if (r.chance(0.6)) for (let yy = top + 20; yy < 470; yy += 30) ghost.push(`M${n(x)} ${n(yy)}H${n(x + w)}`);
    x += w + r.range(10, 50);
  }
  out.push(`<path d="${ghost.join('')}" fill="none" stroke="${g}" stroke-width="2.4" stroke-dasharray="7 5" opacity=".8" class="pl-draw"/>`);
  out.push(`<defs><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2ebe1" stop-opacity="0"/><stop offset=".6" stop-color="#f2ebe1" stop-opacity=".5"/><stop offset="1" stop-color="#f2ebe1" stop-opacity=".85"/></linearGradient><radialGradient id="sign-lamp"><stop offset="0" stop-color="#ffd78f" stop-opacity=".7"/><stop offset="1" stop-color="#ffd78f" stop-opacity="0"/></radialGradient></defs><g class="pl-fog">${rect(-100, 350, W + 200, 250, ' fill="url(#fog)"')}</g>`);
  out.push(rect(960, 470, 520, 16, fill('#d9cbbd')));
  out.push(rect(1080, 370, 240, 100, fill('#a8939a')));
  out.push(rect(1156, 416, 48, 54, fill('#8d7a74')));
  out.push(rect(1162, 422, 36, 48, fill('#2a2440')));
  out.push(line(1162, 422, 1198, 422, ' stroke="#6d5c5c" stroke-width="2"'));
  out.push(line(1080, 410, 1320, 410, ' stroke="#8d7a74" stroke-width="2" opacity=".55"'));
  const win = [];
  for (const wx of [1100, 1136, 1172, 1220, 1256, 1292]) win.push(`M${wx} 386h14v18h-14z`);
  out.push(`<path d="${win.join('')}" fill="#6d5c5c"/>`);
  out.push(rect(1080, 345, 58, 25, fill('#a8939a')), rect(1242, 345, 78, 25, fill('#a8939a')));
  for (const cx of [1084, 1124, 1164, 1204, 1244, 1284]) out.push(rect(cx, 318, 9, 52, fill('#8d7a74')));
  out.push(rect(1078, 310, 252, 10, fill('#8d7a74')));
  out.push(line(1080, 370, 1140, 320, ' stroke="#8d7a74" stroke-width="3"'));
  out.push(rect(1030, 446, 34, 12, fill('#8d7a74')), rect(1040, 434, 26, 12, fill('#8d7a74')));
  const scaf = [];
  for (const sx of [1040, 1080, 1120, 1160]) scaf.push(`M${sx} 470V250`);
  for (const sy of [250, 300, 350, 400, 450, 470]) scaf.push(`M1040 ${sy}H1160`);
  for (let sy = 250; sy + 100 <= 470; sy += 100) scaf.push(`M1040 ${sy}L1160 ${sy + 100}`);
  out.push(`<path d="${scaf.join('')}" fill="none" stroke="#8d7a74" stroke-width="2.5"/>`);
  out.push(rect(1474, 170, 12, 300, fill('#8d7a74')));
  out.push(rect(1456, 456, 48, 16, fill('#8d7a74')));
  out.push(rect(1452, 470, 56, 6, fill('#6d5c5c')));
  for (let sy = 190; sy < 470; sy += 40) out.push(line(1474, sy + 20, 1486, sy, ' stroke="#a8939a" stroke-width="1.4" opacity=".7"'));
  out.push(line(1160, 176, 1480, 176, ' stroke="#8d7a74" stroke-width="3"'), line(1160, 188, 1480, 188, ' stroke="#8d7a74" stroke-width="2"'));
  for (let jx = 1180; jx < 1480; jx += 40) out.push(line(jx, 176, jx + 20, 188, ' stroke="#a8939a" stroke-width="1.2" opacity=".7"'));
  out.push(rect(1480, 176, 78, 8, fill('#8d7a74')), rect(1536, 176, 22, 20, fill('#a8939a')));
  out.push(poly([[1474, 170], [1480, 148], [1486, 170]], fill('#8d7a74')));
  out.push(line(1480, 152, 1180, 176, ' stroke="#a8939a" stroke-width="1.2" opacity=".7"'), line(1480, 152, 1550, 176, ' stroke="#a8939a" stroke-width="1.2" opacity=".7"'));
  out.push(rect(1486, 188, 22, 20, fill('#a8939a')));
  out.push(`<g class="pl-load">${line(1200, 188, 1200, 270, ' stroke="#6d5c5c" stroke-width="1.5"')}${circle(1200, 270, 2.5, fill('#6d5c5c'))}${rect(1186, 272, 28, 20, fill('#a8939a'))}${line(1186, 272, 1214, 272, ' stroke="#8d7a74" stroke-width="2"')}</g>`);
  out.push(`<path d="M1135 470C1120 510 1000 548 830 600L1250 600C1180 558 1218 515 1225 470Z" fill="#d9cbbd"/>`);
  out.push(`<path d="M1135 470C1120 510 1000 548 830 600M1225 470C1218 515 1180 558 1250 600" fill="none" stroke="#8d7a74" stroke-width="3" opacity=".8"/>`);
  out.push(`<path d="M1105 500H1216M1041 530H1209M947 563H1216M879 585H1232" fill="none" stroke="#c2ad9c" stroke-width="2.5" opacity=".7"/>`);
  out.push(rect(1360, 470, 10, 115, fill('#6d5c5c')));
  out.push(`<path d="M1296 486h64v26h-64l-14-13z" fill="#8a6f60"/>`);
  out.push(`<path d="M1370 524h64l14 13-14 13h-64z" fill="#8a6f60"/>`);
  out.push(`<circle cx="1365" cy="466" r="30" fill="url(#sign-lamp)"/>`);
  out.push(circle(1365, 466, 6, fill('#ffd78f')));
  out.push('<ellipse cx="1365" cy="585" rx="32" ry="6" fill="#c2ad9c" opacity=".45"/>');
  return frame('unw', [[0, '#efe8dd'], [0.6, '#ece2d6'], [1, '#f2ebe1']], out.join(''));
}

function dusk() {
  const r = rng(707);
  const L = LIGHTS.dusk;
  const near = { ...L.layers.near, late: 0.2 };
  const out = [];
  out.push(stars(r, 70, 330, '#f1e6cf', '#e2bf7c', 220));
  out.push(`<path d="M1730 160A40 40 0 1 0 1730 236A32 32 0 1 1 1730 160Z" fill="#f4e7c8"/>`);
  out.push(ridge(r, { x0: 0, x1: W, base: 470, top: 410, rough: 14, step: 24, color: '#5d4b6d' }));
  out.push(skyline(r, { x0: 0, x1: W, base: 472, hMin: 14, hMax: 60, wMin: 14, wMax: 30, s: { ...L.layers.far, body: '#4f4064', shade: '#47395b' }, sunX: 1200, detail: 2.2 }));
  out.push(skyline(r, { x0: 0, x1: W, base: 540, hMin: 50, hMax: 170, wMin: 30, wMax: 70, s: L.layers.mid, sunX: 1200, detail: 3.2 }));
  const cx = 1500;
  out.push(clockTowerShape({ cx, base: 560, k: 0.66, body: L.layers.mid.body, face: '#ffd78f', gilt: '#b8935a', rim: '#7d5d73', windows: '#ffcf7e' }));
  out.push(`<defs><radialGradient id="clock-lamp"><stop offset="0" stop-color="#ffd78f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd78f" stop-opacity="0"/></radialGradient></defs><circle class="pl-lamp" cx="1500" cy="287" r="76" fill="url(#clock-lamp)"/>`);
  out.push(skyline(r, { x0: -20, x1: W + 20, base: 600, hMin: 40, hMax: 90, wMin: 50, wMax: 110, s: near, sunX: 1200, detail: 4.5, dark: true, roofs: ['gable', 'gable', 'mansard', 'flat'] }));
  out.push(rect(0, 586, W, 14, fill('#16131f')));
  return frame('dusk', [[0, '#f6efe2'], [0.08, '#f1d7b6'], [0.2, '#d99a7a'], [0.38, '#8a5e78'], [0.6, '#3d3358'], [1, '#16131f']], out.join(''));
}

export const PLATES = { works, observatory, market, library, tower: () => tower(false), 'tower-night': () => tower(true), unwritten, dusk };
