// Render the ad HTML files to PNG at exact Facebook sizes.
// usage: node render.js            -> out/*.png (1x) and out/*@2x.png
const { chromium } = require('playwright');
const path = require('path');

const jobs = [
  { file: 'src/ad-4x5.html', name: 'promptcut-1212-4x5', w: 1080, h: 1350 },
  { file: 'src/ad-1x1.html', name: 'promptcut-1212-1x1', w: 1080, h: 1080 },
];
const only = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  for (const j of jobs) {
    if (only && !j.name.includes(only)) continue;
    for (const scale of [1, 2]) {
      const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: scale });
      await page.goto('file://' + path.resolve(__dirname, j.file));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
      const out = `out/${j.name}${scale === 2 ? '@2x' : ''}.png`;
      await page.locator('#ad').screenshot({ path: out });
      console.log('wrote', out);
      await page.close();
    }
  }
  await browser.close();
})();
