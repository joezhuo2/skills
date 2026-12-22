function slideMark(list, mark, { hover = false } = {}) {
  let over = null, shown = false;
  const items = () => [...list.children].filter((item) => item !== mark);
  const place = (instant) => {
    const on = over || list.querySelector('[aria-current], [aria-selected=true]');
    if (!on) { mark.style.opacity = 0; shown = false; return; }
    const jump = instant || !shown;
    if (jump) mark.style.transition = 'none';
    mark.style.width = on.offsetWidth + 'px';
    mark.style.height = on.offsetHeight + 'px';
    mark.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    if (jump) { mark.offsetWidth; mark.style.transition = ''; }
    mark.style.opacity = 1;
    shown = true;
  };
  const sizes = new ResizeObserver(() => place(true));
  sizes.observe(list);
  items().forEach((item) => sizes.observe(item));
  new MutationObserver(() => place(false)).observe(list, { subtree: true, attributeFilter: ['aria-current', 'aria-selected'] });
  if (hover) {
    const go = (item) => { if (item !== over) { over = item; place(false); } };
    list.addEventListener('pointerover', (e) => { const item = items().find((i) => i.contains(e.target)); if (item && e.pointerType !== 'touch') go(item); });
    list.addEventListener('pointerleave', () => go(null));
  }
  place(true);
}

function pointerLight(selector = '.btn') {
  addEventListener('pointermove', (e) => {
    const el = e.pointerType !== 'touch' && e.target.closest?.(selector);
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function coastScroll({ speed = 7 } = {}) {
  const root = document.documentElement;
  let goal = 0, at = 0, job = 0, last = 0;
  const stop = () => { cancelAnimationFrame(job); job = 0; };
  const free = (e) => {
    if (document.querySelector('dialog:modal') || /hidden|clip/.test(getComputedStyle(root).overflowY + getComputedStyle(document.body).overflowY)) return false;
    for (let el = e.target; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (e.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop < el.scrollHeight - el.clientHeight - 1) return false;
    }
    return true;
  };
  const step = (now) => {
    if (Math.abs(scrollY - at) > 2) { stop(); return; }
    at += (goal - at) * (1 - Math.exp(-Math.min(.05, Math.max(0, now - last) / 1000) * speed)); last = now;
    if (Math.abs(goal - at) < .5) at = goal;
    scrollTo({ top: at, behavior: 'instant' });
    job = at === goal ? 0 : requestAnimationFrame(step);
  };
  addEventListener('wheel', (e) => {
    if (calm.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !free(e)) return;
    e.preventDefault();
    if (!job) { goal = at = scrollY; last = performance.now(); }
    const px = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    goal = Math.max(0, Math.min(root.scrollHeight - innerHeight, goal + px));
    if (!job) job = requestAnimationFrame(step);
  }, { passive: false });
  for (const type of ['pointerdown', 'touchstart', 'keydown', 'popstate']) addEventListener(type, stop, { passive: true });
}

function travelLinks() {
  let job = 0;
  const stop = () => cancelAnimationFrame(job);
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) addEventListener(type, stop, { passive: true });
  const spot = (to) => {
    const inside = to.dataset.land ? to.dataset.land * (to.offsetHeight - innerHeight) : -(parseFloat(getComputedStyle(to).scrollMarginTop) || 0);
    return Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, to.getBoundingClientRect().top + scrollY + inside));
  };
  addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const to = document.getElementById(decodeURIComponent(link.hash.slice(1))) || (link.hash === '#top' && document.body);
    if (!to) return;
    e.preventDefault(); stop();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    const from = scrollY, ms = calm.matches ? 0 : Math.min(1400, 450 + Math.abs(spot(to) - from) * .16), began = performance.now();
    const step = (now) => {
      const t = ms ? Math.min(1, Math.max(0, now - began) / ms) : 1, k = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scrollTo({ top: from + (spot(to) - from) * k, behavior: 'instant' });
      if (t < 1) { job = requestAnimationFrame(step); return; }
      if (to.tabIndex < 0 && !to.hasAttribute('tabindex')) to.tabIndex = -1;
      to.focus({ preventScroll: true });
    };
    job = requestAnimationFrame(step);
  });
}

