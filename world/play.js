const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Read the animation clock rather than counting frames. Its elapsed time also
// includes the slow crossings that take several repeats of the foreground.
function follow(element, clock, draw) {
  let frame;
  function tick() {
    draw(clock.currentTime / 1000);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !element.hasAttribute('data-idle') && !reduced.matches) tick();
  }
  const idle = new MutationObserver(sync);
  idle.observe(element, { attributes: true, attributeFilter: ['data-idle'] });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
  return () => {
    cancelAnimationFrame(frame);
    idle.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
  };
}

async function home(world) {
  const { harbor } = await import('./harbor.js');
  const draw = harbor(world);
  let cancel;
  function sync() {
    cancel?.();
    const clock = world.querySelector('.pl-peal').getAnimations()[0];
    const lit = !!clock && !world.classList.contains('blueprint') && !reduced.matches;
    if (lit) cancel = follow(world, clock, draw);
    if (lit !== world.classList.contains('lit')) world.classList.toggle('lit', lit);
  }
  new MutationObserver(sync).observe(world, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', sync);
  sync();
}

function plate(parent) {
  const footer = parent.matches('footer');
  let active,
    loading,
    request = 0,
    near = false;
  function pause() {
    if (!active) return;
    const idle = document.hidden || !active.visible;
    active.host.toggleAttribute('data-idle', idle);
    // Playing a finished entrance again would turn the windows off on every scroll.
    for (const a of active.animations) {
      if (idle && a.playState === 'running') a.pause();
      if (!idle && a.playState === 'paused') a.play();
    }
  }
  const visibility = new IntersectionObserver((entries) => {
    if (active && entries.at(-1).target === active.host) {
      active.visible = entries.at(-1).isIntersecting;
      pause();
    }
  });
  function clear() {
    if (!active) return;
    visibility.unobserve(active.host);
    active.cancel();
    active.host.remove();
    active = null;
  }
  async function sync() {
    // The stylesheet owns the mapping from breadcrumbs and theme to shared art.
    const match = getComputedStyle(parent)
      .getPropertyValue('--plate')
      .match(/\/(?:assets\/[a-f0-9]+\/)?world\/([a-z]+)(-night)?\.svg/);
    const src = !reduced.matches && match?.[0];
    if (src === loading) return;
    loading = src;
    const current = ++request;
    if (active?.src !== src) clear();
    if (!src || !near || active) return;
    const [text, { animate }] = await Promise.all([
      fetch(src).then((response) => {
        if (!response.ok) throw new Error(`Illustration ${response.status}`);
        return response.text();
      }),
      footer ? import('./terrace.js') : import(`./${match[1]}.js`),
    ]);
    if (request !== current) return;
    const host = document.createElement('div');
    host.className = 'illustration';
    host.setAttribute('aria-hidden', 'true');
    // Identically named gradients and keyframes must stay local to each plate.
    const root = host.attachShadow({ mode: 'open' });
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    // Match the bottom-aligned cover crop, including very wide displays.
    svg.style.cssText = 'display:block;width:100%;height:auto;min-height:100%;position:absolute';
    svg.style.top = 'var(--align,100%)';
    svg.style.translate = '0 calc(-1 * var(--align,100%))';
    root.append(svg);
    parent.prepend(host);
    try {
      const draw = animate(root, !!match[2]);
      const animations = svg.getAnimations({ subtree: true });
      const clock = animations.find((a) => a.effect.getTiming().iterations === Infinity);
      const cancel = follow(host, clock, draw);
      active = { src, host, animations, cancel, visible: true };
      visibility.observe(host);
    } catch (error) {
      host.remove();
      throw error;
    }
  }
  function refresh() {
    sync().catch((error) => console.warn('Using the background illustration', error));
  }
  new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      if (near && !active) {
        loading = null;
        refresh();
      }
    },
    { rootMargin: '300px' },
  ).observe(parent);
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', pause);
}

const world = document.querySelector('.world');
if (world) home(world).catch((error) => console.warn('Using the original harbor', error));
for (const element of document.querySelectorAll('.page-head,footer')) plate(element);
