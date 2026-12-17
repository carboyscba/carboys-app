// Pasa ../lista_de_compras.html a PDF. Uso: node lista_pdf.cjs  (necesita playwright)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '..', 'lista_de_compras.html'));
  await p.pdf({ path: path.resolve(__dirname, '..', 'lista_de_compras.pdf'), format: 'A4', printBackground: true });
  await b.close();
})();
