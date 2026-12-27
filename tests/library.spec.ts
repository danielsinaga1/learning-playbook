import { expect, test } from '@playwright/test';

test('katalog, penanda kurikulum dan modul, lalu buka latihan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Tampilan daftar' }).click();
  await expect(page.locator('.c-grid')).toHaveClass(/is-list/);
  const git = page.locator('.c-card').filter({ has: page.getByRole('heading', { name: 'Git & Shell' }) });
  await git.getByRole('button', { name: 'Simpan kurikulum Git & Shell' }).click();
  await git.locator('.c-card-cta').click();
  await page.getByRole('button', { name: /^Simpan modul/ }).click();
  await page.goto('/#tersimpan');
  await page.reload();
  await expect(page.locator('.saved-module')).toHaveCount(1);
  await expect(page.locator('.c-card h3')).toHaveText('Git & Shell');
  await page.locator('.saved-module a').click();
  await expect(page).toHaveURL(/#tools.git-konsep-dasar$/);
  await page.getByRole('button', { name: /^Hapus dari tersimpan modul/ }).click();
  await page.goto('/#tersimpan');
  await expect(page.locator('.saved-module')).toHaveCount(0);
  await page.getByRole('button', { name: /^Hapus dari tersimpan kurikulum/ }).click();
  await expect(page.getByText('Belum ada materi tersimpan')).toBeVisible();
  await page.goto('/#latihan');
  await page.locator('.c-card h3 a').filter({ hasText: 'Java & Spring' }).click();
  await expect(page).toHaveURL(/#latihan.java$/);
  await expect(page.locator('.practice-bar')).toBeVisible();
});

test('pilih track dan lanjutkan bacaan per kurikulum sampai modul berikutnya', async ({ page }) => {
  await page.goto('/#java');
  const tracks = page.getByRole('combobox', { name: 'Pilih track' });
  await tracks.selectOption({ label: 'Spring AI' });
  await expect(page.locator('.track-head h2').filter({ hasText: /^Spring AI$/ })).toBeInViewport();
  await page.goto('/#java.persiapan-tools-mindset/section-2');
  const section = page.locator('#section-2');
  await expect(section).toBeInViewport();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('playbook:v1')!).recent.java.section))
    .toBe('section-2');
  await page.goto('/#tools.git-konsep-dasar');
  await expect(page.locator('.reader-sheet h1')).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Sedang dipelajari' }).click();
  await expect(page.locator('.c-card')).toHaveCount(2);
  const java = page.locator('.c-card').filter({ hasText: 'Java & Spring' });
  await java.locator('.c-card-cta').click();
  await expect(section).toBeInViewport();
  await page.getByRole('button', { name: 'Tandai modul ini selesai' }).click();
  const next = await page.locator('.pager-next').getAttribute('href');
  await page.goto('/');
  await expect(page.locator('.primary-link')).toHaveAttribute('href', next!);
  await expect(page.locator('.rail-foot .bar')).toHaveAttribute('aria-valuenow', '1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('nomor modul memakai urutan, tetap satu baris di sidebar, dan soal yang perlu diulang terlihat', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('playbook:v1')) return;
    localStorage.setItem('playbook:v1', JSON.stringify({
      done: {}, checks: {}, qa: { 'java.SAI-01': 'review', 'java.SAI-02': 'review', 'java.SAI-03': 'known' },
      last: { cid: 'interview', mid: 'ain-peta-jd' },
    }));
  });
  // Modul Interview Prep berkode AN1, HR1, dan ST; beranda harus menyebut urutannya.
  await page.goto('/');
  await expect(page.locator('.hero-meta')).toContainText(/Modul 2 dari \d+/);

  await page.goto('/#latihan');
  const java = page.locator('.c-card').filter({ has: page.getByRole('heading', { name: 'Java & Spring', exact: true }) });
  await expect(java.locator('.course-meta')).toContainText('2 perlu diulang');
  await expect(java.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
  await expect(page.locator('.needs-review')).toHaveCount(1);

  if (testInfo.project.name === 'mobile') return; // Di ponsel sidebar berupa laci tertutup.
  await page.goto('/#java.sai-chatclient');
  const code = page.locator('.rail-m a[aria-current="page"] .rail-m-code');
  await expect(code).toHaveText('269');
  expect(await code.evaluate((el) => el.getClientRects().length === 1 && el.scrollHeight < 2 * parseFloat(getComputedStyle(el).lineHeight))).toBe(true);
});
