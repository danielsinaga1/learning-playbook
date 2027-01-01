import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { finance, financeChapterAt, financePageCount } from '../src/data/finance';
import { financeEn } from '../src/data/finance-en';
import { collectQA, practiceScope, trackScope } from '../src/lib/practice';

test('kedua bahasa berbagi bab, cakupan latihan, dan kunci jawaban', () => {
  const keys = (course: typeof finance) => course.modules.map(({ id, blocks }) => ({
    id, questions: collectQA(blocks).map((q) => [q.id, q.mcq?.answer, q.mcq?.options.length, !!q.prompt]),
  }));
  expect(keys(financeEn)).toEqual(keys(finance));
  expect(keys(finance)).toHaveLength(8);
  expect(practiceScope(financeEn, '')?.items).toHaveLength(16);
  for (const track of finance.tracks!) {
    const scope = trackScope(track.title);
    const ids = (course: typeof finance) => practiceScope(course, scope)?.items.map((q) => q.item.id);
    expect(ids(financeEn)).toEqual(ids(finance));
  }
});

test('semua halaman kedua bahasa terbaca utuh, termasuk tabel dan gambar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Pemeriksaan teks 172 halaman cukup dijalankan satu kali.');
  test.setTimeout(180_000);
  const source = { id: new Map<number, string>(), en: new Map<number, string>() };
  for (const file of readdirSync('src/data/finance').filter((name) => name.endsWith('.txt'))) {
    const pages = source[file.startsWith('id-') ? 'id' : 'en'];
    const parts = readFileSync('src/data/finance/' + file, 'utf8').replace(/\r/g, '').split(/^@@ (\d+)\n/m);
    expect(parts[0].trim()).toBe('');
    for (let i = 1; i < parts.length; i += 2) {
      const n = Number(parts[i]);
      expect(pages.has(n), 'duplicate ' + file + ' ' + n).toBe(false);
      pages.set(n, parts[i + 1].replace(/^(?:#{1,2}|!|=) /gm, '').replace(/[|\s]/g, ''));
    }
  }
  expect(financePageCount).toBe(86);
  expect(source.id.size).toBe(86);
  expect(source.en.size).toBe(86);
  await page.goto('/#finance.neraca/page-1');
  await page.locator('.finance-compare input').check();
  let images = 0;
  let tables = 0;
  for (let n = 1; n <= 86; n++) {
    const hash = '#finance.' + financeChapterAt(n).id + '/page-' + n;
    await page.evaluate((url) => { location.hash = url; }, hash);
    const reader = page.locator('#page-' + n);
    await expect(reader.locator('.finance-page')).toHaveCount(2);
    const contents = await reader.locator('.finance-page').evaluateAll(async (versions) => Promise.all(versions.map(async (element) => {
      const figures = Array.from(element.querySelectorAll('img'));
      await Promise.all(figures.map((image) => { image.loading = 'eager'; return image.decode(); }));
      const copy = element.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('figure').forEach((fig) => fig.remove());
      return { text: copy.textContent!.replace(/\s/g, ''), images: figures.length, tables: copy.querySelectorAll('table').length };
    })));
    expect(contents[0].text, 'ID ' + n).toBe(source.id.get(n));
    expect(contents[1].text, 'EN ' + n).toBe(source.en.get(n));
    expect(contents[0].text.length).toBeGreaterThan(80);
    expect(contents[0].images).toBe(contents[1].images);
    expect(contents[0].tables).toBe(contents[1].tables);
    images += contents[0].images;
    tables += contents[0].tables;
    await expect(reader.locator('.finance-source')).toHaveAttribute('href', new RegExp('#page=' + n + '$'));
  }
  expect(images).toBe(14);
  expect(tables).toBe(56);
});

test('sampul, daftar isi, pencarian dua bahasa, dan halaman terakhir', async ({ page }) => {
  await page.goto('/#finance');
  await page.locator('.finance-entry button[lang=en]').click();
  await expect(page.locator('main h1')).toContainText('Basics of Finance');
  await page.locator('.finance-entry a').click();
  await expect(page.locator('#page-1 .finance-page')).toContainText('Budapest, 2018');
  await page.locator('.finance-index').click();
  await page.locator('.finance-toc-link[href$="/page-39"]').first().click();
  await expect(page.locator('#page-39 .finance-page')).toContainText('BANKING RISKS');
  await page.locator('.finance-search input').fill('Rasio pendanaan stabil bersih');
  await page.locator('.finance-results a[href$="/page-45"]').click();
  await expect(page.locator('#page-45 .finance-page[lang=id]')).toContainText('Rasio pendanaan stabil bersih');
  await page.locator('.finance-nav select').selectOption('59');
  await expect(page.locator('#page-59 .figure')).toHaveCount(2);
  await page.locator('.finance-page .figure-open').first().click();
  await expect(page.locator('dialog[open] img')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.finance-nav select').selectOption('61');
  await page.locator('.finance-next').click();
  await expect(page).toHaveURL(/#finance\.bop\/page-62$/);
  await page.locator('.finance-nav select').selectOption('86');
  await page.locator('.finance-reader button[lang=en]').click();
  await page.reload();
  await expect(page.locator('#page-86 .finance-page[lang=en]')).toContainText('simplicity, transparency, and stability');
  await expect(page.locator('.finance-next')).toHaveCount(0);
  await page.goto('/#finance.pajak');
  await expect(page.locator('.finance-entry a')).toHaveAttribute('href', '#finance.pajak/page-86');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test('pilihan jawaban, pembahasan, dan kartu yang dibalik tetap saat bahasa berubah', async ({ page }) => {
  await page.goto('/#finance');
  await page.locator('.track-practice').first().click();
  const scope = page.url();
  await page.locator('.quiz-start').click();
  await page.locator('.quiz-opt').nth(1).click();
  await expect(page.locator('.quiz-feedback')).toContainText('Barang sudah diterima');
  await page.locator('.finance-language button[lang=en]').click();
  await expect(page).toHaveURL(scope);
  await expect(page.locator('.quiz-feedback')).toContainText('The goods have arrived');
  await expect(page.locator('.quiz-opt').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /Next question/ }).click();
  await expect(page.locator('.qa-prompt')).toContainText('Rp12 million');
  await page.goto('/#latihan.finance.neraca/q-FIN-02');
  await page.locator('.reveal-btn').click();
  await expect(page.locator('.fc-back')).toBeVisible();
  await page.locator('.finance-language button[lang=id]').click();
  await expect(page.locator('.fc-back')).toContainText('Aset bersih tetap');
  await expect(page.locator('.qa-prompt')).toContainText('Rp12 juta');
});
