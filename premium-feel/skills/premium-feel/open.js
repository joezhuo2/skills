async (page) => {
  const url = page.url(), browser = page.context().browser(), LONGEST = 2400, HEADLINE = 2000;
  const ctx = browser ? await browser.newContext({ viewport: { width: 1440, height: 900 } }) : page.context();

  const watch = () => {
    window.__head = 0;
    const shown = (h) => {
      const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [];
      while (walk.nextNode()) if (walk.currentNode.data.trim()) nodes.push(walk.currentNode);
      const boxes = nodes.map((n) => { const r = document.createRange(); r.selectNodeContents(n); return [n.parentElement, r.getBoundingClientRect()]; }).filter(([, r]) => r.width > 4 && r.height > 8);
      if (!boxes.length) return false;
      return [boxes[0], boxes[boxes.length >> 1], boxes[boxes.length - 1]].every(([el, r]) => {
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
        let seen = 1;
        for (let e = el; e; e = e.parentElement) {
          const c = getComputedStyle(e), b = e.getBoundingClientRect(), blur = c.filter.match(/blur\(([\d.]+)px/);
          seen *= +c.opacity;
          if (c.visibility === 'hidden' || (blur && +blur[1] > 2)) return false;
          if (c.overflowY !== 'visible' && e !== document.body && e !== document.documentElement && (y < b.top || y > b.bottom || x < b.left || x > b.right)) return false;
        }
        const top = document.elementFromPoint(x, y);
        return seen > .85 && (!top || h.contains(top) || top.contains(h) || getComputedStyle(top).pointerEvents === 'none' || !/rgb\(/.test(getComputedStyle(top).backgroundColor));
      });
    };
    const step = () => {
      const h = document.querySelector('[data-headline],h1');
      if (h && shown(h)) { window.__head = performance.timeOrigin + performance.now(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const load = async (p, { press, wait = 4500, again } = {}) => {
    const cdp = await p.context().newCDPSession(p), frames = [];
    if (!again) await p.setContent('<body style="margin:0;background:#f0f">');
    cdp.on('Page.screencastFrame', (e) => { frames.push([e.metadata.timestamp * 1000, e.data]); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 720 });
    await (again ? p.reload({ waitUntil: 'commit' }) : p.goto(url, { waitUntil: 'commit' }));
    if (press) { await p.waitForTimeout(press); await p.keyboard.press('Shift'); }
    await p.waitForTimeout(wait);
    await cdp.send('Page.stopScreencast');
    const at = await p.evaluate(() => ({ start: performance.timeOrigin + (performance.getEntriesByType('navigation')[0]?.responseStart || 0), head: window.__head, h1: !!document.querySelector('[data-headline],h1') }));
    await cdp.detach();
    return { frames, at };
  };

  const desk = await ctx.newPage();
  await desk.setViewportSize({ width: 1480, height: 960 });
  const read = ({ frames, at }) => desk.evaluate(async ([list, start]) => {
    const canvas = new OffscreenCanvas(48, 30), g = canvas.getContext('2d', { willReadFrequently: true }), all = [];
    for (const [time, data] of list) {
      g.drawImage(await createImageBitmap(new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))])), 0, 0, 48, 30);
      const d = g.getImageData(0, 0, 48, 30).data, px = [];
      let pink = 0, white = 0, sum = 0;
      for (let i = 0; i < d.length; i += 4) {
        const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
        px.push(l); sum += l;
        if (d[i] > 225 && d[i + 1] < 40 && d[i + 2] > 225) pink++;
        if (l > .985) white++;
      }
      const mean = sum / px.length;
      all.push({ time: Math.round(time - start), px, mean, pink: pink > px.length * .9, white: white > px.length * .99, flat: Math.sqrt(px.reduce((a, v) => a + (v - mean) ** 2, 0) / px.length) < .008 });
    }
    const own = all.filter((f) => !f.pink && f.time >= -30);
    if (!own.length) return null;
    const diff = (a, b) => a.px.reduce((s, v, i) => s + Math.abs(v - b.px[i]), 0) / a.px.length;
    const end = own[own.length - 1], far = Math.max(...own.map((f) => diff(f, end)));
    const until = (i) => own[i + 1]?.time ?? own[i].time;
    const settled = far < .01 ? own[0].time : own.reduce((t, f, i) => diff(f, end) > Math.max(.012, far * .06) ? until(i) : t, own[0].time);
    let flash = 0, empty = 0, run = 0, cut = null;
    own.forEach((f, i) => {
      const lasts = until(i) - f.time;
      if (f.white && end.mean < .6) flash += lasts;
      run = f.flat ? run + lasts : 0; empty = Math.max(empty, run);
      if (i) {
        const jump = diff(own[i - 1], f), before = own.findLast((o) => o.time <= f.time - 120) || own[0], after = own.findLast((o) => o.time <= f.time + 120);
        if (jump > .1 && diff(before, own[i - 1]) + diff(f, after) < jump * .2 && !own[i - 1].flat && (!cut || jump > cut.jump)) cut = { at: f.time, jump };
      }
    });
    return { settled, flash, empty, cut, frames: own.length };
  }, [frames, at.start]);

  const problems = [], first = await ctx.newPage();
  await first.setViewportSize({ width: 1440, height: 900 });
  await first.addInitScript(watch);
  const run = await load(first), a = await read(run);
  if (!a) { await first.close(); await desk.close(); return 'no frames were recorded, take the screenshots by hand'; }
  const headline = run.at.head ? Math.round(run.at.head - run.at.start) : null;
  if (a.flash > 30) problems.push(`white for ${a.flash} ms before a darker page: set the ground on <html>`);
  if (a.empty > 450) problems.push(`nothing but one flat color for ${a.empty} ms`);
  if (a.settled > LONGEST) problems.push(`comes to rest after ${a.settled} ms (aim for about 2000, up to 3000 for a portfolio or campaign). Something that keeps moving, like video, also counts here: look at the sheet`);
  if (a.cut) problems.push(`hard cut at ${a.cut.at} ms: the picture changes in one step`);
  if (!run.at.h1) problems.push('no h1 found: mark the headline with data-headline');
  else if (!headline || headline > HEADLINE) problems.push(headline ? `headline can be read only after ${headline} ms` : 'headline never became readable in 4.5 s');

  const repeat = await read(await load(first, { again: true, wait: 3000 }));
  if (a.settled > 1000 && repeat && repeat.settled > Math.max(900, a.settled * .6)) problems.push(`plays again in full on the second visit (${repeat.settled} ms)`);
  await first.close();

  let skipped = null, still = null;
  if (a.settled > 1000) {
    const fresh = browser ? await browser.newContext({ viewport: { width: 1440, height: 900 } }) : ctx;
    const p = await fresh.newPage(); await p.addInitScript(watch);
    skipped = await read(await load(p, { press: 500, wait: 3000 }));
    if (skipped && skipped.settled > Math.min(1300, a.settled * .8)) problems.push(`a key press at 500 ms does not end it (rest at ${skipped.settled} ms)`);
    await p.close();
    const calm = await fresh.newPage(); await calm.emulateMedia({ reducedMotion: 'reduce' }); await calm.addInitScript(watch);
    still = await read(await load(calm, { wait: 2500 }));
    if (still && still.settled > 700) problems.push(`with reduced motion it still moves until ${still.settled} ms`);
    await calm.close();
    if (browser) await fresh.close();
  }

  const times = [100, 300, 600, 900, 1200, 1500, 1800, 2400, 3000].map((t) => [t, run.frames.filter((f) => f[0] - run.at.start <= t).pop() || run.frames[0]]);
  await desk.setContent('<body style="margin:0;background:#777;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font:14px monospace">' + times.map(([t, f]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/jpeg;base64,${f[1]}"><b style="position:absolute;left:4px;top:4px;background:#fff;padding:2px 6px">${t} ms</b></div>`).join(''));
  let sheet = 'opening-sheet.png';
  await desk.waitForTimeout(300);
  try { await desk.screenshot({ path: sheet, fullPage: true }); } catch (e) { sheet = 'not saved: ' + e.message.split('\n')[0]; }
  await desk.close();
  if (browser) await ctx.close();
  return { problems, atRest: a.settled, headlineReadable: headline, secondVisitAtRest: repeat?.settled, afterKeyPressAtRest: skipped?.settled, reducedMotionAtRest: still?.settled, sheet, magenta: 'the page had not painted anything yet' };
}
