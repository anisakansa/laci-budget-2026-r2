// Laci — screenshot + probe fungsional (tooling lokal, bukan bagian app/).
// Menjalankan serve.ts di port 8092, membuktikan 4 kontrol berfungsi
// (tambah transaksi, tandai lunas, centang belanja, geser planner),
// lalu memotret 4 halaman sebagai JPEG ke screenshots/.
// Jalankan: node shots.mjs
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const OUT = join(here, 'screenshots');
mkdirSync(OUT, { recursive: true });

const server = spawn(process.execPath, ['serve.ts', '--port', '8092'], {
  cwd: here, stdio: ['ignore', 'pipe', 'pipe'],
});
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('server tidak nyala')), 15000);
  server.stdout.on('data', (d) => { if (String(d).includes('8092')) { clearTimeout(timer); resolve(); } });
  server.stderr.on('data', (d) => process.stderr.write(d));
});
console.log('server nyala di 8092');

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const failures = [];
async function openPage(url, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:8092')) errors.push(`external request: ${r.url()}`); });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  try {
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 60000, polling: 100 });
  } catch { errors.push('__shotReady never set'); }
  return { page, errors };
}

// ---- Probe 1: tambah transaksi ----
{
  const { page, errors } = await openPage('http://localhost:8092/#/transaksi', 1280, 860);
  const before = await page.locator('tbody tr').count();
  await page.fill('#add-tx input[name="desc"]', 'Belanja sayur');
  await page.fill('#add-tx input[name="amount"]', '50000');
  await page.click('#add-tx button[type="submit"]');
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000, polling: 100 });
  const after = await page.locator('tbody tr').count();
  const lede = await page.locator('.lede').first().textContent();
  console.log(`probe tambah-transaksi: baris ${before} -> ${after}, lede: ${lede.trim().slice(0, 80)}`);
  if (after !== before + 1) failures.push('tambah-transaksi tidak menambah baris');
  if (!lede.includes('25 transaksi')) failures.push('tambah-transaksi tidak mengubah lede');
  if (!lede.includes('Rp8.682.000')) failures.push('tambah-transaksi tidak mengubah total (harusnya Rp8.682.000)');
  if (errors.length) failures.push(...errors.map((e) => `transaksi: ${e}`));
  await page.close();
}

// ---- Probe 2: tandai lunas ----
{
  const { page, errors } = await openPage('http://localhost:8092/#/tagihan', 1280, 860);
  const before = await page.locator('.pill.green').count();
  await page.locator('[data-action="pay-bill"]').first().click();
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000, polling: 100 });
  const after = await page.locator('.pill.green').count();
  console.log(`probe tandai-lunas: lunas ${before} -> ${after}`);
  if (after !== before + 1) failures.push('tandai-lunas tidak menambah lunas');
  if (errors.length) failures.push(...errors.map((e) => `tagihan: ${e}`));
  await page.close();
}

// ---- Probe 3: centang belanja ----
{
  const { page, errors } = await openPage('http://localhost:8092/#/belanja', 1280, 860);
  const before = await page.locator('.kpi-value').first().textContent();
  await page.locator('[data-action="toggle-shop"]').first().check();
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000, polling: 100 });
  const after = await page.locator('.kpi-value').first().textContent();
  console.log(`probe centang-belanja: terbeli ${before.trim()} -> ${after.trim()}`);
  if (before.trim() === after.trim()) failures.push('centang-belanja tidak mengubah hitungan');
  if (errors.length) failures.push(...errors.map((e) => `belanja: ${e}`));
  await page.close();
}

// ---- Probe 4: geser planner ----
{
  const { page, errors } = await openPage('http://localhost:8092/#/planner', 1280, 860);
  const before = await page.locator('#planner-needs-amt').textContent();
  await page.locator('[data-planner="needs"]').fill('60');
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000, polling: 100 });
  const after = await page.locator('#planner-needs-amt').textContent();
  console.log(`probe planner: kebutuhan ${before.trim()} -> ${after.trim()}`);
  if (before.trim() === after.trim()) failures.push('planner tidak mengubah alokasi');
  if (!after.includes('8.400.000')) failures.push('planner 60% dari 14jt bukan Rp8.400.000');
  if (errors.length) failures.push(...errors.map((e) => `planner: ${e}`));
  await page.close();
}

// ---- Screenshots (konteks fresh = state demo murni) ----
const shots = [
  ['http://localhost:8092/#/', 1280, 860, '1-dashboard.jpg'],
  ['http://localhost:8092/#/anggaran', 1280, 860, '2-anggaran.jpg'],
  ['http://localhost:8092/#/planner', 1280, 860, '3-planner.jpg'],
  ['http://localhost:8092/#/', 414, 860, '4-phone.jpg'],
];
for (const [url, width, height, name] of shots) {
  const { page, errors } = await openPage(url, width, height);
  await page.screenshot({ path: join(OUT, name), type: 'jpeg', quality: 82 });
  console.log(`${name}: ${width}x${height}, errors=${errors.length}`);
  for (const e of errors) console.log(`  - ${e}`);
  if (errors.length) failures.push(...errors.map((e) => `${name}: ${e}`));
  await page.close();
}

await browser.close();
server.kill();
if (failures.length) { console.log(`GAGAL: ${failures.join(' | ')}`); process.exit(1); }
console.log('SEMUA PROBE + SHOT BERSIH');
