// Pasa fenix_v2_v3.html a imagen. Uso: node render.cjs  (necesita playwright)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1560, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(__dirname, 'fenix_v2_v3.html'));
  await (await p.$('#w')).screenshot({ path: path.resolve(__dirname, 'fenix_v2_v3.png') });
  await b.close();
})();
