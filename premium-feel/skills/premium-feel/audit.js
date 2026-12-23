async (page) => {
  const SIZES = [[1440, 900], [390, 844]];

  const helpers = () => {
    const alpha = (v) => { const m = v.match(/[\d.]+/g); return !m ? 0 : /^rgba|\//.test(v) ? +m[m.length - 1] : 1; };
    window.__filled = (el) => { const c = getComputedStyle(el); return alpha(c.backgroundColor) > .02 || ['Top', 'Right', 'Bottom', 'Left'].every((s) => parseFloat(c[`border${s}Width`]) > 0 && alpha(c[`border${s}Color`]) > .05); };
    window.__ink = (el) => {
      let box = null; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = 0; walk.nextNode() && n < 60;) {
        const node = walk.currentNode, p = node.parentElement;
        if (!node.data.trim() || p.closest('script,style,noscript,svg') || !p.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
        n++; const range = document.createRange(); range.selectNodeContents(node);
        for (const q of range.getClientRects()) if (q.width > 2) box = box ? { l: Math.min(box.l, q.left), t: Math.min(box.t, q.top), r: Math.max(box.r, q.right), b: Math.max(box.b, q.bottom) } : { l: q.left, t: q.top, r: q.right, b: q.bottom };
      }
      return box;
    };
    window.__room = (el, frame) => {
      const r = frame || el.getBoundingClientRect(), q = window.__ink(el), size = parseFloat(getComputedStyle(el).fontSize);
      if (!q || r.width > innerWidth * .95 || r.height > innerHeight * .8 || getComputedStyle(el).display === 'inline') return '';
      if (q.r > r.right + 30 || q.b > r.bottom + 30 || q.l < r.left - 30) return '';
      const small = r.height < 30, side = small ? 4 : 8, l = q.l - r.left, ri = r.right - q.r;
      return l < side || ri < Math.min(side, size * .4) ? `${l.toFixed(1)} px left, ${ri.toFixed(1)} px right` : '';
    };
  };

  const hovers = async () => {
    const list = await page.evaluate(() => {
      const kinds = new Map(); window.__hov = [];
      for (const el of document.querySelectorAll('a,button,summary,[role=button],[role=tab],[role=option],tr,li,[data-hover]')) {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8 || !el.checkVisibility({ visibilityProperty: true }) || el.closest('[inert],[disabled],[aria-disabled=true]')) continue;
        const kind = el.tagName + '.' + el.className + '<' + el.parentElement.className, n = kinds.get(kind) || 0;
        if (n < 2) { kinds.set(kind, n + 1); window.__hov.push(el); }
      }
      return window.__hov.length;
    });
    const out = { 'text touches the edge of its hover fill': [], 'hover moves the layout': [], 'no visible hover': [] };
    for (let i = 0; i < Math.min(list, 60); i++) {
      await page.mouse.move(1, 1);
      const at = await page.evaluate((n) => {
        const el = window.__hov[n]; el.scrollIntoView({ block: 'center', behavior: 'instant' });
        return new Promise((done) => setTimeout(() => {
          const r = el.getBoundingClientRect();
          const near = [el, el.parentElement, el.parentElement?.parentElement].filter((e) => e && e !== document.body && e !== document.documentElement);
          window.__near = [...new Set([...near, ...el.querySelectorAll('*'), ...[...el.parentElement.children].filter((e) => getComputedStyle(e).position === 'absolute')])].slice(0, 40);
          window.__look = (e, p) => { const c = getComputedStyle(e, p); return [c.backgroundColor, c.backgroundImage, c.boxShadow, c.color, c.opacity, c.transform, c.filter, c.borderColor, c.textDecorationLine, c.textDecorationColor, c.fill, c.stroke, c.width].join('|'); };
          window.__before = window.__near.map((e) => ['', '::before', '::after'].map((p) => window.__look(e, p || null)));
          window.__size = [r.width, r.height, el.parentElement.getBoundingClientRect().height];
          done([r.left + Math.min(r.width / 2, 200), r.top + r.height / 2]);
        }, 260));
      }, i);
      await page.mouse.move(at[0] - 3, at[1]); await page.mouse.move(at[0], at[1]);
      await page.waitForTimeout(420);
      const found = await page.evaluate((n) => {
        const el = window.__hov[n], r = el.getBoundingClientRect(), tell = `${el.tagName.toLowerCase()}${el.classList[0] ? '.' + el.classList[0] : ''} "${(el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`;
        if (!el.matches(':hover')) return [];
        const res = []; let changed = false;
        window.__near.forEach((e, k) => ['', '::before', '::after'].forEach((p, m) => {
          if (window.__look(e, p || null) === window.__before[k][m]) return;
          changed = true;
          let frame = null;
          if (!p && (e === el || e.contains(el)) && window.__filled(e)) frame = e.getBoundingClientRect();
          if (!p && e.parentElement === el.parentElement && e !== el && !e.innerText?.trim() && window.__filled(e)) frame = e.getBoundingClientRect();
          if (p) { const c = getComputedStyle(e, p), h = e.getBoundingClientRect(); if ((e === el || e.contains(el)) && c.position === 'absolute' && +c.opacity > .05 && parseFloat(c.height) > 12 && c.backgroundColor !== 'rgba(0, 0, 0, 0)') { const x = h.left + (parseFloat(c.left) || 0), y = h.top + (parseFloat(c.top) || 0); frame = new DOMRect(x, y, parseFloat(c.width), parseFloat(c.height)); } }
          if (frame) { const room = window.__room(e.contains(el) ? e : el, frame); if (room) res.push(['text touches the edge of its hover fill', `${tell}: ${room}`]); }
        }));
        const h = el.parentElement.getBoundingClientRect().height;
        if (Math.abs(h - window.__size[2]) > 1) res.push(['hover moves the layout', `${tell}: parent ${Math.round(window.__size[2])} to ${Math.round(h)} px high`]);
        if (!changed && el.matches('a,button,summary,[role=button],[role=tab]')) res.push(['no visible hover', tell]);
        return res;
      }, i);
      for (const [k, v] of found) if (!out[k].includes(v)) out[k].push(v);
    }
    await page.mouse.move(1, 1);
    return out;
  };

  const measure = () => {
    const SCALE = new Set([0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 112, 128, 160, 192, 240]);
    const CONTROL = 'a,button,input,select,textarea,summary,[role=button],[role=tab],[role=slider]';
    const px = (v) => Math.round(parseFloat(v) * 10) / 10 || 0;
    const name = (el) => {
      const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
      return el.tagName.toLowerCase() + (el.classList[0] ? '.' + el.classList[0] : '') + (text ? ` "${text}"` : '');
    };
    const tally = () => {
      const seen = new Map();
      return {
        add: (key, el) => { const s = seen.get(key) || { n: 0, eg: name(el) }; s.n++; seen.set(key, s); },
        list: (max = 24) => [...seen].sort((a, b) => b[1].n - a[1].n).slice(0, max).map(([k, s]) => `${k} x${s.n}  ${s.eg}`),
      };
    };
    const type = tally(), offScale = tally(), radius = tally(), height = tally(), color = tally(), left = tally(), issues = [];
    const flag = (kind, el, detail) => issues.push({ kind, el: name(el), detail });
    const visible = [...document.body.querySelectorAll('*')].filter((el) => {
      if (el instanceof SVGElement || el.closest('script,style,noscript,[inert]')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && el.checkVisibility({ visibilityProperty: true });
    });

    for (const el of visible) {
      const c = getComputedStyle(el), r = el.getBoundingClientRect();
      const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
      const boxed = c.backgroundColor !== 'rgba(0, 0, 0, 0)' || px(c.borderTopWidth) > 0;

      for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
        const v = px(c[p]);
        if (v > 0 && !SCALE.has(v)) offScale.add(`${p} ${v}`, el);
      }
      if (boxed) {
        const [t, ri, b, l] = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(px);
        if (l && ri && Math.abs(l - ri) >= 1 && Math.abs(l - ri) <= 6) flag('uneven side padding', el, `${l} / ${ri}`);
        if (t && b && Math.abs(t - b) >= 1 && Math.abs(t - b) <= 4) flag('uneven top and bottom padding', el, `${t} / ${b}`);
      }
      if (px(c.borderTopLeftRadius)) {
        radius.add(c.borderTopLeftRadius, el);
        const p = el.parentElement, pc = p && getComputedStyle(p), outer = pc ? px(pc.borderTopLeftRadius) : 0;
        const pr = p?.getBoundingClientRect(), inset = pr ? r.left - pr.left : 99;
        if (outer && outer < 100 && inset > 0 && inset < outer && Math.abs(r.top - pr.top - inset) < 2 && Math.abs(outer - inset - px(c.borderTopLeftRadius)) > 2) flag('inner corner does not follow outer', el, `${c.borderTopLeftRadius} inside ${outer}px with ${Math.round(inset)}px between`);
      }

      if (el.matches(CONTROL)) {
        const inline = c.display === 'inline';
        if (!inline) height.add(`${Math.round(r.height)}px`, el);
        if (!inline && (r.height < 24 || r.width < 24)) flag('hit area under 24 px', el, `${Math.round(r.width)}x${Math.round(r.height)}`);
        else if (!inline && innerWidth < 600 && r.height < 44) flag('hit area under 44 px on a phone', el, `${Math.round(r.width)}x${Math.round(r.height)}`);
        if (!(el.innerText || '').trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.title && !el.labels?.length && !el.querySelector('img[alt]:not([alt=""]),svg title')) flag('control without a name', el, el.outerHTML.slice(0, 70));
      }
      if (el.matches('textarea,input:not([type=range],[type=checkbox],[type=radio],[type=color],[type=file],[type=button],[type=submit],[type=reset],[type=image])') || el.contentEditable === 'true') {
        let frame = el; for (let i = 0; i < 3 && frame && !window.__filled(frame); i++) frame = frame.parentElement;
        const box = { l: r.left + px(c.borderLeftWidth) + px(c.paddingLeft), r: r.right - px(c.borderRightWidth) - px(c.paddingRight), t: r.top + px(c.borderTopWidth) + px(c.paddingTop), b: r.bottom - px(c.borderBottomWidth) - px(c.paddingBottom) };
        const line = c.lineHeight === 'normal' ? px(c.fontSize) * 1.2 : px(c.lineHeight), single = el.tagName === 'INPUT';
        if (frame && window.__filled(frame) && frame !== document.body) {
          const f = frame.getBoundingClientRect(), side = f.height < 30 ? 4 : 8, gaps = [box.l - f.left, f.right - box.r];
          if (Math.min(...gaps) < side) flag('typed text touches the edge of its field', el, `${gaps[0].toFixed(1)} px left, ${gaps[1].toFixed(1)} px right`);
          if (!single && Math.min(box.t - f.top, f.bottom - box.b) < 4) flag('typed text touches the edge of its field', el, `${(box.t - f.top).toFixed(1)} px above, ${(f.bottom - box.b).toFixed(1)} px below`);
        }
        if (single && box.b - box.t < line - 1) flag('typed text is cut off at the top or bottom', el, `${Math.round(box.b - box.t)} px of room for a ${Math.round(line)} px line`);
        const over = [...(frame && frame !== el ? frame : el.parentElement).querySelectorAll('svg,img,button,kbd,span,i')].find((e) => {
          if (e.contains(el) || el.contains(e) || e.closest('label') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
          const q = e.getBoundingClientRect(); return q.width > 2 && Math.min(q.right, box.r) - Math.max(q.left, box.l) > 2 && Math.min(q.bottom, box.b) - Math.max(q.top, box.t) > 2;
        });
        if (over) flag('something lies over the typed text', el, name(over));
      }
      if (textNodes.length === 1 && !el.children.length && c.display !== 'inline' && c.textAlign !== 'left' && (el.matches(CONTROL) && boxed)) {
        const range = document.createRange(); range.selectNodeContents(textNodes[0]);
        const q = range.getBoundingClientRect(), dx = (q.left + q.right - r.left - r.right) / 2, dy = (q.top + q.bottom - r.top - r.bottom) / 2;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1.5) flag('label not centered', el, `${dx.toFixed(1)} px sideways, ${dy.toFixed(1)} px down`);
      }
      if (c.position === 'absolute' && !el.innerText?.trim() && c.backgroundColor !== 'rgba(0, 0, 0, 0)' && r.height < 80 && el.parentElement) {
        for (const item of el.parentElement.children) {
          if (item === el || !item.innerText?.trim() || item.contains(el)) continue;
          const range = document.createRange(); range.selectNodeContents(item);
          const q = range.getBoundingClientRect(), over = Math.min(q.right, r.right) - Math.max(q.left, r.left);
          if (over < q.width * .5 || q.top > r.bottom || q.bottom < r.top) continue;
          const [a, b] = [q.left - r.left, r.right - q.right];
          if (a < 2 || b < 2 || Math.abs(a - b) > 2) flag('highlight does not fit its text', item, `${a.toFixed(1)} px left, ${b.toFixed(1)} px right`);
        }
      }
      if (el.tagName === 'IMG') {
        if (!el.hasAttribute('alt')) flag('image without alt', el, el.src.split('/').pop());
        if (el.naturalWidth && c.objectFit === 'fill' && Math.abs(r.width / r.height / (el.naturalWidth / el.naturalHeight) - 1) > .02) flag('stretched image', el, `${Math.round(r.width)}x${Math.round(r.height)} from ${el.naturalWidth}x${el.naturalHeight}`);
      }

      if (textNodes.length && px(c.fontSize) > 0) {
        const size = px(c.fontSize), lh = c.lineHeight === 'normal' ? 'normal' : (parseFloat(c.lineHeight) / size).toFixed(2);
        type.add(`${c.fontFamily.split(',')[0].replace(/["']/g, '')} ${size}/${lh} w${c.fontWeight} ls${c.letterSpacing === 'normal' ? 0 : (parseFloat(c.letterSpacing) / size).toFixed(3)}`, el);
        color.add(c.color, el);
        if (size < 12) flag('text under 12 px', el, `${size}px`);
        if (size >= 32 && +c.fontWeight < 400) flag('thin display weight', el, `w${c.fontWeight} at ${size}px`);
        if (c.textAlign !== 'center' && c.textAlign !== 'right') left.add(Math.round(r.left), el);
        const range = document.createRange(); range.selectNodeContents(el);
        const tops = [];
        for (const q of range.getClientRects()) if (q.width > 1 && !tops.some((t) => Math.abs(t.top - q.top) < q.height / 2)) tops.push(q);
        const words = el.innerText.trim().split(/\s+/);
        if (tops.length > 1) {
          const perLine = el.innerText.length / tops.length;
          if (size < 24 && perLine > 80) flag('line too long', el, `about ${Math.round(perLine)} characters`);
          const last = tops[tops.length - 1];
          if (words.length > 4 && last.width < words[words.length - 1].length * size * .75 && last.width < r.width * .25) flag('single word on the last line', el, words[words.length - 1]);
          if (size >= 32 && lh !== 'normal' && +lh > 1.25) flag('loose headline', el, `line height ${lh}`);
          if (size < 20 && lh !== 'normal' && +lh < 1.3) flag('tight text', el, `line height ${lh}`);
        }
      }

      if (/^H[1-4]$/.test(el.tagName) && el.previousElementSibling && el.nextElementSibling && visible.includes(el.previousElementSibling) && visible.includes(el.nextElementSibling)) {
        const up = r.top - el.previousElementSibling.getBoundingClientRect().bottom, down = el.nextElementSibling.getBoundingClientRect().top - r.bottom;
        if (up > 0 && down > 0 && up < down * 1.5) flag('heading not closer to its own text', el, `${Math.round(up)} above, ${Math.round(down)} below`);
      }
      if (window.__filled(el)) { const room = window.__room(el); if (room) flag('text touches the edge of its box', el, room); }

      const kids = [...el.children].filter((k) => visible.includes(k) && !/absolute|fixed/.test(getComputedStyle(k).position)).map((k) => k.getBoundingClientRect());
      if (kids.length >= 3) {
        const row = kids.every((k) => Math.abs((k.top + k.bottom) / 2 - (kids[0].top + kids[0].bottom) / 2) < 3);
        const col = kids.every((k, i) => !i || k.top >= kids[i - 1].bottom - 1);
        if (row || col) {
          const gaps = kids.slice(1).map((k, i) => Math.round((row ? k.left - kids[i].right : k.top - kids[i].bottom) * 10) / 10);
          const lo = Math.min(...gaps), hi = Math.max(...gaps);
          if (hi - lo >= 1 && hi - lo <= 6) flag('almost equal gaps', el, gaps.slice(0, 8).join(', '));
        }
        if (row && el.querySelector(CONTROL)) {
          const hs = [...new Set([...el.children].filter((k) => k.matches(CONTROL) && getComputedStyle(k).display !== 'inline').map((k) => Math.round(k.getBoundingClientRect().height)))];
          if (hs.length > 1 && Math.max(...hs) - Math.min(...hs) <= 12) flag('controls in a row differ in height', el, hs.join(', '));
        }
      }
    }

    for (const el of visible) {
      if (el.closest('nav,button,a,table,pre,[aria-hidden=true]') || el.matches('body,main')) continue;
      const kids = [...el.children].filter((k) => visible.includes(k) && getComputedStyle(k).position !== 'absolute' && k.innerText?.trim()).map((k) => [k, k.getBoundingClientRect()]);
      if (kids.length < 3 || kids.length > 12 || kids.some(([, r], i) => i && r.top < kids[i - 1][1].bottom - 2) || kids[kids.length - 1][1].bottom - kids[0][1].top > innerHeight) continue;
      const starts = [], add = (v) => { if (!starts.some((s) => Math.abs(s - v) <= 2)) starts.push(Math.round(v)); };
      for (const [k] of kids) {
        const parts = [k, ...k.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && (e.matches('svg,img') ? r.width < 80 && !e.closest('button,a') : e.matches(CONTROL) ? window.__filled(e) : !e.closest(CONTROL) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())); });
        const at = parts.map((e) => { const r = e.matches('svg,img') || e.matches(CONTROL) ? e.getBoundingClientRect() : (() => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); })(); return { icon: e.matches('svg,img'), l: r.left, t: r.top, b: r.bottom }; }).sort((a, b) => a.l - b.l);
        for (const p of at) if (!at.some((o) => o !== p && o.l < p.l - 2 && o.t < p.b && o.b > p.t && !o.icon)) add(p.l);
      }
      const centered = kids.filter(([k]) => getComputedStyle(k).textAlign === 'center').length;
      if (starts.length > 3 && centered < kids.length) flag('more than 3 left edges in one block', el, starts.sort((a, b) => a - b).join(', '));
    }
    for (const el of visible) {
      const c = getComputedStyle(el), node = [...el.childNodes].find((n) => n.nodeType === 3 && n.data.trim());
      if (!node || px(c.fontSize) < 20 || /center|right|end/.test(c.textAlign) || !/^\s*["\u201c\u201e\u00ab\u2018]/.test(node.data) || el.innerText.trim() !== [...el.childNodes].map((n) => n.textContent).join('').trim().replace(/\s+/g, ' ')) continue;
      const range = document.createRange(); range.selectNodeContents(el);
      const lines = []; for (const q of range.getClientRects()) if (q.width > 2 && (!lines.length || q.top > lines[lines.length - 1].top + 4)) lines.push(q);
      if (lines.length > 1 && lines[0].left > lines[1].left - 2) flag('quote mark does not hang outside the text edge', el, `${c.fontSize}`);
    }
    if (/^(|document|untitled|home|react app|vite.*|create next app|my app)$/i.test(document.title.trim())) issues.push({ kind: 'page title is missing or a default', el: 'head', detail: `"${document.title}"` });
    if (!document.querySelector('meta[name=description]')?.content.trim()) issues.push({ kind: 'no description for search results', el: 'head', detail: 'meta name=description' });
    if (!document.querySelector('meta[property="og:image"]')?.content.trim()) issues.push({ kind: 'no preview picture for links', el: 'head', detail: 'og:image' });

    const edges = [...new Set(visible.filter((el) => !el.closest('button,a,kbd,[role=button],[aria-hidden=true]') && px(getComputedStyle(el).fontSize) > 0 && px(getComputedStyle(el).fontSize) < 32 && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !/center|right/.test(getComputedStyle(el).textAlign)).map((el) => Math.round(el.getBoundingClientRect().left)))].sort((a, b) => a - b);
    const nearly = edges.slice(1).map((v, i) => [edges[i], v]).filter(([a, b]) => b - a >= 2 && b - a <= 5).map((p) => p.join(' and '));
    const grouped = {};
    for (const i of issues) (grouped[i.kind] ||= []).push(`${i.el}: ${i.detail}`);
    return {
      type: type.list(30), offScale: offScale.list(), radius: radius.list(12), controlHeights: height.list(12), textColors: color.list(14), leftEdges: left.list(12), nearlyAlignedEdges: nearly.slice(0, 12),
      issues: Object.fromEntries(Object.entries(grouped).map(([k, v]) => [k, { count: v.length, first: v.slice(0, 6) }])),
    };
  };

  const focus = async () => {
    const out = [];
    await page.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(60);
      const r = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const look = () => { const c = getComputedStyle(el); return [c.outlineStyle === 'none' || !parseFloat(c.outlineWidth) ? '' : c.outline, c.boxShadow, c.borderColor, c.backgroundColor].join('|'); };
        const on = look(); el.style.transition = 'none'; el.blur(); const off = look(); el.focus({ preventScroll: true }); el.style.transition = '';
        return { same: on === off, name: `${el.tagName.toLowerCase()} "${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 28)}"` };
      });
      if (!r) break;
      if (r.same) out.push(r.name);
    }
    return [...new Set(out)];
  };

  const before = page.viewportSize(), report = {};
  await page.evaluate(helpers);
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(900);
    report[`${width}x${height}`] = await page.evaluate(measure);
  }
  if (before) await page.setViewportSize(before);
  report.hover = await hovers();
  report.noVisibleFocus = await focus();
  return report;
}
