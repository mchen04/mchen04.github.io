const duration = 12;

// Keep both plates in the compositor. Only the transparent strip between them
// changes, and all three origins land on the same device pixel at every crop.
export function compose(picture, illustrate, foot) {
  const { width, height } = picture.getBoundingClientRect();
  const scale = Math.min(width / 700, height / 420);
  const ratio = Math.min(devicePixelRatio, 2, 2 / scale);
  const pixel = scale * ratio;
  const w = Math.round(width * ratio);
  const h = Math.round(height * ratio);
  const night = document.documentElement.classList.contains('night');
  function layer() {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixel, 0, 0, pixel, w / 2, h / 2 - 210 * pixel);
    ctx.lineCap = ctx.lineJoin = 'round';
    return { canvas, ctx, art: illustrate(ctx, night, foot) };
  }
  const back = layer(),
    actors = layer(),
    front = layer();
  back.art.back();
  front.art.front();
  picture.replaceChildren(back.canvas, actors.canvas, front.canvas);
  const { canvas, ctx, art } = actors;
  let previous;
  return (time) => {
    const bounds = art.bounds(time);
    // Change the buffer only at a cut, never for every step. Round the crop, not
    // the drawing coordinates, so the path and the soles stay registered.
    if (!previous || bounds.some((edge, i) => edge !== previous[i])) {
      const [left, top, right, bottom] = bounds;
      const origin = h / 2 - 210 * pixel;
      const x = Math.max(0, Math.floor(w / 2 + left * pixel));
      const y = Math.max(0, Math.floor(origin + top * pixel));
      canvas.width = Math.min(w, Math.ceil(w / 2 + right * pixel)) - x;
      canvas.height = Math.min(h, Math.ceil(origin + bottom * pixel)) - y;
      canvas.style.transform = `translate3d(${(width * x) / w}px, ${(height * y) / h}px, 0)`;
      canvas.style.width = `${(100 * canvas.width) / w}%`;
      canvas.style.height = `${(100 * canvas.height) / h}%`;
      ctx.setTransform(pixel, 0, 0, pixel, w / 2 - x, origin - y);
      ctx.lineCap = ctx.lineJoin = 'round';
      previous = bounds;
    } else {
      ctx.save();
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    art.draw(time);
  };
}

export function play(illustrate) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const masthead = document.querySelector('.masthead').offsetHeight;
  for (const stage of document.querySelectorAll('.story')) {
    const picture = stage.querySelector('[role=img]');
    const foot = !!stage.closest('footer');
    const button = document.createElement('button');
    button.type = 'button';
    let near = false,
      visible = false,
      paused = false;
    let elapsed = 0,
      frame = 0,
      last,
      paint;
    function control() {
      const action = elapsed === duration ? 'Replay' : paused ? 'Resume' : 'Pause';
      button.title = `${action} ${foot ? 'footer' : 'header'} animation`;
      button.setAttribute('aria-label', button.title);
      const path = {
        Pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
        Resume: 'M6 3l15 9-15 9z',
        Replay: 'M12 4V1l-5 4.5 5 4.5V7a6 6 0 1 1-6 6H3a9 9 0 1 0 9-9z',
      }[action];
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
    }
    function tick(now) {
      frame = 0;
      if (last !== undefined) elapsed = Math.min(duration, elapsed + (now - last) / 1000);
      last = now;
      paint(elapsed);
      if (elapsed === duration) control();
      else frame = requestAnimationFrame(tick);
    }
    function update() {
      const active = !document.hidden && !reduced.matches;
      if (active && (near || visible) && !paint) {
        paint = compose(picture, illustrate, foot);
        paint(elapsed);
        control();
        if (!button.isConnected) stage.append(button);
      }
      if (active && visible && !paused && elapsed < duration) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = undefined;
      }
    }
    function rebuild() {
      paint = undefined;
      update();
    }
    button.onclick = () => {
      if (elapsed === duration) {
        // Time spent reading after the last frame must not consume the replay.
        elapsed = 0;
        last = undefined;
      } else paused = !paused;
      control();
      update();
    };
    new IntersectionObserver(
      (entries) => {
        near = entries.at(-1).isIntersecting;
        update();
      },
      { rootMargin: '300px 0px' },
    ).observe(stage);
    new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        update();
      },
      { rootMargin: `-${masthead}px 0px 0px`, threshold: [0, 0.001] },
    ).observe(stage);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', () => {
      picture.replaceChildren();
      button.remove();
      rebuild();
    });
    new ResizeObserver(rebuild).observe(stage);
    let night = root.classList.contains('night');
    new MutationObserver(() => {
      if (night === root.classList.contains('night')) return;
      night = !night;
      rebuild();
    }).observe(root, { attributeFilter: ['class'] });
  }
}
