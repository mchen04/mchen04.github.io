import { circle, fill, rect } from './kit.mjs';

const ink = '#251f2c';
const gold = '#cd9350';
const light = '#ffe2a6';

export const stroke = (d, c, w = 1.5, extra = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${extra}/>`;
export const cut = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`;
export const row = (count, pitch, d) => Array.from({ length: count }, (_, i) => `M${i * pitch} 0${d}`).join('');

// Keep the barrel, collars and objective on one axis. The near half of the
// split shell, bearing and fork cover the back of the tube, not the lens.
function refractor(scope, glint) {
  const rings = [[28, 6, 11], [51, 6, 14], [98, 5, 14], [122, 6, 17], [152, 8, 19]];
  return `<defs><linearGradient id="turned" x2="0" y2="1">
    <stop stop-color="#8e5738"/><stop offset=".12" stop-color="#ffcc76"/><stop offset=".24" stop-color="#fff3cf"/>
    <stop offset=".38" stop-color="#e8ad59"/><stop offset=".73" stop-color="#b36b36"/><stop offset=".89" stop-color="#654039"/><stop offset="1" stop-color="#e8ad59"/>
  </linearGradient></defs>
  <g transform="translate(9 -18)"><g${scope && ` class="${scope}"`}><g transform="rotate(-40)" stroke="${ink}" stroke-width="2" fill="url(#turned)">
    <path d="M-10-8H53V-11H124V-15H156V15H124V11H53V8H-10Z"/>
    ${rings.map(([x, w, h]) => rect(x, -h, w, 2 * h, ' rx="1.5"')).join('')}
    ${stroke('M67-11v-8h27v8', gold, 3)}
    <path d="M56-22h36v-1h9v8h-9v-1H56Z"/>
    <ellipse cx="160" rx="7" ry="18.5" fill="${gold}"/>
    <ellipse cx="161" rx="5" ry="15" fill="#254254"/>
    ${cut('M158-4q2-14 6-6l-5 15z', '#9be0da', ' stroke="none"')}
    ${stroke('M155-15q5-6 8-1M130-9h19M160-6l2-3', light, 2.4)}
    ${glint && `<g transform="translate(163 -4)"><path class="${glint}" opacity="0" stroke="${gold}" fill="#fff8e6" d="M0-34L4-4 24 0 4 4 0 34-4 4-24 0-4-4Z"/></g>`}
  </g></g></g>`;
}

// Origin at the spring of the dome, sill at +66, in both plates.
export function cupola(x, y, k, { wall, shadow, rim, scope = '', glint = '', inside = '' }) {
  const ribs = 'M-50 0Q-48-50-8-64M-30 0Q-28-49-8-64M-8-64Q-3-45-4 0M43 0Q43-25 54-38';
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <defs><linearGradient id="enamel" x1=".1" y1="1" x2=".85" y2=".15"><stop stop-color="${ink}"/><stop offset=".48" stop-color="${wall}"/><stop offset=".86" stop-color="${rim}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
    ${cut('M-64 0A64 64 0 0 1-8-63.5Q22-65 48-42Q62-28 64 0Z', ink, ' class="solid"')}
    ${cut('M-6-60Q21-61 42-42L45 0H-8Z', '#ac6944', ' opacity=".45"')}
    ${refractor(scope, glint)}
    ${cut('M-64 0A64 64 0 0 1-7-64Q3-42 0 0ZM32 0Q33-22 54-38Q65-20 64 0Z', 'url(#enamel)', ' class="solid"')}
    ${stroke(ribs, ink, 3)}${stroke(ribs, rim, 1.3, ' transform="translate(1.6 0)"')}
    ${stroke('M-63-8Q-53-57-7-64Q3-45 0 0M32 0Q33-22 54-38Q64-21 64 0', light, 2.5)}
    ${cut('M-3 0L2-20H16L26 0', shadow)}${circle(9, -18, 10, ` fill="${gold}" stroke="${ink}" stroke-width="3"`)}${circle(9, -18, 4, fill(ink))}
    ${cut('M-60 0H60V66H-60Z', wall, ' class="solid"')}
    ${cut('M-60 0H-26V66H-60ZM-26 8H60V13L-26 19Z', shadow)}
    ${cut('M-70-3H70V4L61 10H-61L-70 4ZM-66 54H66V66H-66Z', ink)}
    ${stroke('M-69-2H69M-63 7H63M-66 54H66M59 11V54', rim, 2)}
    <g transform="translate(-47 49)">
      ${cut(row(5, 21, 'v-22a5 5 0 0 1 10 0v22z'), '#ffd98a', ' stroke="#251f2c" stroke-width="2"')}
      ${inside}${stroke(row(5, 21, 'h10m-5 0v-26m-6 9h12'), shadow)}
      ${stroke(row(6, 21, 'm-5 4v-39'), rim, 2)}
    </g>
  </g>`;
}
