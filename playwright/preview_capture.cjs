const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = 'http://localhost:5173'
const OUT = path.resolve(__dirname, '../docs/preview')
fs.mkdirSync(OUT, { recursive: true })

const errors = []

async function newPage(browser, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[console] ${page.url()} :: ${m.text()}`)
  })
  page.on('pageerror', (e) => errors.push(`[pageerror] ${page.url()} :: ${e.message}`))
  return { ctx, page }
}

async function shot(page, name, fullPage = false) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage })
  console.log(`captured ${name}`)
}

async function settle(page, ms = 1500) {
  await page.waitForTimeout(ms)
}

async function main() {
  const browser = await chromium.launch()
  let listingId = null
  try {
    const res = await fetch('http://localhost:8080/api/listings?page=0&size=1')
    const data = await res.json()
    listingId = data?.content?.[0]?.id ?? null
  } catch (e) {
    console.log('could not read listings api:', e.message)
  }
  console.log('listingId =', listingId)

  const { ctx, page } = await newPage(browser)

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('a[href^="/listings/"]', { timeout: 30000 }).catch(() => {})
  await settle(page, 2500)
  await shot(page, '01-home-hero')

  await page.evaluate(() => window.scrollBy(0, 900))
  await settle(page, 1200)
  await shot(page, '02-home-listings')

  await page.click('button[aria-label="Open RentWise Copilot AI assistant"]').catch(() => {})
  await settle(page, 1500)
  await shot(page, '03-copilot')
  await page.keyboard.press('Escape').catch(() => {})
  await page.click('div.fixed.inset-0.z-50 button').catch(() => {})

  if (listingId) {
    await page.goto(`${BASE}/listings/${listingId}`, { waitUntil: 'domcontentloaded' })
    await settle(page, 3500)
    await shot(page, '04-listing-detail')
    await page.evaluate(() => window.scrollBy(0, 850))
    await settle(page, 1200)
    await shot(page, '05-listing-detail-costs')
  }

  await page.goto(`${BASE}/match`, { waitUntil: 'domcontentloaded' })
  await settle(page, 3000)
  await shot(page, '06-ai-match')

  await page.goto(`${BASE}/simulator`, { waitUntil: 'domcontentloaded' })
  await settle(page, 2500)
  await shot(page, '07-simulator')

  await page.goto(`${BASE}/compare`, { waitUntil: 'domcontentloaded' })
  await settle(page, 2000)
  await shot(page, '08-compare')

  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' })
  await settle(page, 1500)
  await shot(page, '09-renter-login')

  await page.goto(`${BASE}/admin/login`, { waitUntil: 'domcontentloaded' })
  await settle(page, 1500)
  await shot(page, '10-admin-login')

  await page.fill('input[type=email]', 'admin@rentwise.in')
  await page.fill('input[type=password]', 'Password123!')
  await page.click('button[type=submit]')
  await settle(page, 5000)
  console.log('admin login url =', page.url())
  if (page.url().includes('/admin')) await shot(page, '11-admin-dashboard')

  await page.goto(`${BASE}/partner/login`, { waitUntil: 'domcontentloaded' })
  await settle(page, 1500)
  await shot(page, '12-partner-login')

  await page.goto(`${BASE}/employee/login`, { waitUntil: 'domcontentloaded' })
  await settle(page, 1500)
  await shot(page, '13-employee-login')

  await page.goto(`${BASE}/evaluation-lab`, { waitUntil: 'domcontentloaded' })
  await settle(page, 5000)
  await shot(page, '14-evaluation-lab')

  await ctx.close()

  const mobile = await newPage(browser, { width: 390, height: 844 })
  await mobile.page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await mobile.page.waitForSelector('a[href^="/listings/"]', { timeout: 30000 }).catch(() => {})
  await settle(mobile.page, 2500)
  await shot(mobile.page, '15-home-mobile')
  await mobile.ctx.close()

  await browser.close()

  const uniq = [...new Set(errors)]
  fs.writeFileSync(path.join(OUT, 'console-errors.txt'), uniq.join('\n'))
  console.log(`\n${uniq.length} unique console/page errors`)
  for (const e of uniq.slice(0, 30)) console.log(e)
}

main().catch((e) => {
  console.error('CAPTURE FAILED:', e)
  process.exit(1)
})
