async (page) => {
  const url = page.url(), browser = page.context().browser();
  const ctx = browser ? await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }) : null;
  const p = ctx ? await ctx.newPage() : page;
  await p.addInitScript(() => {
    window.__long = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true });
    const get = HTMLCanvasElement.prototype.getContext;
    window.__draws = 0;
    HTMLCanvasElement.prototype.getContext = function (type, opts) {
      const gl = get.call(this, type, opts);
      if (gl && /webgl/.test(type) && !gl.__seen) {
        gl.__seen = true; window.__gl = gl;
        for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
          const f = gl[k].bind(gl); gl[k] = (...a) => { window.__draws++; return f(...a); };
        }
      }
      return gl;
    };
  });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  const result = await p.evaluate(async () => {
    const max = document.documentElement.scrollHeight - innerHeight, gl = window.__gl;
    const run = (ms, move) => new Promise((done) => {
      const gaps = [], from = performance.now(), draws = window.__draws; let last = from;
      const step = () => {
        const now = performance.now(); gaps.push(now - last); last = now; move((now - from) / ms);
        if (now - from < ms) return requestAnimationFrame(step);
        const n = gaps.length; gaps.sort((a, b) => a - b);
        done({ typical: +gaps[n >> 1].toFixed(1), slowest5percent: +gaps[Math.floor(n * .95)].toFixed(1), worst: Math.round(gaps[n - 1]), drawCalls: Math.round((window.__draws - draws) / n) });
      };
      requestAnimationFrame(step);
    });
    const pointer = (t) => dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: innerWidth * (.5 + .4 * Math.sin(t * 12)), clientY: innerHeight * (.5 + .3 * Math.cos(t * 9)) }));
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const load = window.__long.reduce((a, [, d]) => a + d, 0), before = window.__long.length;
    const rest = await run(2500, () => {}), pointing = await run(2500, pointer);
    const scrolling = max > 20 ? await run(Math.min(12000, 3000 + max), (t) => scrollTo(0, max * Math.min(1, t))) : null;
    return {
      gpu: gl ? gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : 'no WebGL', canvas: gl ? [gl.drawingBufferWidth, gl.drawingBufferHeight] : null,
      blockedWhileLoadingMs: Math.round(load), rest, pointing, scrolling, freezesWhileScrolling: window.__long.slice(before).map(([, d]) => Math.round(d)),
    };
  });
  if (ctx) await ctx.close();
  const parts = [result.rest, result.pointing, result.scrolling].filter(Boolean);
  result.budget = 'typical under 17 ms, slowest5percent under 25 ms, no freeze over 80 ms while scrolling';
  result.pass = parts.every((r) => r.typical < 17.4 && r.slowest5percent < 25) && result.freezesWhileScrolling.every((d) => d <= 80);
  if (/swiftshader|llvmpipe|software/i.test(result.gpu)) result.note = 'Software rendering: compare runs with each other, not with the budget.';
  return result;
}
