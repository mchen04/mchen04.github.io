import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args], { encoding: 'utf8' })).data;
const failures = [];

ab('set', 'viewport', '320', '720');
ab('open', base + '/projects/audiobook-stack/');

// A cached script can bypass network interception. A sandbox keeps the menu
// script-free regardless of which release the browser has already visited.
const { menu, link } = ab('eval', `(async () => {
  const frame = document.createElement('iframe');
  frame.sandbox = 'allow-same-origin';
  frame.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0';
  frame.src = '/projects/lfm25-delegate/';
  const loaded = new Promise(resolve => frame.onload = resolve);
  document.body.append(frame);
  try {
    await loaded;
    const page = frame.contentDocument;
    await page.fonts.ready;
    const fits = (a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.left >= 0 && r.right <= frame.contentWindow.innerWidth && a.scrollWidth <= a.clientWidth;
    };
    const links = [...page.querySelectorAll('#site-nav a')];
    const menu = !page.documentElement.classList.contains('js') && links.length > 0 && links.every(fits);
    // Some systems use a wider monospace face that exposes the clipped end of this link.
    page.documentElement.style.setProperty('--ui', 'monospace');
    return { menu, link: fits(page.querySelector('.cta-row a')) };
  } finally {
    frame.remove();
  }
})()`).result;
if (!menu) failures.push('The script-free menu is hidden or clipped at 320px');
if (!link) failures.push('The LFM2.5-Audio article link is clipped at 320px');

// The audiobook player used to push the following links down as soon as its image arrived.
const { waiting, loaded } = ab('eval', `(async () => {
  const img = document.querySelector('.case-shot img');
  const links = document.querySelector('.cta-row');
  img.scrollIntoView();
  await img.decode();
  await document.fonts.ready;
  // Even a previous check's probe can be in the browser cache, revealing the size immediately.
  const cold = img.cloneNode();
  cold.src = img.currentSrc + '?cold=' + crypto.randomUUID();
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
