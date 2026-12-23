async (page) => {
  const { height, step } = await page.evaluate(() => { scrollTo(0, 0); return { height: document.documentElement.scrollHeight - innerHeight, step: Math.round(innerHeight / 2) }; });
  await page.waitForTimeout(3000);
  const filled = async () => {
    const shot = (await page.screenshot({ type: 'jpeg', quality: 80, scale: 'css' })).toString('base64');
    return page.evaluate(async (data) => {
      const img = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + data)).blob());
      const W = 480, H = Math.round(W * img.height / img.width), C = 30, c = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0, W, H);
      const d = c.getImageData(0, 0, W, H).data, l = (x, y) => { const i = (y * W + x) * 4; return .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; };
      let full = 0, all = 0;
      for (let cy = C; cy + C <= H; cy += C) for (let cx = 0; cx + C <= W; cx += C) {
        let edges = 0;
        for (let y = cy; y < cy + C - 1; y++) for (let x = cx; x < cx + C - 1; x++) if (Math.abs(l(x, y) - l(x + 1, y)) > 22 || Math.abs(l(x, y) - l(x, y + 1)) > 22) edges++;
        all++; if (edges > 12) full++;
      }
      return full / all;
    }, shot);
  };
  const rows = [];
  for (let y = 0; ; y = Math.min(height, y + step)) {
    const at = await page.evaluate(() => Math.round(scrollY));
    rows.push({ at, filled: Math.round(await filled() * 100) });
    if (y >= height) break;
    for (let k = 0; k < 4; k++) { await page.mouse.wheel(0, step / 4); await page.waitForTimeout(40); }
    await page.waitForTimeout(350);
  }
  const empty = rows.filter((r) => r.filled < 5);
  return { windows: rows.length, empty: empty.map((r) => `scroll ${r.at}: ${r.filled}% of the window has something in it`), all: rows.map((r) => r.filled).join(' ') };
}
