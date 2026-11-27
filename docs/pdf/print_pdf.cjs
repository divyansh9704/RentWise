#!/usr/bin/env node
/* Render a prepared HTML document to PDF using the system Chrome via playwright-core.
   Usage: node print_pdf.cjs <html> <pdf> <cover|body> <config.json> */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

function loadPlaywright() {
  const local = path.resolve(__dirname, '..', '..', 'playwright', 'node_modules', 'playwright-core');
  try {
    return require(local);
  } catch (e) {
    return require('playwright-core');
  }
}

function headerTemplate(cfg) {
  return `<div style="width:100%;padding:0 16mm 2mm;font-family:'Segoe UI',Arial,sans-serif;font-size:7pt;letter-spacing:1.1px;color:#94a3b8;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:0.5px solid #e2e8f0;">
    <span style="font-weight:600;">${cfg.headerLeft}</span>
    <span>${cfg.headerRight}</span>
  </div>`;
}

function footerTemplate(cfg) {
  return `<div style="width:100%;padding:2mm 16mm 0;font-family:'Segoe UI',Arial,sans-serif;font-size:7pt;letter-spacing:.2px;color:#94a3b8;display:flex;justify-content:space-between;align-items:center;border-top:0.5px solid #e2e8f0;">
    <span>${cfg.footerLeft}</span>
    <span style="font-weight:600;color:#475569;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
    <span>${cfg.footerRight}</span>
  </div>`;
}

(async () => {
  const [, , htmlPath, pdfPath, mode, cfgPath] = process.argv;
  if (!htmlPath || !pdfPath || !cfgPath) {
    throw new Error('Usage: print_pdf.cjs <html> <pdf> <cover|body> <config.json>');
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const { chromium } = loadPlaywright();
  const launch = { headless: true };
  if (cfg.chromePath) launch.executablePath = cfg.chromePath;

  const browser = await chromium.launch(launch);
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(htmlPath)).href, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });

    const opts = {
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: false,
    };

    if (mode === 'body') {
      opts.displayHeaderFooter = true;
      opts.headerTemplate = headerTemplate(cfg);
      opts.footerTemplate = footerTemplate(cfg);
      opts.margin = { top: '20mm', right: '16mm', bottom: '18mm', left: '16mm' };
    } else {
      opts.displayHeaderFooter = false;
      opts.margin = { top: '0', right: '0', bottom: '0', left: '0' };
    }

    await page.pdf(opts);
  } finally {
    await browser.close();
  }
  console.log('PDF_WRITTEN ' + pdfPath);
})().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
