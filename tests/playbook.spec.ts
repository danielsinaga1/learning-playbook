import { expect, test } from '@playwright/test';

test('fondasi English: struktur gabungan, latihan, dan arsip halaman sumber', async ({ page }) => {
  await page.goto('/#english.english-sentence-structure');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Phrase, Clause & Sentence Structure');
  await expect(page.getByRole('heading', { name: 'Empat jenis sentence structure', exact: true })).toBeVisible();
  await page.getByRole('link', { name: /Lihat halaman asli & teks lengkap Materi 3/ }).click();
  await expect(page).toHaveURL(/#english\.arsip-english-sentence-structure$/);
  await page.getByText('Lihat halaman asli 1', { exact: true }).click();
  const image = page.locator('.reading-content img').first();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.getByRole('link', { name: 'Phrase, Clause & Sentence Structure', exact: true }).last().click();
  await expect(page.locator('.reader-sheet h1')).toHaveText('Phrase, Clause & Sentence Structure');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('pelajaran keterampilan English tampil tanpa error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#english.english-peta-belajar-cefr', 'Peta Belajar English: Level CEFR A1–C2 & Urutan Modul'],
    ['#english.english-pronunciation-dasar', 'Pronunciation Dasar: IPA & Bunyi yang Sulit bagi Penutur Indonesia'],
    ['#english.english-modal-verbs', 'Modal Verbs: Ability, Permission, Obligation, Advice & Possibility'],
    ['#english.english-technical-writing', 'Technical Writing: Commit, Pull Request, Bug Report, README & Design Doc'],
    ['#english.english-interview-developer', 'Interview Kerja Developer dalam English: Perkenalan, STAR & Menjelaskan Proyek'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content table').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('track Pola Agent AI tampil berurutan tanpa error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#llm.agent-peta-pola', 'Pola Agent: Peta, Agent Loop & Kapan Memakai Agent'],
    ['#llm.agent-tool-calling', 'Tool Calling: Desain Tool, Loop Produksi & Keamanan'],
    ['#llm.agent-planning', 'Planning: Pecah Tujuan, Eksekusi Bertahap & Revisi Rencana'],
    ['#llm.agent-memory', 'Memory: Context Window, Memori Sesi & Memori Jangka Panjang'],
    ['#llm.agent-multi-agent', 'Multi-Agent: Orchestrator, Spesialis & Penggabungan Hasil'],
    ['#llm.agent-human-approval', 'Human Approval: Gerbang Persetujuan untuk Aksi Berisiko'],
    ['#llm.agent-evaluasi', 'Evaluasi Agent: Outcome, Langkah, Biaya & Keandalan'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
  }
  await page.goto('/#llm');
  await expect(page.getByText('Pola Agent AI', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('track System Design dalam 12 Baris tampil tanpa error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#distributed.sdp-peta-12-baris', 'System Design dalam 12 Baris: Peta Gejala → Solusi'],
    ['#distributed.sdp-baca-cepat', 'Baca Cepat: Index, Cache & Read Replica'],
    ['#distributed.sdp-beban-tulis', 'Beban Tulis: Queue untuk Lonjakan & Sharding'],
    ['#distributed.sdp-traffic', 'Traffic Besar: Load Balancer, Rate Limiting, Object Storage & CDN'],
    ['#distributed.sdp-gagal-anggun', 'Gagal dengan Anggun: Retry + Backoff, Circuit Breaker & Idempotency Key'],
    ['#distributed.sdp-observability', 'Melihat yang Rusak: Logs, Metrics & Tracing'],
    ['#distributed.sdp-lab-flash-sale', 'Lab Flash Sale: 12 Baris dalam Satu Sistem'],
    ['#distributed.sdp-lab-uji-beban', 'Lab Flash Sale: Uji Beban, Chaos & Diagnosis dengan Metrik'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
  }
  await page.goto('/#distributed.sdp-latihan-insiden');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Latihan Diagnosis: 15 Insiden dari Gejala ke Baris yang Tepat');
  // Soal tidak tampil di halaman materi; kartu latihan membuka flashcard.
  await expect(page.locator('.reading-content .qa-item')).toHaveCount(0);
  await page.locator('.practice-card').first().getByRole('link', { name: 'Buka flashcard' }).click();
  await expect(page).toHaveURL(/#latihan\.distributed\.sdp-latihan-insiden\/q-/);
  await expect(page.locator('.fc-card .qa-prompt pre').first()).toBeVisible();
  await page.getByRole('button', { name: /Balik kartu/ }).click();
  await expect(page.locator('.fc-back')).toContainText('Baris 6');
  await page.goto('/#distributed');
  await expect(page.getByText('System Design dalam 12 Baris', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('track AI Engineer: Roadmap 8 Tahap tampil tanpa error', async ({ page }) => {
  test.setTimeout(120_000); // membuka banyak halaman berurutan; default 30 detik terlalu mepet
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#llm.ai8-peta-8-tahap', 'Peta 8 Tahap AI Engineer & Cara Memakai Track Ini'],
    ['#llm.ai8-fondasi-kurs', 'Tahap 1 · Fondasi: API Kurs → Database dengan Decimal, Upsert & Retry'],
    ['#llm.ai8-llm-basics', 'Tahap 2 · LLM Basics: Token, Context Window, Sampling & Memilih Model'],
    ['#llm.ai8-api-tiga-provider', 'Tahap 3 · API Tiga Provider: Claude, OpenAI & Gemini untuk Triase Keluhan'],
    ['#llm.ai8-teknik-prompting', 'Tahap 3 · Teknik Prompting Terukur: Zero-shot, Few-shot & Chain-of-Thought'],
    ['#llm.ai8-context-engineering', 'Tahap 4 · Context Engineering: Memori, Ringkasan, Anggaran Token & Caching'],
    ['#llm.ai8-rag-sop-sitasi', 'Tahap 5 · Embeddings & RAG: Bot SOP Bank dengan Sitasi dan hit@k'],
    ['#llm.ai8-mcp-agent-bank', 'Tahap 6 · MCP & AI Agents: Server Layanan Bank dan Agen dengan Persetujuan'],
    ['#llm.ai8-eval-dashboard', 'Tahap 7 · Evals & Observability: Eval Bot SOP, LLM Judge, Kappa & Dashboard'],
    ['#llm.ai8-keamanan-llm', 'Tahap 8 · Keamanan LLM: OWASP Top 10, Prompt Injection & Pertahanan Berlapis'],
    ['#llm.ai8-red-team', 'Tahap 8 · Proyek Red Team: 20 Serangan, ASR Sebelum vs Sesudah Pertahanan'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
  }
  await page.goto('/#llm.ai8-rag-sop-sitasi');
  await expect(page.locator('.reading-content')).toContainText('hibrida  hit@1=87%');
  await page.goto('/#llm');
  await expect(page.getByText('AI Engineer: Roadmap 8 Tahap', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('track Tes HackerRank DANA tampil tanpa error dan soal pilihan ganda bisa dibuka', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string, boolean][] = [
    ['#interview.hr-dana-peta-tes', 'Tes HackerRank DANA: Format, Skor & Strategi Waktu', false],
    ['#interview.hr-dana-lead', 'Posisi SDE Lead (Backend): Ekspektasi, Tipe Soal Tambahan & Pembagian Waktu', false],
    ['#interview.hr-dana-cs', 'Section 1 · Computer Science Knowledge: Cheat Sheet & 22 Soal', false],
    ['#interview.hr-dana-api', 'Section 2 · API & Network: Cheat Sheet & 23 Soal', false],
    ['#interview.hr-dana-data', 'Section 3 · Data: SQL, Index, Transaksi, Cache & Queue (23 Soal)', true],
    ['#interview.hr-dana-programming', 'Section 4 · Programming: OOP, Design Pattern & Tebak Output 4 Bahasa (45 Soal)', false],
    ['#interview.hr-dana-coding-strategi', 'Coding: Strategi per Soal, Batas n, I/O Cepat & 16 Template Pola', true],
    ['#interview.hr-dana-wallet', 'Coding Bertahap: Layanan Wallet Phase 1 → Phase 2 (+ Versi Cepat)', true],
    ['#interview.hr-dana-rest-api', 'Coding REST API: Paginasi jsonmock, Parsing Uang & Template Java/Python', true],
    ['#interview.hr-dana-domain', 'Konteks DANA: Idempotency, Ledger, Konsistensi Saldo & Signature SNAP', true],
    ['#interview.hr-dana-code-review', 'Lead: Soal Code Review — PR Transfer Saldo dengan 11 Masalah', true],
    ['#interview.hr-dana-spring', 'Lead: Spring & Spring Boot — Jebakan @Transactional dan Soal Project Wallet API', true],
    ['#interview.hr-dana-desain-tertulis', 'Lead: Jawaban Desain Tertulis & Soal Situasional', true],
    ['#interview.hr-dana-simulasi', 'Simulasi Tes 120 Menit (Paket B): 20 Soal Baru + 2 Coding', true],
    ['#interview.hr-dana-rencana', 'Rencana Belajar 2 Hari / 1 Minggu & Checklist Hari-H', false],
  ];
  for (const [hash, title, adaKode] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content table').first()).toBeVisible();
    if (adaKode) await expect(page.locator('.reading-content pre').first()).toBeVisible();
  }

  // Flashcard: kode + opsi tampil dulu, jawaban baru muncul setelah kartu dibalik.
  // Tautan lama ke soal di modul diarahkan ke halaman latihan.
  await page.goto('/#interview.hr-dana-programming/q-HRD-PRG-10');
  await expect(page).toHaveURL(/#latihan\.interview\.hr-dana-programming\/q-HRD-PRG-10$/);
  const soal = page.locator('#q-HRD-PRG-10');
  await expect(soal.locator('.qa-prompt pre')).toContainText('Integer c = 128, d = 128;');
  await expect(soal.locator('.fc-options')).toContainText('true false');
  await expect(soal).not.toContainText('Jawaban B');
  await soal.getByRole('button', { name: /Balik kartu/ }).click();
  await expect(soal.locator('.fc-back')).toContainText('Jawaban B');
  await soal.getByRole('button', { name: /Paham/ }).click();
  await expect(page.locator('.fc-pos')).toContainText('Kartu');

  // Kuis berskor: jawab semua soal modul HR2, skor tersimpan dan tampil lagi setelah reload.
  await page.goto('/#interview.hr-dana-lead');
  await expect(page.locator('.reading-content .practice-card')).toContainText('4 soal latihan · 4 pilihan ganda');
  await page.locator('.practice-card').getByRole('link', { name: 'Kerjakan kuis' }).click();
  await expect(page).toHaveURL(/#latihan\.interview\.hr-dana-lead\/kuis$/);
  await page.getByRole('button', { name: 'Mulai kuis (4 soal)' }).click();
  let benar = 0;
  for (let i = 0; i < 4; i++) {
    await expect(page.locator('.quiz-bar')).toContainText(`Soal ${i + 1} dari 4`);
    await page.locator('.quiz-opt').first().click();
    await expect(page.locator('.quiz-feedback')).toBeVisible();
    if (await page.locator('.quiz-feedback.is-good').count()) benar++;
    await page.getByRole('button', { name: i < 3 ? 'Soal berikutnya →' : 'Lihat hasil' }).click();
  }
  await expect(page.locator('.quiz-score strong')).toHaveText(`${benar}/4`);
  await page.reload();
  await expect(page.locator('.quiz-stats')).toContainText(`${benar}/4`);
  await page.goto('/#interview.hr-dana-lead');
  await expect(page.locator('.practice-card')).toContainText(`kuis: ${benar}/4 benar`);

  // Kunci simulasi dihitung dari opsi yang sudah diacak: setiap sel berisi A–D.
  await page.goto('/#interview.hr-dana-simulasi');
  await page.getByText('Kunci jawaban pilihan ganda').click();
  const kunci = page.locator('.reading-content details[open] table').last();
  await expect(kunci).toContainText('SIM-16–20');
  await expect(kunci).not.toContainText('?');

  // Rubrik code review tersembunyi sampai dibuka.
  await page.goto('/#interview.hr-dana-code-review');
  await page.getByText('Rubrik: 11 temuan beserta bukti test').click();
  await expect(page.locator('.reading-content details[open] table').first()).toContainText('DuplicateKeyException');

  await page.goto('/#interview');
  await expect(page.getByText('Tes HackerRank DANA: SDE Lead (Backend)', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('review materi Java (ConcurrentHashMap, 5 API, Strategy, anotasi Spring Boot 4) tampil tanpa error', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#java.jc-concurrenthashmap', 'Java Inti: ConcurrentHashMap Mendalam — Cara Kerja, Operasi Atomik & 14 Soal Interview'],
    ['#java.java-lima-api-backend', 'Java Modern: 5 API Backend yang Sering Disalahpakai — CompletableFuture, ExecutorService, Stream, Files & HttpClient'],
    ['#java.strategy-pattern-produksi', 'Strategy Pattern di Produksi: Review Contoh Populer, BigDecimal, Registry & Spring'],
    ['#java.spring-anotasi-boot4', 'Cheat Sheet Anotasi Spring Boot 4.1 (Terverifikasi) & Koreksi Cheat Sheet Lama'],
    ['#java.spring-anotasi-lab', 'Lab Anotasi Spring Boot 4.1: Aplikasi Rekening yang Diuji dari Controller sampai Retry'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
  }
  await page.goto('/#java.spring-anotasi-boot4');
  await expect(page.locator('.reading-content')).toContainText('@MockitoBean');
  await page.goto('/#java.spring-dasar');
  await expect(page.locator('.reading-content')).toContainText('dihapus di Boot 4');
  expect(errors).toEqual([]);
});

test('materi SQL yang diperdalam dan track latihannya tampil tanpa error', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#sql.select-mengambil-data', 'SELECT: Mengambil Data'],
    ['#sql.window-function', 'Window Function'],
    ['#sql.sql-fd-kunci-kandidat', 'Functional Dependency & Kunci Kandidat'],
    ['#sql.sql-bcnf-4nf-5nf', 'BCNF, 4NF & 5NF'],
    ['#sql.sql-explain-biaya-query', 'EXPLAIN & Biaya Query'],
    ['#sql.sql-optimasi-join-query', 'Optimasi JOIN & Query'],
    ['#sql.transaksi-konkurensi', 'Transaksi & Konkurensi'],
    ['#sql.sql-database-besar', 'Database Besar: Partisi, Arsip, BRIN & Sharding'],
    ['#sql.sql-performa-produksi', 'Performa di Produksi: Pool, N+1 & Debug'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
    await expect(page.locator('.practice-card').first()).toBeVisible();
  }
  // rekaman dua sesi: satu kolom per sesi, dengan penanda langkah yang menunggu kunci
  await page.goto('/#sql.transaksi-konkurensi');
  const rekaman = page.locator('.reading-content table').filter({ hasText: 'Sesi B' }).filter({ hasText: 'menunggu kunci, lanjut setelah langkah' });
  await expect(rekaman.first()).toBeVisible();
  // solusi latihan dilipat, lalu menampilkan SQL dan hasilnya saat dibuka
  await page.goto('/#sql.sp-integrasi-bank');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Practice 20: Integrasi Perbankan (10 Soal Buatan Playbook)');
  const solusi = page.locator('.reading-content details').filter({ hasText: '20.4 Temukan rekening' });
  await expect(solusi.locator('pre').first()).toBeHidden();
  await solusi.locator('summary').first().click();
  await expect(solusi.locator('pre').first()).toContainText('RANGE BETWEEN INTERVAL');
  await expect(solusi.locator('table').first()).toContainText('TRF-06');
  // peta buku menuntun ke modul teorinya
  await page.goto('/#sql.sp-peta-buku');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Peta Buku & Daftar Koreksi');
  await page.locator('.reading-content table').getByRole('link', { name: 'Optimasi JOIN & Query' }).first().click();
  await expect(page).toHaveURL(/#sql\.sql-optimasi-join-query$/);
  await page.goto('/#sql');
  await expect(page.getByText('SQL Master Practice: 180 Soal Teruji', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('track Spring AI dan Vertex AI tampil tanpa error dan tanpa luapan', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#java.sai-chatclient', 'Spring AI (1/5): ChatClient, Prompt & Streaming'],
    ['#java.sai-terstruktur-tool', 'Spring AI (2/5): Structured Output & Tool Calling'],
    ['#java.sai-advisor-sesi', 'Spring AI (3/5): Advisor & Sesi Percakapan'],
    ['#java.sai-rag', 'Spring AI (4/5): RAG dengan Hak Akses'],
    ['#java.sai-mcp-produksi', 'Spring AI (5/5): MCP, Produksi & Migrasi'],
    ['#llm.vai-peta-fondasi', 'Vertex AI (1/6): Peta Layanan, Akses & Biaya'],
    ['#llm.vai-python-genai', 'Vertex AI (2/6): Gemini dengan Python'],
    ['#llm.vai-spring-gemini', 'Vertex AI (3/6): Gemini dengan Spring AI'],
    ['#llm.vai-rag-lintas-bahasa', 'Vertex AI (4/6): RAG Lintas Bahasa, Python Mengisi & Spring Menjawab'],
    ['#llm.vai-model-sendiri', 'Vertex AI (5/6): Model Fraud Sendiri, dari Latih sampai Endpoint'],
    ['#llm.vai-agen-produksi', 'Vertex AI (6/6): Agen dengan ADK & Siap Produksi'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
    await expect(page.locator('.reading-content table').first()).toBeVisible();
    await expect(page.locator('.practice-card').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `luapan di ${hash}`).toBe(true);
  }
  // modul lama menautkan ke bagian khas Spring AI
  await page.goto('/#llm.agent-human-approval');
  await page.locator('.reading-content').getByRole('link', { name: 'Persetujuan tool di Spring AI' }).click();
  await expect(page).toHaveURL(/#java\.sai-terstruktur-tool$/);
  // semua soal punya pilihan ganda, jadi kuisnya bisa dimulai
  await page.goto('/#llm.vai-peta-fondasi');
  await expect(page.locator('.practice-card')).toContainText('8 soal latihan · 8 pilihan ganda');
  await page.locator('.practice-card').getByRole('link', { name: 'Kerjakan kuis' }).click();
  await page.getByRole('button', { name: 'Mulai kuis (8 soal)' }).click();
  await page.locator('.quiz-opt').first().click();
  await expect(page.locator('.quiz-feedback')).toBeVisible();
  await page.goto('/#java');
  await expect(page.getByText('Spring AI', { exact: true }).first()).toBeVisible();
  await page.goto('/#llm');
  await expect(page.getByText('Vertex AI di Google Cloud (Python & Spring AI)', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('jalur AI Engineer dan pelajaran tambahan per bahasa tampil tanpa error', async ({ page }) => {
  test.setTimeout(120_000); // membuka banyak halaman berurutan; default 30 detik terlalu mepet
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lessons: [string, string][] = [
    ['#llm.aie-langgraph-memory-hitl', 'AI Engineer: LangGraph — Memory & Human-in-the-Loop'],
    ['#java.java-records-sealed-pattern', 'Java Modern: Records, Sealed Class & Pattern Matching'],
    ['#go.go-pgx-sqlc', 'Database Type-Safe: pgx, sqlc & Migrasi goose'],
    ['#js.node-event-loop', 'Node.js: Event Loop, Promise & Async Mendalam'],
    ['#python.py-fondasi-bahasa', 'Python: Fondasi Bahasa & Koleksi'],
    ['#rust.rust-ownership-borrowing', 'Rust: Ownership, Borrowing & Lifetime'],
    ['#flutter.dart3-records-patterns-sealed', 'Dart 3 Mendalam: Records, Patterns & Sealed Class'],
    ['#js.js-fungsi-closure', 'JavaScript: Fungsi, Scope & Closure'],
    ['#js.ts-setup-tipe-dasar', 'TypeScript: Setup, tsc & Tipe Dasar'],
    ['#rust.rust-closure-iterator', 'Rust: Closure & Iterator Mendalam'],
    ['#python.py-pytest-mendalam', 'Python: pytest Mendalam'],
    ['#kotlin.kt-setup-dasar', 'Kotlin: Setup & Sintaks Dasar'],
    ['#csharp.cs-setup-dasar', 'C#: Setup .NET & Dasar Bahasa'],
    ['#tools.git-konsep-dasar', 'Git: Konsep Dasar & Commit yang Baik'],
    ['#js.css-flexbox-grid', 'CSS: Layout dengan Flexbox & Grid'],
    ['#web.sec-injection', 'Injection: SQL, Command & Path Traversal'],
    ['#interview.sd-rate-limiter', 'Studi Kasus: Design Rate Limiter'],
    ['#jalur.cs-clean-code-refactoring', 'Clean Code & Refactoring'],
    ['#java.jc-concurrency-klasik', 'Java Inti: Concurrency Klasik & Java Memory Model'],
    ['#java.dsa-heap-priority-queue', 'Heap & Priority Queue'],
    ['#python.pyf-setup-variabel-string', 'Python Dasar: Setup, REPL, Variabel, Angka & String'],
    ['#js.jsa-ts-conditional-infer', 'TypeScript: Conditional Types, infer & Utility Type Sendiri'],
    ['#js.jse-vue-dasar', 'Vue 3 Dasar: SFC, Composition API & Template'],
    ['#rust.rsp-async-mendalam', 'Rust: Async Mendalam — Future, Pin, Runtime Tokio & Cancellation'],
    ['#go.gox-pola-concurrency', 'Pola Concurrency: Pipeline, Fan-out/Fan-in, Worker Pool Berbatas & Rate Limiting'],
    ['#cpp.cpp-smart-pointer-move', 'C++: Smart Pointer & Move Semantics'],
    ['#php.lv-eloquent', 'Laravel: Eloquent, Migration, Relasi & Factory'],
    ['#swift.sw-swiftui-state', 'SwiftUI: State, Data Flow & Navigasi'],
    ['#kotlin.kt-ktor-server', 'Kotlin: Ktor Server — Routing, Plugin & JWT'],
    ['#csharp.cs-signalr-realtime', 'ASP.NET Core: Realtime dengan SignalR'],
    ['#flutter.dart-async-stream-isolate', 'Async Dart Mendalam: Future, Stream & Isolate'],
  ];
  for (const [hash, title] of lessons) {
    await page.goto('/' + hash);
    await expect(page.locator('.reader-sheet h1')).toHaveText(title);
    await expect(page.locator('.reading-content pre').first()).toBeVisible();
  }
  await page.goto('/#python');
  await expect(page.getByText('Python Inti', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Python Dasar', { exact: true }).first()).toBeVisible();
  await page.goto('/#interview.iv-go');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Interview Go');
  await expect(page.locator('.practice-card').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('jalur belajar: rute per tujuan menautkan ke modul bahasa', async ({ page }) => {
  await page.goto('/#jalur.jalur-per-tujuan');
  await expect(page.locator('.reader-sheet h1')).toHaveText('Jalur per Tujuan Karier');
  await page.getByRole('tab', { name: 'Enterprise (.NET)' }).click();
  await page.getByRole('link', { name: 'Minimal API', exact: true }).click();
  await expect(page).toHaveURL(/#csharp\.cs-aspnet-minimal-api$/);
  await expect(page.locator('.reading-content pre').first()).toBeVisible();
  await page.goto('/#jalur.jalur-fase-1-java-backend');
  await page.getByRole('link', { name: 'Git: Konsep Dasar', exact: true }).click();
  await expect(page).toHaveURL(/#tools\.git-konsep-dasar$/);
});

test('progres dapat diekspor, direset, lalu diimpor kembali', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Di ponsel sidebar berupa laci tertutup; alur yang sama diuji di desktop.');
  await page.goto('/#tools.git-konsep-dasar');
  await page.getByRole('button', { name: 'Tandai modul ini selesai' }).click();
  const rail = page.locator('.rail');
  const [download] = await Promise.all([page.waitForEvent('download'), rail.getByRole('button', { name: 'Ekspor', exact: true }).click()]);
  expect(download.suggestedFilename()).toMatch(/^playbook-progres-\d{4}-\d{2}-\d{2}\.json$/);
  const backup = testInfo.outputPath('progres.json');
  await download.saveAs(backup);

  await rail.getByRole('button', { name: 'Reset progres' }).click();
  await rail.getByRole('button', { name: 'Ya, reset' }).click();
  await expect(page.locator('.done-btn')).toHaveAttribute('aria-pressed', 'false');

  await rail.getByLabel('Pilih file cadangan progres').setInputFiles(backup);
  await expect(rail.getByRole('status')).toHaveText(/Dipulihkan: 1 modul/);
  await expect(page.locator('.done-btn')).toHaveAttribute('aria-pressed', 'true');

  await rail.getByLabel('Pilih file cadangan progres').setInputFiles({ name: 'salah.json', mimeType: 'application/json', buffer: Buffer.from('{"done":{}}') });
  await expect(rail.getByRole('status')).toHaveText('File ini bukan cadangan progres Backend Playbook.');
});

test('beranda, filter kurikulum, navigasi, dan progres tersimpan', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.c-card')).toHaveCount(23);
  await page.getByRole('searchbox', { name: 'Cari kurikulum', exact: true }).fill('Rust');
  const rust = page.locator('.c-card').filter({ has: page.getByRole('heading', { name: 'Rust', exact: true }) });
  await expect(rust).toBeVisible();
  await rust.locator('.c-card-cta').click();
  await expect(page.locator('.reader-sheet h1')).toBeVisible();
  await page.getByRole('button', { name: 'Tandai modul ini selesai' }).click();
  await page.reload();
  await expect(page.locator('.done-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/');
  await page.getByRole('button', { name: 'Sedang dipelajari', exact: true }).click();
  await expect(page.locator('.c-card')).toHaveCount(1);
  await expect(page.locator('.c-card h3')).toHaveText('Rust');
});

test('tautan daftar isi dapat dibuka ulang dan navigasi browser bekerja', async ({ page }) => {
  await page.goto('/#java.persiapan-tools-mindset');
  const details = page.locator('.contents');
  if (!await details.evaluate((el: HTMLDetailsElement) => el.open)) await details.locator('summary').click();
  const section = page.getByRole('link', { name: 'Struktur proyek Maven (wajib hafal)', exact: true });
  await section.click();
  await expect(page).toHaveURL(/\/section-\d+$/);
  const id = new URL(page.url()).hash.split('/')[1];
  await expect(page.locator(`#${id}`)).toBeInViewport();
  await page.reload();
  await expect(page.locator(`#${id}`)).toBeInViewport();
  await page.locator('.reader-back').click();
  await expect(page).toHaveURL(/#java$/);
  await page.goBack();
  await expect(page.locator(`#${id}`)).toBeInViewport();
});

test('ukuran teks, mode fokus, tema, dan tata letak tanpa luapan', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#java.persiapan-tools-mindset');
  await page.getByRole('combobox', { name: 'Ukuran teks materi' }).selectOption('large');
  await expect(page.locator('.reading-content')).toHaveCSS('font-size', '20px');
  await page.getByRole('button', { name: 'Mode fokus', exact: true }).click();
  await expect(page.locator('.rail')).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Keluar fokus' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('combobox', { name: 'Ukuran teks materi' })).toHaveValue('large');
  await page.getByRole('button', { name: 'Keluar fokus' }).click();
  await page.getByRole('button', { name: /Tema: sistem/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: /Tema: terang/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('kode panjang di tabel patah di tempat wajar, tidak di tengah nama', async ({ page }) => {
  await page.goto('/#java.spring-anotasi-boot4');
  // Titik putus (<wbr>) tidak boleh mengubah teks yang terbaca atau tersalin.
  const name = 'org.springframework.boot.persistence.autoconfigure.EntityScan';
  await expect(page.locator('.b-table .ic').filter({ hasText: name })).toHaveText(name);
  const cut = await page.locator('.b-table .ic').evaluateAll((codes) => codes.flatMap((code) => [...code.childNodes].flatMap((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return [];
    return [...node.textContent!.matchAll(/\w+/g)].filter((word) => {
      const range = document.createRange();
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
    }).map((word) => word[0]);
  })));
  expect(cut).toEqual([]);
});

test('pencarian menuju pertanyaan, dapat dimuat ulang, dan ditutup dengan keyboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cari materi', exact: true }).click();
  await page.getByRole('combobox', { name: 'Kata kunci pencarian' }).fill('J-01');
  const result = page.getByRole('option').filter({ has: page.locator('.sr-kind', { hasText: 'Pertanyaan' }) }).first();
  await expect(result).toBeVisible();
  await result.getByRole('button').click();
  await expect(page).toHaveURL(/#latihan\.[a-z]+\.[a-z0-9-]+\/q-J-01$/);
  await expect(page.locator('#q-J-01.fc-card')).toBeVisible();
  await page.reload();
  await expect(page.locator('#q-J-01.fc-card')).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('tautan kurikulum lama diarahkan ke modul baru', async ({ page }) => {
  await page.goto('/#ai.data-infrastructure');
  await expect(page).toHaveURL(/#llm\.hacktiv8-data-infrastructure$/);
  await expect(page.locator('.reader-sheet h1')).toBeVisible();
});

test('gambar materi dapat diperbesar dan ditutup', async ({ page }) => {
  await page.goto('/#llm.program');
  await page.getByRole('button', { name: /Perbesar gambar:/ }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Unduh gambar' })).toBeVisible();
  await page.getByRole('button', { name: 'Tutup gambar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('progres dari kurikulum lama tetap tersedia', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('playbook:v1', JSON.stringify({ done: { 'ai.data-infrastructure': true }, qa: {}, checks: {}, theme: 'dark', last: { cid: 'ai', mid: 'data-infrastructure' } })));
  await page.goto('/#ai.data-infrastructure');
  await expect(page.locator('.done-btn')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/');
  await expect(page.locator('.resume')).toHaveAttribute('href', '#llm.hacktiv8-data-infrastructure');
});

test('sidebar ponsel membuka dan menutup setelah memilih materi', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile');
  await page.goto('/');
  await page.getByRole('button', { name: 'Buka menu', exact: true }).click();
  await expect(page.locator('.app')).toHaveClass(/drawer-open/);
  await page.locator('.rail-c-head a').filter({ hasText: 'Go' }).click();
  await expect(page).toHaveURL(/#go$/);
  await expect(page.locator('.app')).not.toHaveClass(/drawer-open/);
  // Tombol Kembali mengganti halaman; laci yang masih terbuka tidak boleh menutupinya.
  await page.getByRole('button', { name: 'Buka menu', exact: true }).click();
  await expect(page.locator('.app')).toHaveClass(/drawer-open/);
  await page.goBack();
  await expect(page.locator('.hero')).toBeVisible();
  await expect(page.locator('.app')).not.toHaveClass(/drawer-open/);
  await expect(page.getByRole('button', { name: 'Buka menu', exact: true })).toBeVisible();
});
