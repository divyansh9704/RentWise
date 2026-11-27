#!/usr/bin/env node
/* Capture RentWise interface screenshots with Playwright.
   Usage: node capture_preview.cjs [baseUrl] */
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '..', '..', 'playwright', 'node_modules', 'playwright'));

const BASE = process.argv[2] || 'http://127.0.0.1:5173';
const OUT = path.resolve(__dirname, '..', '..', 'docs', 'preview', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const shots = [
  { name: '01-home', route: '/', fullPage: true, settle: 3500 },
  { name: '02-home-mobile', route: '/', fullPage: true, viewport: MOBILE, settle: 3500 },
  { name: '03-listing-detail', route: '/listings/220', fullPage: true, settle: 4500 },
  { name: '04-ai-match', route: '/match', fullPage: true, settle: 3000 },
  { name: '05-simulator', route: '/simulator', fullPage: true, settle: 3000 },
  { name: '06-compare', route: '/compare', fullPage: true, settle: 2500 },
  { name: '07-login', route: '/login', fullPage: true, settle: 2000 },
  { name: '08-register', route: '/register', fullPage: true, settle: 2000 },
  { name: '09-partner-login', route: '/partner/login', fullPage: true, settle: 2000 },
  { name: '10-partner-register', route: '/partner/register', fullPage: true, settle: 2500 },
  { name: '11-admin-login', route: '/admin/login', fullPage: true, settle: 2000 },
  { name: '12-employee-login', route: '/employee/login', fullPage: true, settle: 2000 },
  { name: '13-evaluation-lab', route: '/evaluation-lab', fullPage: true, settle: 4000 },
];

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, window.innerHeight * 0.8);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const shot of shots) {
      const context = await browser.newContext({
        viewport: shot.viewport || DESKTOP,
        deviceScaleFactor: 1.5,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const consoleErrors = [];
      const failed = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 300));
      });
      page.on('pageerror', (err) => consoleErrors.push('pageerror: ' + err.message.slice(0, 300)));
      page.on('requestfailed', (req) => {
        const url = req.url();
        if (!/unsplash|tile\.openstreetmap|fonts\.|googleapis|gstatic/.test(url)) {
          failed.push(`${req.method()} ${url.slice(0, 160)} :: ${(req.failure() || {}).errorText || ''}`);
        }
      });

      const url = BASE + shot.route;
      let status = 'ok';
      try {
        const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        if (resp && resp.status() >= 400) status = `http ${resp.status()}`;
        await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
        await page.waitForTimeout(shot.settle || 2000);
        if (shot.fullPage) await autoScroll(page);
        await page.waitForTimeout(600);
        const file = path.join(OUT, `${shot.name}.png`);
        await page.screenshot({ path: file, fullPage: !!shot.fullPage });
        results.push({ name: shot.name, route: shot.route, status, file, consoleErrors, failed });
        console.log(`[ok] ${shot.name}  ${shot.route}  errors=${consoleErrors.length} failedReq=${failed.length}`);
      } catch (err) {
        results.push({ name: shot.name, route: shot.route, status: 'error', error: err.message, consoleErrors, failed });
        console.log(`[fail] ${shot.name}  ${shot.route}  ${err.message}`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify({ base: BASE, capturedAt: new Date().toISOString(), results }, null, 2));
  const bad = results.filter((r) => r.status !== 'ok' || (r.consoleErrors || []).length);
  console.log(`\nCaptured ${results.length} screens → ${OUT}`);
  console.log(bad.length ? `Screens with issues: ${bad.map((b) => b.name + ' (' + b.status + ', ' + (b.consoleErrors || []).length + ' console errors)').join('; ')}` : 'All screens captured without page-level errors.');
})();
