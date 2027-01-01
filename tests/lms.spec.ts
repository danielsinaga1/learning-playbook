import { expect, test } from '@playwright/test';

test('bidang konsisten, pencarian judul membuka modul dan track terakhir dipulihkan', async ({ page }) => {
  await page.goto('/#kurikulum');
  const groups = page.locator('.subject-heading h2');
  await expect(groups).toHaveCount(6);
  await expect(groups.last()).toHaveText('Ekonomi & keuangan');
  expect(await groups.allTextContents()).toEqual(await page.locator('.rail-subject-title').allTextContents());
  const links = await page.locator('.c-card h3 a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(new Set(links).size).toBe(23);
  expect(links).toContain('#finance');
  await page.getByRole('searchbox', { name: 'Cari kurikulum', exact: true }).fill('Phrase, Clause');
  await page.locator('.catalog-matches a').filter({ hasText: 'Phrase, Clause & Sentence Structure' }).click();
  await expect(page).toHaveURL(/#english.english-sentence-structure$/);
  await page.locator('.lesson-switcher summary').click();
  await page.getByLabel('Filter track pelajaran').selectOption({ label: 'Adjectives & Numbers' });
  await expect(page.locator('.lesson-switcher nav a')).toHaveCount(1);
  await expect(page.locator('.lesson-switcher nav a')).toContainText('Superlative Adjectives');
  await page.locator('.reader-back').click();
  await expect(page.locator('.phase-label')).toContainText(['Dasar tata bahasa', 'Persiapan TOEFL', 'Persiapan IELTS', 'Dokumen sumber']);
  await expect(page.locator('.track.is-open h2')).toHaveText('Struktur Kalimat');
  await expect(page.locator('.track-archive .m-list')).toBeHidden();
  await page.locator('.track.is-open h2 button').click();
  await expect(page.locator('.track.is-open')).toHaveCount(0);
  await page.getByRole('button', { name: 'Buka semua', exact: true }).click();
  await expect(page.locator('.track:not(.track-archive) .m-list:visible')).toHaveCount(21);
  await expect(page.locator('.track-archive .m-list')).toBeHidden();
  await page.getByRole('button', { name: 'Tutup semua', exact: true }).click();
  await expect(page.locator('.track.is-open')).toHaveCount(0);
});

test('riwayat menyimpan urutan kunjungan dan mengabaikan arsip', async ({ page }) => {
  for (const route of ['tools.git-konsep-dasar', 'java.persiapan-tools-mindset', 'english.english-sentence-structure', 'tools.git-konsep-dasar', 'english.arsip-english-sentence-structure']) {
    await page.goto(`/#${route}`);
    await expect(page.locator('.reader-sheet .eyebrow a')).toHaveAttribute('href', `#${route.split('.')[0]}`);
  }
  await page.goto('/');
  await expect(page.locator('.primary-link')).toHaveAttribute('href', '#tools.git-konsep-dasar');
  await expect(page.locator('.recent-learning a small')).toHaveText(['Git & Shell', 'English Learning', 'Java & Spring']);
});

test('filter bidang bekerja bersama pencarian, status, dan reset filter', async ({ page }) => {
  await page.goto('/');
  const categories = page.getByRole('group', { name: 'Bidang kurikulum' });
  await categories.getByRole('button', { name: 'Karier & komunikasi', exact: true }).click();
  await expect(page.locator('.c-card')).toHaveCount(2);
  await page.getByRole('searchbox', { name: 'Cari kurikulum', exact: true }).fill('English');
  await expect(page.locator('.c-card h3')).toHaveText('English Learning');
  await page.getByRole('button', { name: 'Sedang dipelajari', exact: true }).click();
  await expect(page.locator('.c-card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Hapus filter', exact: true }).click();
  await expect(categories.getByRole('button', { name: 'Semua bidang', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('searchbox', { name: 'Cari kurikulum', exact: true })).toHaveValue('');
  await expect(page.locator('.c-card')).toHaveCount(23);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('dashboard menampilkan progres dan riwayat nyata serta peta track dapat digunakan', async ({ page }, testInfo) => {
  await page.goto('/#tools.git-konsep-dasar');
  await page.getByRole('button', { name: 'Tandai modul ini selesai', exact: true }).click();
  await page.goto('/');
  const summary = page.getByRole('region', { name: 'Ringkasan belajar pribadi' });
  await expect(summary.locator('.personal-metrics > div').first().locator('strong')).toHaveText('1');
  await expect(summary.locator('.personal-metrics > div').nth(1).locator('strong')).toHaveText('1');
  await expect(page.locator('.recent-learning a')).toHaveCount(1);
  await page.reload();
  await expect(summary.locator('.personal-metrics > div').first().locator('strong')).toHaveText('1');
  await page.goto('/#english');
  if (testInfo.project.name === 'desktop') {
    await page.getByRole('navigation', { name: 'Daftar track kurikulum' }).getByRole('button', { name: /Adjectives & Numbers/ }).click();
  } else {
    await page.getByRole('combobox', { name: 'Pilih track', exact: true }).selectOption({ label: 'Adjectives & Numbers' });
  }
  await expect(page.locator('.track-head h2').filter({ hasText: /^Adjectives & Numbers$/ })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('modul bisa dicari dan difilter tanpa mengubah progres atau nomor track', async ({ page }) => {
  await page.goto('/#english.english-sentence-structure');
  await page.getByRole('button', { name: 'Tandai modul ini selesai', exact: true }).click();
  await page.goto('/#english');
  const search = page.getByRole('searchbox', { name: 'Cari modul dalam kurikulum', exact: true });
  await search.fill('Phrase, Clause');
  await expect(page.locator('.track:not(.track-archive) .m-list li')).toHaveCount(1);
  await expect(page.locator('.track:not(.track-archive) .m-title')).toHaveText('Phrase, Clause & Sentence Structure');
  const trackId = await page.locator('.track:not(.track-archive) .track-head h2').getAttribute('id');
  await page.getByRole('combobox', { name: 'Status modul', exact: true }).selectOption('pending');
  await expect(page.locator('.module-empty')).toBeVisible();
  await page.getByRole('combobox', { name: 'Status modul', exact: true }).selectOption('done');
  await expect(page.locator('.m-list li.is-done')).toHaveCount(1);
  await expect(page.locator('.track-head h2')).toHaveAttribute('id', trackId!);
  await page.getByRole('button', { name: 'Reset filter', exact: true }).click();
  await expect(search).toHaveValue('');
  await expect(page.locator('.m-list li.is-done')).toHaveCount(1);
});

test('pindah pelajaran dari reader dan navigasi cepat ponsel', async ({ page }, testInfo) => {
  await page.goto('/#english.english-sentence-structure');
  const chooser = page.locator('.lesson-switcher');
  await chooser.locator('summary').click();
  await expect(chooser.locator('a[aria-current="page"]')).toHaveAttribute('href', '#english.english-sentence-structure');
  await page.getByRole('searchbox', { name: 'Cari pelajaran', exact: true }).fill('superlative');
  const next = chooser.getByRole('link').filter({ hasText: 'Superlative Adjectives & Ordinal Numbers' });
  await next.click();
  await expect(page.locator('.reader-sheet h1')).toHaveText('Superlative Adjectives & Ordinal Numbers');
  await expect(chooser).not.toHaveAttribute('open');
  const tabs = page.getByRole('navigation', { name: 'Navigasi cepat', exact: true });
  if (testInfo.project.name === 'mobile') {
    await expect(tabs).toBeVisible();
    await expect(tabs.getByRole('link', { name: 'Kurikulum', exact: true })).toHaveAttribute('aria-current', 'page');
    await tabs.getByRole('link', { name: 'Tersimpan', exact: true }).click();
    await expect(page).toHaveURL(/#tersimpan$/);
    await expect(tabs.getByRole('link', { name: 'Tersimpan', exact: true })).toHaveAttribute('aria-current', 'page');
  } else {
    await expect(tabs).toBeHidden();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
