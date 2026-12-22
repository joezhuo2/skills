async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(400);

  await page.evaluate(() => {
    window.__name = (el) => {
      const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28), kind = el.getAttribute('class')?.split(' ')[0];
      return el.tagName.toLowerCase() + (el.id ? '#' + el.id : kind ? '.' + kind : '') + (text ? ` "${text}"` : '');
    };
    window.__rec = (read) => {
      const from = performance.now(), list = [[0, read()]]; let on = true;
      const step = () => { if (!on) return; list.push([performance.now() - from, read()]); requestAnimationFrame(step); };
      requestAnimationFrame(step);
      window.__stop = () => { on = false; return list; };
    };
    window.__steps = (list) => {
      const moves = []; for (let i = 1; i < list.length; i++) if (Math.abs(list[i] - list[i - 1]) > .5) moves.push(Math.abs(list[i] - list[i - 1]));
      const total = Math.abs(list[list.length - 1] - list[0]);
      return { total: Math.round(total), frames: moves.length, biggest: total ? Math.max(0, ...moves) / total : 0 };
    };
    window.__pose = (el, p) => {
      const c = getComputedStyle(el, p || null);
      return [c.transform, c.translate, c.scale, c.rotate, c.clipPath, c.opacity, c.filter, c.left, c.top, c.objectPosition, c.backgroundPosition, c.strokeDashoffset, p ? '' : el.getAttribute('d') || el.getAttribute('transform') || ''].join('|');
    };
    window.__seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && el.checkVisibility({ visibilityProperty: true, opacityProperty: !el.matches('input') }) && !el.closest('[inert],[disabled],[aria-disabled=true]'); };
    addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) e.preventDefault(); });
  });

  const out = { 'page stops dead with the wheel': [], 'link jumps instead of travelling': [], 'travel cannot be interrupted': [], 'opens or closes in one step': [], 'what a slider controls snaps': [], 'button shows nothing while pressed': [], 'button shows nothing after the click': [], 'pop-up vanishes in one step': [], 'look at these yourself': [] };
  if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight * 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    await page.mouse.move(720, 450);
    await page.evaluate(() => window.__rec(() => scrollY));
    await page.mouse.wheel(0, 400); await page.waitForTimeout(1400);
    const { ran, went } = await page.evaluate(() => { const list = window.__stop(), moves = list.filter((e, i) => i && Math.abs(e[1] - list[i - 1][1]) > .3); return { went: moves.length, ran: moves.length ? moves[moves.length - 1][0] - moves[0][0] : 0 }; });
    if (went && ran < 350) out['page stops dead with the wheel'].push(`400 px in ${Math.round(ran)} ms: use coastScroll()`);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(200);
  }
  const checked = { links: 0, folds: 0, sliders: 0, buttons: 0, popups: 0 };
  const collect = (key, test, max) => page.evaluate(([key, sel, max]) => {
    const kinds = new Set(), list = [];
    for (const el of document.querySelectorAll(sel)) {
      const kind = key === 'links' ? el.getAttribute('href') : key === 'buttons' ? el.className + (el.innerText || '').trim() : el;
      if (kinds.has(kind) || !window.__seen(el)) continue;
      if (key === 'links') { const id = el.getAttribute('href').slice(1); const to = id && document.getElementById(id), box = el.getBoundingClientRect(); if (!to || box.right < 0 || (box.bottom < 0 && scrollY < 1)) continue; }
      if (key === 'buttons' && el.matches('summary,[role=tab],[aria-expanded],a[href^="#"]')) continue;
      if (key === 'buttons' && el.tagName === 'A') { const c = getComputedStyle(el); if (c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.backgroundImage === 'none') continue; }
      kinds.add(kind); list.push(el);
    }
    (window.__set ||= {})[key] = list.slice(0, max);
    return window.__set[key].length;
  }, [key, test, max]);
  const show = (key, i) => page.evaluate(async ([key, i]) => {
    const el = window.__set[key][i], fixed = (() => { for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') return true; })();
    if (!fixed) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    await new Promise((done) => setTimeout(done, 700));
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
    return hit && (el.contains(hit) || hit.contains(el)) ? { x, y, l: r.left, w: r.width, name: window.__name(el) } : null;
  }, [key, i]);

  for (let i = 0, n = await collect('links', 'nav a[href^="#"], header a[href^="#"], main a[href^="#"]', 4); i < n; i++) {
    const start = () => page.evaluate((i) => { const y = document.getElementById(window.__set.links[i].getAttribute('href').slice(1)).getBoundingClientRect().top + scrollY; scrollTo({ top: y > innerHeight ? 0 : document.documentElement.scrollHeight * .5, behavior: 'instant' }); }, i);
    await start();
    const at = await show('links', i);
    if (!at) { out['look at these yourself'].push(`link ${i + 1}: covered or off screen`); continue; }
    const away = await page.evaluate((i) => Math.abs(document.getElementById(window.__set.links[i].getAttribute('href').slice(1)).getBoundingClientRect().top), i);
    if (away < 300) continue;
    checked.links++;
    await page.evaluate(() => window.__rec(() => scrollY));
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(1900);
    const s = await page.evaluate(() => window.__steps(window.__stop().map((e) => e[1])));
    if (s.total > 200 && (s.frames < 8 || s.biggest > .4)) out['link jumps instead of travelling'].push(`${at.name}: ${s.total} px in ${s.frames} frames`);
    else if (s.total > 1500 && !out['travel cannot be interrupted'].length && !checked.stopped) {
      checked.stopped = true;
      await start();
      const again = await show('links', i);
      if (again) {
        await page.mouse.click(again.x, again.y); await page.waitForTimeout(250);
        await page.mouse.wheel(0, 2); await page.waitForTimeout(250);
        const a = await page.evaluate(() => scrollY); await page.waitForTimeout(300);
        const b = await page.evaluate(() => scrollY);
        if (Math.abs(a - b) > 40) out['travel cannot be interrupted'].push(at.name);
      }
    }
  }
  delete checked.stopped;

  for (let i = 0, n = await collect('folds', 'summary, button[aria-expanded]', 4); i < n; i++) {
    const at = await show('folds', i);
    if (!at) continue;
    checked.folds++;
    for (const way of ['opening', 'closing']) {
      await page.evaluate((i) => {
        const el = window.__set.folds[i], id = el.getAttribute('aria-controls'), box = el.closest('details') || (id && document.getElementById(id)) || el.parentElement;
        window.__rec(() => { const r = box.getBoundingClientRect(); return [r.height, window.__pose(box)]; });
      }, i);
      const spot = await page.evaluate((i) => { const r = window.__set.folds[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, i);
      await page.mouse.click(...spot);
      await page.waitForTimeout(700);
      const s = await page.evaluate(() => { const l = window.__stop(); return { ...window.__steps(l.map((e) => e[1][0])), poses: new Set(l.map((e) => e[1][1])).size }; });
      if (s.poses < 5 && (s.total > 4 ? s.frames < 4 || s.biggest > .6 : true)) out[s.total > 4 ? 'opens or closes in one step' : 'look at these yourself'].push(`${at.name} ${way}: ${s.total} px in ${s.frames} frames`);
    }
  }

  for (let i = 0, n = await collect('sliders', 'input[type=range], [role=slider]', 3); i < n; i++) {
    const at = await page.evaluate(async (i) => {
      const el = window.__set.sliders[i]; el.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise((done) => setTimeout(done, 1500));
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top + r.height / 2, w: r.width, name: window.__name(el) + ' ' + (el.getAttribute('aria-label') || '') };
    }, i);
    if (at.w < 60) { out['look at these yourself'].push(`${at.name}: a small or rotary control`); continue; }
    checked.sliders++;
    await page.mouse.click(at.x + at.w * .2, at.y); await page.waitForTimeout(1000);
    await page.evaluate((i) => {
      const el = window.__set.sliders[i], root = el.closest('section, main > *, article') || document.body;
      const parts = [...root.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return e !== el && r.width * r.height > 1200 && r.bottom > 0 && r.top < innerHeight && !e.closest('script,style') && ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()); }).slice(0, 300);
      window.__parts = parts; window.__rec(() => parts.map((e) => window.__pose(e)));
    }, i);
    await page.waitForTimeout(350);
    const mark = await page.evaluate(() => performance.now());
    await page.mouse.click(at.x + at.w * .8, at.y);
    await page.waitForTimeout(1000);
    const s = await page.evaluate(() => {
      const list = window.__stop(), quiet = list.filter((e) => e[0] < 330), snapped = []; let moved = 0;
      window.__parts.forEach((el, k) => {
        if (new Set(quiet.map((e) => e[1][k])).size > 1) return;
        let changes = 0; for (let j = 1; j < list.length; j++) if (list[j][1][k] !== list[j - 1][1][k]) changes++;
        if (changes) moved++;
        if (changes && changes < 5) snapped.push(window.__name(el));
      });
      return { moved, snapped };
    });
    if (!s.moved) out['look at these yourself'].push(`${at.name}: moves nothing in the DOM, probably a canvas`);
    else if (s.snapped.length) out['what a slider controls snaps'].push(`${at.name}: ${s.snapped.length} of ${s.moved} parts, ${s.snapped.slice(0, 4).join(', ')}`);
  }

  for (let i = 0, n = await collect('buttons', 'button, a[href], [role=button]', 7); i < n; i++) {
    const at = await show('buttons', i);
    if (!at) continue;
    checked.buttons++;
    await page.mouse.move(at.x, at.y); await page.waitForTimeout(650);
    await page.evaluate((i) => {
      const el = window.__set.buttons[i], c = (e, p) => { const s = getComputedStyle(e, p || null); return window.__pose(e, p) + s.boxShadow + s.backgroundColor + s.visibility; };
      window.__face = () => [el, ...el.querySelectorAll('*')].map((e) => c(e) + c(e, '::before') + c(e, '::after')).join('') + el.innerText + Math.round(el.getBoundingClientRect().width);
      window.__rest = window.__face(); window.__was = new Set(document.querySelectorAll('dialog[open],[popover]:popover-open,[aria-modal=true]'));
    }, i);
    await page.mouse.down(); await page.waitForTimeout(110);
    const pressed = await page.evaluate(() => window.__face() !== window.__rest);
    await page.evaluate(() => window.__rec(() => window.__face()));
    await page.mouse.up(); await page.waitForTimeout(800);
    const after = await page.evaluate(() => {
      const late = window.__stop().filter((e) => e[0] > 300).map((e) => e[1]);
      window.__pop = [...document.querySelectorAll('dialog[open],[popover]:popover-open,[aria-modal=true]')].find((d) => !window.__was.has(d));
      return { answers: late.some((f) => f !== window.__rest), pop: !!window.__pop };
    });
    if (!pressed) out['button shows nothing while pressed'].push(at.name);
    if (after.pop) {
      checked.popups++;
      await page.evaluate(() => { const d = window.__pop; window.__rec(() => d.isConnected && d.checkVisibility() ? window.__pose(d) : 'gone'); });
      await page.keyboard.press('Escape'); await page.waitForTimeout(600);
      const poses = await page.evaluate(() => new Set(window.__stop().map((e) => e[1])).size);
      if (poses < 5) out['pop-up vanishes in one step'].push(`opened by ${at.name}`);
    } else if (!after.answers) out['button shows nothing after the click'].push(at.name);
    await page.mouse.move(1, 1);
  }

  return { ...Object.fromEntries(Object.entries(out).filter(([, v]) => v.length)), checked };
}