function foldDetails(selector = 'details') {
  const boxes = [...document.querySelectorAll(selector)], groups = new Map(boxes.map((box) => [box, box.getAttribute('name')])), turn = new Map();
  boxes.forEach((box) => {
    let open = box.open, run = null;
    box.removeAttribute('name'); box.toggleAttribute('data-open', open);
    const go = (to) => {
      if (to === open) return;
      const from = box.offsetHeight;
      run?.cancel(); open = to; box.toggleAttribute('data-open', to);
      box.open = to; const end = box.offsetHeight; box.open = true;
      if (calm.matches) { box.open = to; return; }
      Object.assign(box.style, { overflow: 'clip', boxSizing: 'border-box' });
      const mine = run = box.animate({ height: [from + 'px', end + 'px'] }, { duration: Math.min(500, 280 + Math.abs(end - from) * .5), easing: 'cubic-bezier(.32,.72,0,1)' });
      mine.onfinish = () => { run = null; box.open = to; Object.assign(box.style, { overflow: '', boxSizing: '' }); };
    };
    turn.set(box, go);
    box.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault(); const to = !open;
      if (to && groups.get(box)) boxes.forEach((other) => other !== box && groups.get(other) === groups.get(box) && turn.get(other)(false));
      go(to);
    });
    box.addEventListener('toggle', () => { if (!run && box.open !== open) box.toggleAttribute('data-open', open = box.open); });
  });
}

function follow(apply, { start = 0, speed = 12 } = {}) {
  let now = start, to = start, last = 0, job = 0;
  const step = (t) => {
    const dt = Math.min(.05, Math.max(0, t - last) / 1000); last = t;
    now += (to - now) * (1 - Math.exp(-dt * self.speed));
    if (Math.abs(to - now) < .0005) now = to;
    job = now === to ? 0 : requestAnimationFrame(step);
    apply(now);
  };
  const self = {
    speed,
    to(value, instant = calm.matches) {
      to = value;
      if (instant) { cancelAnimationFrame(job); job = 0; apply(now = to); } else if (!job && now !== to) { last = performance.now(); job = requestAnimationFrame(step); }
    },
  };
  apply(now);
  return self;
}

function glideSlider(input, { handle, result }) {
  const min = +(input.min || 0), at = () => (input.value - min) / ((input.max || 100) - min);
  const knob = follow(handle, { start: at(), speed: 14 }), picture = follow(result, { start: at(), speed: 9 });
  input.addEventListener('pointerdown', () => { knob.speed = 14; });
  input.addEventListener('pointermove', (e) => { if (e.buttons) knob.speed = 45; });
  input.addEventListener('keydown', () => { knob.speed = 14; });
  input.addEventListener('input', () => { knob.to(at()); picture.to(at()); });
  return (value, instant) => { input.value = value; knob.speed = 14; knob.to(at(), instant); picture.to(at(), instant); };
}

function morph(btn, state) {
  const from = btn.offsetWidth, css = getComputedStyle(btn), old = [css.marginLeft, css.marginRight];
  btn.getAnimations().filter((a) => a.id === 'morph').forEach((a) => a.cancel());
  if (!btn.__slot) { btn.ariaLive = 'polite'; btn.__slot = { width: from, left: parseFloat(old[0]), right: parseFloat(old[1]) }; }
  btn.dataset.state = state;
  const slot = btn.__slot, to = btn.offsetWidth, half = state === 'rest' ? 0 : (slot.width - to) / 2;
  btn.style.marginLeft = half ? slot.left + half + 'px' : ''; btn.style.marginRight = half ? slot.right + half + 'px' : '';
  if (state === 'rest') btn.__slot = null;
  if (calm.matches || from === to) return;
  const end = getComputedStyle(btn);
  btn.animate({ width: [from + 'px', to + 'px'], marginLeft: [old[0], end.marginLeft], marginRight: [old[1], end.marginRight] }, { id: 'morph', duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
}

async function act(btn, work = () => {}, rest = 1800) {
  if (btn.__acting) return;
  btn.__acting = true;
  let ok = true;
  const job = Promise.resolve().then(work).catch(() => { ok = false; });
  if (await Promise.race([job.then(() => false), wait(140).then(() => true)])) { morph(btn, 'busy'); await Promise.all([job, wait(450)]); }
  morph(btn, ok ? 'done' : 'fail');
  await wait(rest);
  morph(btn, 'rest'); btn.__acting = false;
}
