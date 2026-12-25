async (page) => {
  const STATES = [
    [],
  ];
  const SIZES = [[1440, 900], [2560, 1440], [1920, 1080], [1280, 640], [1024, 768], [768, 1024], [720, 450], [844, 390], [390, 844], [360, 640]];
  const STATE_SIZES = [[1440, 900], [1280, 640], [390, 844]];
  const CONTRAST_SIZES = ['1440x900', '1280x640', '390x844'];

  const install = () => {
    const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const seen = new Map();
    const rgba = (value) => {
      if (!seen.has(value)) {
        paint.canvas.width = paint.canvas.height = 1;
        paint.fillStyle = value; paint.fillRect(0, 0, 1, 1);
        const d = paint.getImageData(0, 0, 1, 1).data;
        seen.set(value, [d[0], d[1], d[2], d[3] / 255]);
      }
      return seen.get(value);
    };
    const style = (css) => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); return s; };
    const name = (el) => (el.innerText || el.textContent || el.getAttribute('aria-label') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 44);
    const cut = (r, b) => ({ l: Math.max(r.l, b.l), t: Math.max(r.t, b.t), r: Math.min(r.r, b.r), b: Math.min(r.b, b.b) });
    const box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    const big = (r, w = 3, h = 3) => r.r - r.l > w && r.b - r.t > h;
    const GROUP = 'h1,h2,h3,h4,h5,h6,p,li,a,button,label,td,th,dt,dd,figcaption,summary,[role=tab],[role=button],[data-glass]';
    const CONTROL = 'a,button,input,select,textarea,[role=button],[role=tab],[role=slider],[data-glass]';

    const state = (el) => {
      let opacity = 1, blend = false;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const c = getComputedStyle(n);
        opacity *= +c.opacity;
        if (c.mixBlendMode !== 'normal') blend = true;
      }
      return { opacity, blend };
    };
    const clip = (el) => {
      let area = { l: 0, t: 0, r: innerWidth, b: innerHeight }, side = null, tall = null, slides = false, fixed = false;
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        const c = getComputedStyle(n);
        if (n !== el && !fixed && n !== document.body && (c.overflowX !== 'visible' || c.overflowY !== 'visible')) {
          const b = box(n.getBoundingClientRect());
          if (/auto|scroll/.test(c.overflowX) && n.scrollWidth > n.clientWidth + 1) slides = true;
          if (c.overflowX !== 'visible') side = side ? { l: Math.max(side.l, b.l), r: Math.min(side.r, b.r) } : { l: b.l, r: b.r };
          if (/hidden|clip/.test(c.overflowY)) tall = tall ? { t: Math.max(tall.t, b.t), b: Math.min(tall.b, b.b) } : { t: b.t, b: b.b };
          area = cut(area, b);
        }
        if (c.position === 'fixed') fixed = true;
      }
      return { area, side, tall, slides, fixed };
    };

    const texts = () => {
      const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const node = walk.currentNode, el = node.parentElement;
        if (!node.data.trim() || !el || !shown(el) || el.closest('script,style,noscript,template,title,option,[inert],[data-overlap-ok]')) continue;
        if (!el.checkVisibility({ visibilityProperty: true })) continue;
        const { opacity, blend } = state(el);
        if (opacity < .25) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
        if (!rects.length) continue;
        const { area, side, tall, slides, fixed } = clip(el);
        const c = getComputedStyle(el), svg = el instanceof SVGElement;
        out.push({
          el, group: el.closest(GROUP) || el, opacity, blend, slides, fixed,
          size: parseFloat(c.fontSize), weight: +c.fontWeight, color: rgba(svg ? c.fill : c.color), ellipsis: c.textOverflow === 'ellipsis', side, tall,
          raw: rects.map(box),
          rects: rects.map((r) => cut({ l: r.left, r: r.right, t: r.top + r.height * .2, b: r.bottom - r.height * .2 }, area)).filter((r) => big(r)),
        });
      }
      return out;
    };

    const opaque = (el) => rgba(getComputedStyle(el).backgroundColor)[3] * state(el).opacity > .8;
    const layers = (r) => document.elementsFromPoint((r.l + r.r) / 2, (r.t + r.b) / 2);
    const relation = (a, b, r) => {
      const stack = layers(r), at = (el) => stack.findIndex((n) => n === el || el.contains(n));
      const i = at(a), j = at(b);
      if (i < 0 || j < 0) return 'none';
      const top = i < j ? a : b, low = i < j ? b : a;
      for (const n of stack.slice(Math.min(i, j), Math.max(i, j))) if (!n.contains(low) && opaque(n)) return 'covered';
      return top.contains(low) || low.contains(top) ? 'none' : 'clash';
    };

    const modal = () => document.querySelector('dialog:modal') || [...document.querySelectorAll('[aria-modal=true]')].find((d) => d.checkVisibility({ visibilityProperty: true }));
    const shown = (el) => { const m = modal(); return !m || m.contains(el); };
    window.__probe = (edge) => {
      const s = style('*{pointer-events:auto!important}'), hits = [], list = texts(), told = new Set();
      const add = (kind, a, b) => { if (!told.has(kind + a)) { told.add(kind + a); hits.push([kind, a, b || '']); } };
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (a.group === b.group || a.group.contains(b.group) || b.group.contains(a.group)) continue;
        find: for (const x of a.rects) for (const y of b.rects) {
          const r = cut(x, y);
          if (big(r) && relation(a.el, b.el, r) === 'clash') { add('text on text', name(a.group), name(b.group)); break find; }
        }
      }
      const controls = [...document.querySelectorAll(CONTROL)].filter((c) => c.checkVisibility({ visibilityProperty: true }) && !c.closest('[inert],[data-overlap-ok]') && state(c).opacity > .25 && shown(c));
      for (const t of list) {
        for (const c of controls) {
          if (c.contains(t.el) || t.el.contains(c) || t.group.contains(c)) continue;
          for (const x of t.rects) {
            const r = cut(x, box(c.getBoundingClientRect()));
            if (!big(r, 4, 4)) continue;
            const how = relation(t.el, c, r);
            if (how === 'clash') { if (!told.has('text on text' + name(t.group)) && !told.has('text on text' + name(c))) add('text on a control', name(t.group), name(c)); break; }
            const low = (r.t + r.b) / 2 > innerHeight / 2;
            if (how === 'covered' && !t.fixed && ((low && edge.includes('end')) || (!low && edge.includes('start')))) { add('text stuck under a control', name(t.group), name(c)); break; }
          }
        }
        if (t.slides || !t.rects.length) continue;
        for (const x of t.raw) {
          if (x.l < -2 || x.r > innerWidth + 2) { add('text runs off the screen', name(t.group)); break; }
          if (t.side && !t.ellipsis && (x.l < t.side.l - 3 || x.r > t.side.r + 3)) { add('text cut off by its box', name(t.group)); break; }
          if (t.tall && ((x.t < t.tall.t - 6 && x.b > t.tall.t + 3) || (x.b > t.tall.b + 6 && x.t < t.tall.b - 3))) { add('text cut off by its box', name(t.group), 'top or bottom'); break; }
        }
      }
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) add('page scrolls sideways', document.documentElement.scrollWidth + ' px wide');
      s.remove();
      return hits;
    };

    let hidden = null;
    window.__hide = (on) => {
      if (on) hidden = style('*,*::before,*::after{transition:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important}svg text,svg tspan{fill:transparent!important}');
      else { hidden?.remove(); hidden = null; }
    };
    window.__texts = () => {
      const s = style('*{pointer-events:auto!important}');
      window.__list = texts();
      for (const t of window.__list) t.rects = t.rects.filter((r) => {
        for (const n of layers(r)) {
          if (n === t.el || t.el.contains(n) || n.contains(t.el)) return true;
          if (n.closest(CONTROL) || opaque(n)) return false;
        }
        return true;
      });
      s.remove();
    };
    window.__contrast = async (data) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const k = img.width / innerWidth, lin = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
      const lum = (r, gr, b) => .2126 * lin(r) + .7152 * lin(gr) + .0722 * lin(b), out = [];
      for (const t of window.__list) {
        if (t.blend || t.color[3] === 0 || t.el.closest('[disabled],[aria-disabled=true]')) continue;
        const need = t.size >= 24 || (t.size >= 18.6 && t.weight >= 700) ? 3 : 4.5, alpha = t.color[3] * t.opacity, all = [];
        for (const r of t.rects) {
          const w = Math.round((r.r - r.l) * k), h = Math.round((r.b - r.t) * k);
          if (w < 2 || h < 2) continue;
          const d = g.getImageData(Math.round(r.l * k), Math.round(r.t * k), w, h).data, step = 4 * Math.max(1, Math.floor(d.length / 4 / 1500));
          for (let i = 0; i < d.length; i += step) {
            const bg = lum(d[i], d[i + 1], d[i + 2]);
            const fg = lum(...[0, 1, 2].map((n) => t.color[n] * alpha + d[i + n] * (1 - alpha)));
            all.push((Math.max(bg, fg) + .05) / (Math.min(bg, fg) + .05));
          }
        }
        if (!all.length) continue;
        all.sort((x, y) => x - y);
        const worst = all[Math.floor(all.length * .15)];
        if (worst < need * .95) out.push(['weak contrast', name(t.group), `${worst.toFixed(1)}, needs ${need}`]);
      }
      return out;
    };
    window.__scrollers = () => {
      window.__inner = [...document.querySelectorAll('body *')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 20 && e.checkVisibility({ visibilityProperty: true }));
      return window.__inner.map((e) => [e.scrollHeight - e.clientHeight, e.clientHeight]);
    };
  };

  const found = new Map(), log = [];
  const keep = (hits, where) => {
    for (const [kind, a, b] of hits) {
      const key = kind === 'weak contrast' ? [kind, a].join('|') : [kind, a, b].join('|');
      if (!found.has(key)) found.set(key, { problem: kind, a, b, at: [] });
      const at = found.get(key).at;
      if (!at.includes(where)) at.push(where);
    }
  };
  const look = async (where, edge, contrast) => {
    let hits = await page.evaluate((e) => window.__probe(e), edge);
    if (hits.length) {
      await page.waitForTimeout(700);
      const again = new Set((await page.evaluate((e) => window.__probe(e), edge)).map(String));
      hits = hits.filter((h) => again.has(String(h)));
    }
    keep(hits, where);
    if (!contrast) return;
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.__texts(); window.__hide(true); });
    const shot = (await page.screenshot({ type: 'png', scale: 'css' })).toString('base64');
    await page.evaluate(() => window.__hide(false));
    keep(await page.evaluate((d) => window.__contrast(d), shot), where);
  };
  const sweep = async (label, contrast) => {
    const [max, view] = await page.evaluate(() => [document.documentElement.scrollHeight - innerHeight, innerHeight]);
    const count = max < 4 ? 0 : Math.min(48, Math.max(6, Math.ceil(max / (view / 4))));
    const every = Math.max(1, Math.floor(count / 10));
    for (let i = 0; i <= count; i++) {
      const y = count ? Math.round(max * i / count) : 0;
      await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
      await page.waitForTimeout(140);
      await look(`${label} y=${y}`, (i === 0 ? 'start' : '') + (i === count ? 'end' : ''), contrast && i % every === 0);
    }
    const inner = await page.evaluate(() => window.__scrollers());
    for (let n = 0; n < inner.length; n++) for (let y = 0; y < inner[n][0] + inner[n][1] / 3; y += inner[n][1] / 3) {
      await page.evaluate(([i, v]) => window.__inner[i].scrollTo({ top: v, behavior: 'instant' }), [n, y]);
      await page.waitForTimeout(100);
      await look(`${label} inner scroll ${Math.round(Math.min(y, inner[n][0]))}`, (y === 0 ? 'start' : '') + (y >= inner[n][0] ? 'end' : ''), false);
    }
    log.push(`${label}: ${count + 1} positions`);
  };
  const open = async ([w, h], path) => {
    await page.setViewportSize({ width: w, height: h });
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2800);
    await page.evaluate(install);
    for (const step of path) { await page.locator(step).first().click({ timeout: 4000 }); await page.waitForTimeout(900); }
  };

  for (const path of STATES) {
    const label = path.length ? path.join(' > ') : 'start';
    try {
      if (!path.length) {
        await open(SIZES[0], path);
        for (const [w, h] of SIZES) {
          await page.setViewportSize({ width: w, height: h });
          await page.waitForTimeout(700);
          await sweep(`${label} ${w}x${h}`, CONTRAST_SIZES.includes(`${w}x${h}`));
        }
        await open([390, 844], path);
        await sweep(`${label} 390x844 fresh`, false);
      } else for (const size of STATE_SIZES) {
        await open(size, path);
        await sweep(`${label} ${size.join('x')}`, true);
      }
    } catch (e) { log.push(`${label}: STOPPED, ${e.message.split('\n')[0]}`); }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const rows = [...found.values()].map(({ problem, a, b, at }) => ({ problem, a, b, times: at.length, at: at.filter((_, i) => i % Math.ceil(at.length / 3) === 0) }));
  const order = ['page scrolls sideways', 'text on text', 'text on a control', 'text stuck under a control', 'text runs off the screen', 'text cut off by its box', 'weak contrast'];
  rows.sort((x, y) => order.indexOf(x.problem) - order.indexOf(y.problem) || y.times - x.times);
  return { problems: rows.length, rows: rows.slice(0, 60), checked: log };
}
