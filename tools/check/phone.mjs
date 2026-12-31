import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args], { encoding: 'utf8' })).data;
const failures = [];

// The two longest section names compete for space with the current-page star when scripts are off.
ab('set', 'viewport', '320', '720');
ab('network', 'route', base + '/portfolio.js', '--abort');
try {
  ab('open', base + '/projects/lfm25-delegate/');
  const { menu, link } = ab('eval', `document.fonts.ready.then(() => {
    const fits = (a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.left >= 0 && r.right <= innerWidth && a.scrollWidth <= a.clientWidth;
    };
    const links = [...document.querySelectorAll('#site-nav a')];
    const menu = !document.documentElement.classList.contains('js') && links.length > 0 && links.every(fits);
    // Some systems use a wider monospace face that exposes the clipped end of this link.
    document.documentElement.style.setProperty('--ui', 'monospace');
    return { menu, link: fits(document.querySelector('.cta-row a')) };
  })`).result;
  if (!menu) failures.push('The script-free menu is hidden or clipped at 320px');
  if (!link) failures.push('The LFM2.5-Audio article link is clipped at 320px');
} finally {
  ab('network', 'unroute', base + '/portfolio.js');
}

// The audiobook player used to push the following links down as soon as its image arrived.
ab('open', base + '/projects/audiobook-stack/');
const { waiting, loaded } = ab('eval', `(async () => {
  const img = document.querySelector('.case-shot img');
  const links = document.querySelector('.cta-row');
  img.scrollIntoView();
  await img.decode();
  await document.fonts.ready;
  // A fresh URL lets us measure the real picture before the browser knows its intrinsic size.
  const cold = img.cloneNode();
  cold.src = img.currentSrc + '?cold';
  img.parentElement.replaceChildren(cold);
  const measure = () => ({ height: cold.height, top: links.offsetTop });
  if (cold.complete) throw new Error('Player image already loaded');
  const waiting = measure();
  await cold.decode();
  return { waiting, loaded: measure() };
})()`).result;
if (!loaded.height || waiting.height !== loaded.height || waiting.top !== loaded.top) {
  failures.push(`Audiobook player height ${waiting.height} → ${loaded.height}px, links ${waiting.top} → ${loaded.top}px`);
}
if (failures.length) throw new Error(failures.join('\n'));
console.log('320px: menu and article link fit; audiobook links stayed in place');
