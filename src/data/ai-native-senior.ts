import { callout, code, heading, paragraph, practice, references, table } from './lesson-kit';
import { aiNativeSource, cekPemahaman, list, type ModulAin, soal, steps, TRACK_AIN } from './ai-native-kit';

/*
 * Track "Senior AI Native Software Engineer" (AN1 … AN4 di berkas ini, AN5 … AN8 di ai-native-senior-2.ts).
 * Kode diambil dari labs/ai-native dan diuji: saas-hse 40 test (node --test), langgraph-tools 25 test (pytest).
 * Blok kode yang ditandai CODE diisi dari berkas lab oleh skrip inline, jadi isinya identik dengan berkas yang diuji.
 */

const base = { track: TRACK_AIN, source: aiNativeSource };

/* ───────────── AN1. Peta JD & rencana H-1 ───────────── */

const petaJd: ModulAin = {
  ...base,
  id: 'ain-peta-jd',
  title: 'Peta JD Senior AI Native Software Engineer: Apa yang Diuji & Rencana H-1',
  summary: 'Empat requirement dan dua nice-to-have diterjemahkan menjadi sinyal yang dicari interviewer, bukti yang perlu kamu bawa, peta materi (baru vs yang sudah ada di playbook), rencana belajar satu hari, pitch 60 detik, dan pertanyaan balik dalam bahasa Inggris.',
  duration: '30 menit', level: 'Easy',
  blocks: [
    paragraph('JD ini mencari **senior engineer (sekitar 6+ tahun) yang sudah mengirim software produksi dengan AI coding agent**, tidak sekadar memakai autocomplete. Nice-to-have-nya (Claude Code, .NET, Vue, PostgreSQL, AWS, sektor risk/HSE/resources) mengarah ke produk SaaS multi-tenant untuk perusahaan tambang, migas, atau konstruksi. JD berbahasa Inggris, jadi siapkan jawaban lisan dalam bahasa Inggris; setiap modul di track ini punya contoh kalimatnya.'),
    heading('Dari requirement ke sinyal yang dicari'),
    table(['Requirement', 'Yang sebenarnya diuji', 'Bukti yang kamu bawa', 'Modul'], [
      ['Delivered real production software with AI coding agents', 'Alur end-to-end dari tiket sampai produksi, bukan daftar tool. Bagaimana kamu memberi konteks, memverifikasi, dan menanggung hasilnya.', 'Satu cerita STAR lengkap: fitur, cara kerja dengan agent, test, review, rollout, angka (lead time, defect, ukuran PR).', '[AN2](#interview.ain-claude-code-produksi)'],
      ['Precise with agents, sceptical of their output, knows when to write by hand', 'Spesifikasi tugas yang tajam, kebiasaan verifikasi, contoh kesalahan agent yang kamu tangkap, dan batas yang kamu pegang.', 'Contoh PR agent yang kamu tolak atau perbaiki; aturan pribadi kapan menulis sendiri.', '[AN3](#interview.ain-presisi-skeptis)'],
      ['Modern cloud SPA + API, multi-tenant SaaS, tests as part of the feature', 'Isolasi tenant berlapis, auth SPA, pilihan deployment, dan definisi selesai yang memuat test.', 'Cara kamu mencegah kebocoran antar-tenant; contoh test lintas tenant; arsitektur yang pernah kamu jalankan.', '[AN4](#interview.ain-multi-tenant-postgres), [AN5](#interview.ain-spa-api-cloud)'],
      ['Agency in solutioning; talking over paperwork; works within and improves the process', 'Mampu menyodorkan opsi + trade-off + rekomendasi, lalu menggerakkan keputusan lewat percakapan; memperbaiki proses dengan eksperimen kecil.', 'Satu keputusan teknis yang kamu dorong; satu perbaikan proses yang terukur.', '[AN7](#interview.ain-solutioning)'],
      ['Nice: Claude Code, .NET, Vue, PostgreSQL, AWS', 'Seberapa cepat kamu produktif di stack mereka.', 'Konfigurasi Claude Code yang pernah kamu pakai; padanan Java/Spring → .NET.', '[AN2](#interview.ain-claude-code-produksi), [AN5](#interview.ain-spa-api-cloud)'],
      ['Nice: risk, HSE, resources sector', 'Paham bahasa pengguna: insiden, CAPA, matriks risiko, izin kerja.', 'Istilah domain dan contoh fitur yang relevan.', '[AN6](#interview.ain-domain-hse)'],
    ]),
    callout('warn', 'Jujur soal stack yang belum pernah dipakai', 'Jika .NET atau Vue belum pernah kamu pakai di produksi, katakan begitu, lalu jembatani: padanannya di stack yang kamu kuasai, cara kamu ramp-up (membaca kode yang ada, meminta agent menjelaskan, membuktikan pemahaman dengan test), dan contoh saat kamu pernah pindah stack. Klaim yang runtuh di pertanyaan lanjutan lebih merugikan daripada pengakuan yang disusul rencana.'),
    heading('Peta materi: baru vs sudah ada'),
    paragraph('Track ini hanya berisi bagian yang belum ada di playbook. Untuk dasar-dasarnya, pakai modul yang sudah ada:'),
    list([
      'Agent & LLM: [Tool Calling: Desain Tool, Loop Produksi & Keamanan](#llm.agent-tool-calling), [Human Approval](#llm.agent-human-approval), [Evaluasi Agent](#llm.agent-evaluasi), [MCP & AI Agents](#llm.ai8-mcp-agent-bank), [Keamanan LLM: OWASP & Prompt Injection](#llm.ai8-keamanan-llm), dan modul baru [Tool Calling Mendalam: LangChain v1 & LangGraph](#llm.aie-tool-calling-langgraph).',
      '.NET: [EF Core & PostgreSQL](#csharp.cs-ef-core), [Middleware, JWT & Authorization](#csharp.cs-auth-middleware), [Testing dengan xUnit & WebApplicationFactory](#csharp.cs-testing-xunit), [Docker, Health Check & OpenTelemetry](#csharp.cs-deploy-docker).',
      'Vue: [Vue 3 Dasar](#js.jse-vue-dasar), [Pinia & Vue Router](#js.jse-vue-pinia-router).',
      'Keamanan web: [Autentikasi: Session, JWT & OAuth](#web.sec-autentikasi), [Otorisasi: IDOR, RBAC/ABAC & Multi-Tenant](#web.sec-otorisasi).',
      'Interview umum: [Strategi Interview & Behavioral](#interview.iv-strategi-behavioral), [System Design: Kerangka 45 Menit](#interview.sd-kerangka-estimasi).',
    ]),
    heading('Rencana H-1 (sekitar 7 jam)'),
    table(['Blok', 'Fokus', 'Output yang harus ada di akhir blok'], [
      ['60 menit', '[AN2](#interview.ain-claude-code-produksi) Claude Code di produksi', 'Jawaban lisan 2 menit "how I work with agents", dihafal strukturnya, bukan kalimatnya.'],
      ['60 menit', '[AN3](#interview.ain-presisi-skeptis) presisi & skeptis; jalankan `npm test` dan `npm run mutasi`', 'Satu cerita "agent was wrong" versi kamu sendiri + daftar kapan menulis manual.'],
      ['75 menit', '[AN4](#interview.ain-multi-tenant-postgres) multi-tenant & RLS; baca `test/rls.test.ts`', 'Bisa menggambar isolasi berlapis dan menyebut 5 jebakan RLS tanpa melihat catatan.'],
      ['45 menit', '[AN5](#interview.ain-spa-api-cloud) SPA + API + AWS + peta Java → .NET', 'Diagram arsitektur 6 kotak dan alasan memilih Fargate atau Lambda.'],
      ['30 menit', '[AN6](#interview.ain-domain-hse) istilah risk & HSE', 'Bisa menjelaskan hazard vs risk, CAPA, LTIFR/TRIFR, hierarki kontrol.'],
      ['45 menit', '[AN7](#interview.ain-solutioning) solutioning + 3 cerita STAR', 'Tiga cerita: keputusan teknis, kesalahan agent, perbaikan proses.'],
      ['30 menit', '[Tool Calling LangChain & LangGraph](#llm.aie-tool-calling-langgraph)', 'Bisa menjelaskan ToolRuntime, ToolNode, error handling, dan approval.'],
      ['60 menit', '[AN8](#interview.ain-simulasi) simulasi, jawab keras-keras', 'Rekam 5 jawaban, dengarkan ulang, perbaiki yang lebih dari 2 menit.'],
    ]),
    heading('Pitch 60 detik (isi bagian dalam kurung)'),
    code('Pitch pembuka (English)', `I'm a senior engineer with [N] years building backend-heavy products, most recently [domain/company type].
For the last [period] my main way of working has been with AI coding agents, mostly Claude Code:
I plan with the agent, write or approve the tests first, let it implement in small steps,
and I review every diff as if it came from a new team member.
The result I'm proudest of is [feature], where [measurable outcome].
I'm careful about where agents are weak: security boundaries like tenant isolation,
concurrency, and data migrations, which I still design and often write by hand.
I'm interested in this role because [reason tied to their product: safety/risk software has real-world consequences].`, 'text'),
    heading('Pertanyaan balik untuk interviewer'),
    list([
      '"How does the team use AI coding agents today? Are there shared conventions such as a CLAUDE.md, hooks, or review rules?"',
      '"What does done mean for a feature here: tests, observability, documentation, feature flags?"',
      '"How is tenant isolation enforced: in the application layer, in the database with row-level security, or with separate databases?"',
      '"What caused the most painful production incident in the last six months, and what changed afterwards?"',
      '"How do you measure whether AI tooling is actually improving delivery?"',
      '"Who are the end users in the field, and do they need offline capture?"',
    ]),
    ...cekPemahaman(
      soal('AIN-01', 'Requirement "delivered real production software with AI coding agents": bukti apa yang paling meyakinkan?',
        'Cerita end-to-end dengan artefak dan angka: tiket → rencana bersama agent → test → implementasi bertahap → review → deploy → hasil di produksi, termasuk momen agent salah dan cara kamu menangkapnya. Daftar tool atau "saya sering pakai Copilot" tidak membuktikan apa pun tentang hasil di produksi.'),
      soal('AIN-02', 'Kamu belum pernah memakai .NET di produksi. Bagaimana menjawab jujur tetapi tetap kuat?',
        'Akui terus terang, lalu jembatani: padanan konsepnya di stack yang kamu kuasai (Spring Boot → ASP.NET Core, JPA → EF Core, JUnit → xUnit), rencana ramp-up yang konkret (membaca kode yang ada, meminta agent menjelaskan modul, membuktikan pemahaman lewat test), dan contoh nyata saat kamu pernah cepat produktif di stack baru.'),
      soal('AIN-03', 'Apa arti "prefers talking with people to paperwork" dalam praktik engineering?',
        'Ambiguitas diselesaikan lewat percakapan singkat (panggilan 15 menit, pairing, demo), bukan rantai dokumen panjang. Hasil keputusannya tetap dicatat ringkas di tiket atau PR. Ini bukan alasan untuk tidak mendokumentasikan sama sekali.'),
      soal('AIN-04', 'Pertanyaan balik seperti apa yang paling berguna di akhir interview?',
        'Pertanyaan yang membuka cara kerja nyata tim: guardrail untuk AI agent, definisi selesai, cara isolasi tenant ditegakkan, sumber insiden terbesar, dan cara mengukur dampak tooling. Hindari pertanyaan yang jawabannya ada di website perusahaan.'),
    ),
    ...practice('ain-peta-jd', [
      'Tabel requirement → bukti diisi dengan cerita milikmu sendiri.',
      'Pitch 60 detik diucapkan tanpa membaca, durasi 50–70 detik.',
      'Tiga pertanyaan balik dipilih sesuai informasi yang benar-benar ingin kamu ketahui.',
    ]),
  ],
};

/* ───────────── AN2. Claude Code di produksi ───────────── */

const claudeCode: ModulAin = {
  ...base,
  id: 'ain-claude-code-produksi',
  title: 'Claude Code di Produksi: Alur Kerja, CLAUDE.md, Permission, Hooks, Subagent & CI',
  summary: 'Loop explore → plan → test → implement → verify → review; konteks proyek lewat CLAUDE.md, rules, dan skill; guardrail lewat permission dan hooks yang teruji; subagent untuk investigasi dan review; mode headless di CI; worktree untuk sesi paralel; cara mengukur dampak dan menjawab "how do you use AI agents".',
  duration: '90 menit', level: 'Med',
  blocks: [
    paragraph('AI native bukan berarti membiarkan agent menulis segalanya. Agent seperti Claude Code membaca repo, menjalankan perintah, dan mengubah berkas, sehingga kualitas hasilnya ditentukan oleh tiga hal yang kamu kendalikan. Dokumentasi best practices Claude Code merangkumnya: "tell Claude what it can\'t see, give it a check to run, and enforce the rules that can\'t have exceptions." Bagian terpentingnya adalah cek yang bisa dijalankan agent sendiri: "Give Claude something it can run that comes back pass or fail."'),
    table(['Yang kamu kendalikan', 'Alatnya di Claude Code', 'Contoh di lab'], [
      ['Konteks yang tidak terlihat dari kode', 'CLAUDE.md, `.claude/rules/`, skill', '`contoh-claude/CLAUDE.contoh.md`, skill `fitur-tenant`'],
      ['Cek yang bisa dijalankan', 'Perintah test/lint yang diizinkan, subagent peninjau', '`npm test` (40 test), subagent `peninjau-tenant`'],
      ['Aturan tanpa pengecualian', 'Permission deny/ask/allow, hooks', '`settings.json`, hook `lindungi-berkas` dan `cek-test-dilemahkan`'],
    ]),
    heading('Loop kerja per fitur'),
    steps([
      { title: 'Explore di plan mode', text: 'Masuk plan mode dengan Shift+Tab sampai status menunjukkan plan mode, atau jalankan `claude --permission-mode plan`. Di mode ini Claude membaca dan mengusulkan rencana tanpa mengubah berkas. Minta ia meringkas pola yang sudah ada ("read the incident endpoints and summarize the pattern for validation, tenant scoping and tests") lalu koreksi asumsinya.' },
      { title: 'Rencana yang bisa kamu tolak', text: 'Minta daftar berkas yang akan diubah, test yang akan ditambah, dan risikonya. Rencana adalah titik termurah untuk membetulkan arah. Untuk perubahan besar, tulis brief singkat (lihat AN3).' },
      { title: 'Test lebih dulu', text: 'Test ditulis atau disetujui sebelum implementasi, termasuk kasus lintas tenant. Jalankan dan pastikan merah. Test yang sudah disetujui adalah kontrak; agent tidak boleh mengubahnya supaya hijau.' },
      { title: 'Implementasi kecil-kecil', text: 'Satu langkah, jalankan test, commit. Jika arahnya salah, `/rewind` atau Esc dua kali memulihkan kode dan/atau percakapan. Checkpoint hanya mencakup berkas yang diubah lewat tool file Claude; perubahan lewat Bash tidak ikut dipulihkan, jadi git tetap jaring pengamanmu.' },
      { title: 'Verifikasi dengan bukti', text: 'Minta bukti, bukan klaim: perintah yang dijalankan dan ringkasan output-nya. Jalankan sendiri test, lint, dan type check sebelum menganggap selesai.' },
      { title: 'Review seperti PR rekan baru', text: 'Baca diff berkas per berkas. Minta subagent peninjau mencari masalah spesifik (isolasi tenant, keamanan), lalu buka PR biasa untuk reviewer manusia. Kamu yang menanggung kode itu, bukan agent.' },
    ]),
    callout('tip', 'Jaga konteks tetap fokus', 'Pakai `/clear` di antara tugas yang tidak berhubungan; konteks yang fokus memberi jawaban lebih baik dan lebih murah. Untuk sesi panjang, `/compact` bisa diberi instruksi apa yang harus dipertahankan, misalnya `/compact keep the API changes and the test commands`.'),
    heading('CLAUDE.md: konteks yang tidak terlihat dari kode'),
    paragraph('CLAUDE.md proyek (`./CLAUDE.md` atau `./.claude/CLAUDE.md`) dimuat saat sesi dimulai dan masuk version control. Preferensi pribadi taruh di `CLAUDE.local.md` (masukkan ke `.gitignore`). CLAUDE.md di subfolder dimuat saat Claude membaca atau mengubah berkas di subfolder itu. Berkas lain bisa diimpor dengan `@path/ke/berkas` (rekursif sampai empat lompatan), dan aturan per area bisa ditaruh di `.claude/rules/` dengan frontmatter `paths:` supaya hanya dimuat untuk berkas yang cocok. Dokumentasi menyarankan di bawah 200 baris per berkas. `/init` membuat draf awal.'),
    code('saas-hse/contoh-claude/CLAUDE.contoh.md', `# HSE Cloud: catatan untuk agent

## Perintah
- Backend: \`dotnet build\`, \`dotnet test\` (integration test memakai Testcontainers PostgreSQL, butuh Docker)
- Frontend: \`npm --prefix web run lint\`, \`npm --prefix web run test\` (Vitest), \`npm --prefix web run e2e\` (Playwright)
- Migrasi baru: \`dotnet ef migrations add <Nama> -p src/Hse.Infrastructure\`

## Peta kode
- \`src/Hse.Api\`: ASP.NET Core minimal API, satu folder per fitur
- \`src/Hse.Infrastructure\`: EF Core, migrasi, policy RLS
- \`web/\`: Vue 3 + Pinia + Vue Router; klien API di \`web/src/api/\` hasil generate dari OpenAPI, jangan diedit manual

## Aturan yang tidak boleh dilanggar
- Tenant hanya dari klaim token. Tidak pernah dari body, query string, atau header.
- Semua akses data lewat \`TenantDbContext\`. Jangan matikan filter tenant (\`IgnoreQueryFilters\`) di kode fitur.
- Setiap endpoint baru wajib punya test lintas tenant: tenant B mendapat 404 untuk data tenant A.
- Jangan ubah migrasi yang sudah ada; buat migrasi baru.
- Laporan insiden bisa memuat data cedera dan medis: jangan log body request.

## Cara bekerja
- Mulai dengan rencana singkat (berkas yang diubah, test yang ditambah). Untuk perubahan lebih dari tiga berkas, tunggu persetujuan.
- Tulis test yang gagal dulu, jalankan, baru implementasi. Jangan mengubah test supaya hijau.
- Selesai berarti \`dotnet test\` dan \`npm --prefix web run test\` hijau; tempel perintah dan ringkasan output.
- Jangan menambah dependensi baru tanpa bertanya.`, 'text'),
    table(['Masukkan ke CLAUDE.md', 'Jangan masukkan'], [
      ['Perintah build, test, lint yang tepat', 'Aturan gaya yang sudah ditegakkan formatter atau linter'],
      ['Invariant yang tidak boleh dilanggar (isolasi tenant, data medis)', 'Dokumentasi panjang; rujuk atau impor bila perlu'],
      ['Peta kode singkat dan pola yang harus diikuti', 'Rahasia, URL produksi, kredensial'],
      ['Definisi selesai dan cara memverifikasi', 'Instruksi sekali pakai untuk satu tugas'],
    ]),
    heading('Permission dan mode: siapa boleh apa'),
    paragraph('Aturan permission ditulis `Tool` atau `Tool(specifier)`, misalnya `Bash(npm run test *)`, `Read(./.env)`, atau `WebFetch(domain:example.com)`. Urutan evaluasinya **deny → ask → allow**, dan kecocokan pertama yang menentukan; deny di level mana pun mengalahkan allow. Berkas settings: `~/.claude/settings.json` (user), `.claude/settings.json` (proyek, dibagi ke tim), `.claude/settings.local.json` (lokal), ditambah managed settings dari organisasi yang paling tinggi prioritasnya.'),
    code('saas-hse/contoh-claude/settings.json', `{
  "permissions": {
    "allow": [
      "Bash(dotnet build)",
      "Bash(dotnet build *)",
      "Bash(dotnet test)",
      "Bash(dotnet test *)",
      "Bash(npm --prefix web run *)",
      "Bash(git diff *)",
      "Bash(git status)"
    ],
    "ask": [
      "Bash(git push *)",
      "Bash(dotnet ef database update *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Bash(aws *)",
      "Bash(psql *)"
    ]
  },
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "node \\"$CLAUDE_PROJECT_DIR/.claude/hooks/lindungi-berkas.mjs\\"", "timeout": 10 }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "node \\"$CLAUDE_PROJECT_DIR/.claude/hooks/cek-test-dilemahkan.mjs\\"", "timeout": 10 }
        ]
      }
    ]
  }
}`, 'json'),
    table(['Mode (`--permission-mode`)', 'Perilaku', 'Kapan dipakai'], [
      ['`manual` (alias `default`)', 'Bertanya sebelum sebagian besar edit, perintah shell, dan akses jaringan', 'Kode asing, perubahan berisiko'],
      ['`plan`', 'Membaca dan merencanakan, tidak mengubah berkas sumber', 'Awal setiap fitur, investigasi'],
      ['`acceptEdits`', 'Edit berkas dan perintah filesystem umum di folder kerja diterima otomatis', 'Implementasi setelah rencana disetujui'],
      ['`auto`', 'Tanpa prompt rutin; classifier memeriksa aksi sebelum perintah shell dan akses jaringan dijalankan', 'Tugas panjang dengan guardrail yang matang'],
      ['`dontAsk`', 'Semua yang biasanya memicu prompt otomatis ditolak; tool yang sudah diizinkan tetap jalan', 'Otomasi yang hanya boleh memakai daftar allow'],
      ['`bypassPermissions`', 'Melewati prompt (kecuali aksi yang tidak pernah disetujui otomatis)', 'Hanya di sandbox sekali pakai, tidak di laptop dengan akses produksi'],
    ]),
    list([
      'Aturan `Read(...)` dan `Edit(...)` mengatur tool file bawaan Claude. Perintah shell seperti `cat .env` adalah jalur lain, jadi tutup juga di aturan Bash atau dengan sandbox, dan jangan simpan kredensial produksi di mesin pengembang.',
      'Nilai `defaultMode` `auto` dan `bypassPermissions` tidak dihormati bila datang dari settings proyek atau lokal, sehingga repo tidak bisa diam-diam menaikkan hak agent.',
      'Agent tidak perlu akses produksi. Pada contoh di atas `aws` dan `psql` ditolak; akses data produksi lewat jalur yang diaudit.',
    ]),
    heading('Hooks: aturan yang tidak boleh punya pengecualian'),
    paragraph('Hook adalah perintah yang dijalankan Claude Code pada event tertentu dan menerima JSON di stdin (`session_id`, `cwd`, `hook_event_name`, `tool_name`, `tool_input`, dan lainnya). Untuk tool Edit, `tool_input` berisi `file_path`, `old_string`, `new_string`; untuk Write berisi `file_path` dan `content`. Arti exit code:'),
    table(['Exit code', 'PreToolUse', 'PostToolUse'], [
      ['0', 'Lanjut. JSON di stdout bisa memberi keputusan, misalnya `{"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": "..."}}`', 'Lanjut'],
      ['2', 'Tool call **diblokir**; stderr dikirim ke Claude sebagai alasan', 'Tool sudah jalan, tidak bisa dibatalkan; stderr dikirim ke Claude supaya ia memperbaiki'],
      ['Lainnya (mis. 1)', 'Error non-blocking: aksi tetap jalan', 'Error non-blocking'],
    ]),
    callout('warn', 'Exit 1 tidak menegakkan apa pun', 'Dokumentasi hooks menegaskan: untuk menegakkan kebijakan pakai `exit 2`. Hook yang keluar dengan 1 hanya memunculkan pesan error, lalu edit tetap terjadi. Hook yang exit 2 memblokir sebelum aturan permission dievaluasi, sedangkan keputusan "allow" dari hook tidak bisa mengalahkan aturan deny atau ask.'),
    code('saas-hse/contoh-claude/hooks/lindungi-berkas.mjs', `#!/usr/bin/env node
// PreToolUse (matcher "Edit|Write"): tolak perubahan pada berkas yang tidak boleh disentuh agent.
// Exit 2 = tool call diblokir dan isi stderr dikirim ke Claude sebagai alasan.
import { existsSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { text } from 'node:stream/consumers';

const masukan = JSON.parse(await text(process.stdin));
const proyek = process.env.CLAUDE_PROJECT_DIR ?? masukan.cwd;
const target = resolve(proyek, masukan.tool_input?.file_path ?? '');
const rel = relative(proyek, target).replaceAll('\\\\', '/');

const alasan =
  rel.startsWith('..') || isAbsolute(rel) ? 'di luar folder proyek' :
  /(^|\\/)\\.env($|\\.(?!example$))/.test(rel) ? 'berkas .env berisi rahasia; minta manusia yang mengubahnya' :
  /\\.(pem|key|pfx)$/.test(rel) ? 'kunci privat tidak boleh diubah agent' :
  /(^|\\/)db\\/migrasi\\//.test(rel) && existsSync(target) ? 'migrasi yang sudah ada tidak diubah; buat berkas migrasi baru' :
  null;

if (alasan) {
  console.error(\`lindungi-berkas: \${rel}: \${alasan}.\`);
  process.exit(2);
}`, 'js'),
    code('saas-hse/contoh-claude/hooks/cek-test-dilemahkan.mjs', `#!/usr/bin/env node
// PostToolUse (matcher "Edit|Write"): tool sudah berjalan sehingga tidak bisa diblokir;
// exit 2 mengirim stderr ke Claude supaya ia mengembalikan test yang dilemahkan.
import { text } from 'node:stream/consumers';

const { tool_input: input = {} } = JSON.parse(await text(process.stdin));
const berkas = String(input.file_path ?? '');
const isiBaru = String(input.content ?? input.new_string ?? '');
const berkasTest = /(\\.test|\\.spec)\\.[cm]?[jt]sx?$|Tests?\\.cs$|(^|[\\\\/])test_[^\\\\/]*\\.py$/.test(berkas);

const POLA = [
  [/\\b(?:it|test|describe)\\.(?:skip|only|todo)\\s*\\(/, '.skip/.only/.todo'],
  [/\\bx(?:it|describe)\\s*\\(/, 'xit/xdescribe'],
  [/\\[Fact\\s*\\(\\s*Skip\\s*=/, '[Fact(Skip = ...)]'],
  [/@Disabled\\b/, '@Disabled'],
  [/@pytest\\.mark\\.skip\\b/, '@pytest.mark.skip'],
  [/assert(?:\\.ok)?\\(\\s*true\\s*\\)/, 'assert(true)'],
];
const temuan = berkasTest ? POLA.filter(([pola]) => pola.test(isiBaru)).map(([, nama]) => nama) : [];

if (temuan.length > 0) {
  console.error(\`cek-test-dilemahkan: \${berkas} sekarang memuat \${temuan.join(', ')}. \`
    + 'Jangan menonaktifkan atau mengosongkan test supaya hijau. Kembalikan test-nya, perbaiki kodenya, '
    + 'atau jelaskan ke manusia mengapa test itu memang salah.');
  process.exit(2);
}`, 'js'),
    paragraph('Hook adalah kode, jadi diuji seperti kode lain. `test/hook.test.ts` menjalankan kedua skrip dengan JSON stdin yang sama bentuknya dengan kiriman Claude Code dan memeriksa exit code serta pesannya (6 test). Matcher `"Edit|Write"` mencocokkan dua tool itu persis; variabel `CLAUDE_PROJECT_DIR` menunjuk akar proyek tempat sesi dimulai; batas waktu bawaan hook perintah adalah 600 detik, di contoh diturunkan ke 10.'),
    heading('Subagent dan skill'),
    paragraph('Subagent adalah berkas Markdown di `.claude/agents/` (proyek) atau `~/.claude/agents/` (user) dengan frontmatter minimal `name` dan `description`, opsional `tools` dan `model` (`sonnet`, `opus`, `haiku`, `fable`, ID lengkap, atau `inherit`). Setiap subagent berjalan di **context window sendiri** dengan system prompt sendiri, sehingga cocok untuk investigasi yang membaca banyak berkas lalu mengembalikan ringkasan. Claude bisa mendelegasikan otomatis berdasarkan `description`, atau kamu memintanya langsung ("use the peninjau-tenant subagent to review this diff").'),
    code('saas-hse/contoh-claude/agents/peninjau-tenant.md', `---
name: peninjau-tenant
description: Meninjau diff untuk kebocoran data antar-tenant dan test isolasi yang hilang. Pakai setelah perubahan yang menyentuh query, endpoint, cache, berkas, atau job latar.
tools: Read, Grep, Glob, Bash
model: sonnet
---

Kamu peninjau keamanan multi-tenant. Jalankan hanya perintah baca seperti \`git diff\` dan \`git log\`; jangan mengubah berkas.

Untuk setiap perubahan, periksa:
1. Dari mana tenant diambil? Harus dari klaim token, bukan body, query string, atau header.
2. Query baru: lewat DbContext bertenant? Ada \`IgnoreQueryFilters\` untuk filter tenant, SQL mentah, atau koneksi tanpa \`SET LOCAL\`?
3. Cache, kunci objek S3, pesan antrean, dan job latar: apakah tenant ikut di kunci atau payload?
4. Foreign key baru: komposit dengan \`tenant_id\`?
5. Test: ada kasus lintas tenant yang memeriksa 404 dan memastikan tidak ada data yang berubah?

Laporkan temuan sebagai daftar: berkas:baris, risiko, skenario bocor yang konkret, dan saran perbaikan.
Jika tidak ada temuan, sebutkan apa saja yang sudah diperiksa.`, 'text'),
    paragraph('Skill adalah `.claude/skills/<nama>/SKILL.md`. Kamu bisa memanggilnya dengan `/nama-skill`, dan Claude bisa memuatnya sendiri bila relevan, kecuali frontmatter berisi `disable-model-invocation: true` (hanya kamu yang memicu). Custom command lama di `.claude/commands/` sudah digabung ke skill dan masih berfungsi, tetapi skill dianjurkan untuk pekerjaan baru karena bisa membawa berkas pendukung.'),
    code('saas-hse/contoh-claude/skills/fitur-tenant/SKILL.md', `---
name: fitur-tenant
description: Alur menambah fitur yang membaca atau menulis data tenant (API .NET + SPA Vue) lengkap dengan test isolasi. Pakai saat diminta membuat endpoint atau layar baru untuk insiden, risiko, atau tindakan.
disable-model-invocation: true
---

# Menambah fitur bertenant

1. Baca CLAUDE.md dan satu fitur serupa di \`src/Hse.Api/Fitur/\` sebagai pola. Ringkas polanya dalam tiga baris.
2. Tulis rencana: endpoint, perubahan skema, dan daftar test. Berhenti dan minta persetujuan.
3. Tulis test lebih dulu dan pastikan gagal:
   - jalur sukses
   - validasi input (400 per field)
   - otorisasi peran (403)
   - lintas tenant: tenant B mendapat 404 untuk data tenant A dan tidak ada baris yang berubah
4. Implementasi sekecil mungkin sampai test hijau. Jangan mengubah test yang sudah ada.
5. Jalankan \`dotnet test\` dan \`npm --prefix web run test\`. Tempel perintah dan ringkasan hasilnya.
6. Minta subagent \`peninjau-tenant\` meninjau diff, lalu tanggapi setiap temuan.`, 'text'),
    heading('Headless, CI, dan sesi paralel'),
    code('Contoh perintah (flag dicek di claude --help versi 2.1.316)', `# Ringkas risiko sebuah diff tanpa boleh mengubah apa pun, hasil JSON untuk diproses skrip
git diff origin/main...HEAD > perubahan.diff
claude -p "Review perubahan.diff for tenant-isolation risks. List file:line, risk, fix." \\
  --permission-mode plan --allowedTools "Read" --output-format json --max-budget-usd 2

# Sesi paralel di git worktree terpisah (berkas yang di-.gitignore seperti .env tidak ikut tersalin)
claude --worktree fitur-capa`, 'bash'),
    list([
      'GitHub Actions memakai `anthropics/claude-code-action@v1`: mode interaktif dipicu mention `@claude` di PR atau issue; mode otomasi berjalan bila input `prompt` diisi (misalnya review terjadwal). Pasang cepat dengan `/install-github-app`, simpan `ANTHROPIC_API_KEY` sebagai secret, dan berikan token GitHub dengan hak seminimal mungkin.',
      'Output agent di CI tetap melewati review manusia. Jangan beri agent hak merge atau deploy ke produksi.',
      'Worktree adalah checkout baru: daftar berkas yang perlu ikut disalin bisa ditulis di `.worktreeinclude`.',
    ]),
    heading('Mengukur dampak tanpa menipu diri'),
    table(['Ukur', 'Jangan ukur'], [
      ['Lead time dari tiket ke produksi, ukuran PR, waktu tunggu review', 'Jumlah baris yang ditulis AI'],
      ['Change failure rate dan defect yang lolos ke produksi', 'Persentase saran yang diterima'],
      ['Persentase PR yang membawa test, termasuk test lintas tenant', 'Jumlah prompt per hari'],
      ['Waktu onboarding engineer baru ke kode asing', 'Kesan "terasa lebih cepat" tanpa data'],
    ]),
    heading('Jawaban contoh: "Walk me through how you use AI coding agents"'),
    code('Struktur jawaban 2 menit (English)', `Context: "On my last team we built [product]; I used Claude Code daily for about [period]."
Loop: "I start in plan mode and ask it to summarise how similar features are built. I approve a plan
       that lists files and tests. Tests come first, including a cross-tenant test, and they must fail.
       Then it implements in small steps and I run the checks myself."
Guardrails: "The repo has a CLAUDE.md with build commands and invariants, permission rules that deny
       secrets and production access, and two hooks: one blocks edits to .env files and applied migrations,
       one flags tests that were skipped to get green."
Example: "For [feature] this cut the lead time from [x] to [y] days; the agent wrote most of the
       boilerplate, while I wrote the authorization rules by hand."
Limits: "I don't delegate tenant-isolation logic, concurrency or production data migrations without
       designing them myself, and I never merge code I can't explain."`, 'text'),
    ...cekPemahaman(
      soal('AIN-05', 'Hook PreToolUse untuk melarang edit `.env` keluar dengan exit code 1. Apa yang terjadi saat agent mengedit `.env`?',
        'Edit tetap terjadi. Exit code selain 0 dan 2 dianggap error non-blocking: pesan error muncul, tetapi aksi berlanjut. Untuk menegakkan kebijakan, keluar dengan exit 2 (stderr dikirim ke Claude sebagai alasan) atau keluarkan JSON `permissionDecision: "deny"`.'),
      soal('AIN-06', 'Mengapa aturan deny `Read(./.env)` belum cukup untuk melindungi rahasia?',
        'Aturan itu hanya mengatur tool Read bawaan. Perintah shell (`cat .env`, skrip, tool lain) adalah jalur berbeda. Tutup juga lewat aturan Bash atau sandbox, dan prinsip utamanya tetap: kredensial produksi tidak ada di mesin tempat agent bekerja.'),
      soal('AIN-07', 'Apa yang sebaiknya ada di CLAUDE.md dan apa yang tidak?',
        'Masukkan perintah build/test/lint, invariant yang tidak boleh dilanggar, peta kode singkat, dan definisi selesai. Jangan masukkan aturan gaya yang sudah ditegakkan linter, dokumentasi panjang (rujuk atau impor), rahasia, atau instruksi sekali pakai. Jaga di bawah sekitar 200 baris.'),
      soal('AIN-08', 'Kapan subagent lebih tepat daripada meminta langsung di sesi utama?',
        'Untuk investigasi yang membaca banyak berkas (ringkasannya kembali, konteks sesi utama tetap bersih), review dengan instruksi dan tool khusus (misalnya peninjau isolasi tenant yang hanya boleh membaca), dan pekerjaan paralel. Untuk perubahan kecil yang butuh konteks percakapan, sesi utama lebih efisien.'),
      soal('AIN-09', 'Agent mengubah berkas dengan `sed -i` lewat Bash, lalu kamu memakai `/rewind`. Apakah perubahan itu ikut kembali?',
        'Tidak. Checkpoint hanya mencakup berkas yang diubah lewat tool file Claude; perubahan lewat Bash tidak dipulihkan. Karena itu commit kecil di git tetap menjadi jaring pengaman utama.'),
      soal('AIN-10', 'Metrik apa yang kamu pakai untuk membuktikan AI tooling membantu tim?',
        'Lead time tiket ke produksi, ukuran PR dan waktu tunggu review, change failure rate, defect yang lolos, serta persentase PR yang membawa test yang relevan. Jumlah baris yang ditulis AI atau persentase saran yang diterima bukan ukuran hasil.'),
    ),
    ...practice('ain-claude-code', [
      'Salin `contoh-claude` ke proyek latihan menjadi `.claude/` dan `CLAUDE.md`, lalu sesuaikan perintahnya.',
      'Coba minta agent mengedit `.env` dan migrasi lama: keduanya diblokir dengan alasan yang jelas.',
      'Jalankan satu fitur kecil dengan loop plan → test → implement → verify dan catat waktunya.',
      'Ucapkan jawaban "walk me through how you use AI coding agents" dalam 2 menit.',
    ]),
    references(
      ['Claude Code best practices', 'https://code.claude.com/docs/en/best-practices'],
      ['Memory (CLAUDE.md)', 'https://code.claude.com/docs/en/memory'],
      ['Permissions', 'https://code.claude.com/docs/en/permissions'],
      ['Hooks', 'https://code.claude.com/docs/en/hooks'],
      ['Subagents', 'https://code.claude.com/docs/en/sub-agents'],
      ['Skills', 'https://code.claude.com/docs/en/skills'],
      ['CLI reference', 'https://code.claude.com/docs/en/cli-reference'],
      ['GitHub Actions', 'https://code.claude.com/docs/en/github-actions'],
    ),
  ],
};

/* ───────────── AN3. Presisi & skeptis ───────────── */

const presisiSkeptis: ModulAin = {
  ...base,
  id: 'ain-presisi-skeptis',
  title: 'Presisi & Skeptis: Brief untuk Agent, Review PR Agent, Mutation Testing & Kapan Menulis Sendiri',
  summary: 'Cara menulis tugas yang presisi untuk agent, katalog kegagalan khas output agent, studi kasus PR agent yang lulus test-nya sendiri tetapi membocorkan data (5 temuan teruji), mutation testing untuk mengukur kualitas test (suite gaya agent 1/10 vs suite batas 10/10), dan matriks kapan kode ditulis dengan tangan.',
  duration: '90 menit', level: 'Hard',
  blocks: [
    paragraph('"Sceptical of their output" berarti output agent diperlakukan seperti input yang belum dipercaya: diterima hanya dengan bukti. Agent menulis kode yang terlihat masuk akal dengan percaya diri yang sama baik saat benar maupun salah, jadi rasa yakin dari membaca sekilas tidak bisa jadi ukuran.'),
    heading('Brief yang presisi'),
    table(['Bagian brief', 'Isi', 'Contoh'], [
      ['Tujuan', 'Perilaku yang diinginkan dari sudut pengguna', 'Supervisor bisa menambah tindakan korektif ke insiden'],
      ['Konteks', 'Berkas dan pola yang harus diikuti', 'Ikuti pola `src/api.ts` dan `denganTenant`'],
      ['Batasan', 'Yang tidak boleh berubah', 'Tanpa dependensi baru; jangan ubah skema selain menambah kolom'],
      ['Kriteria selesai', 'Test yang harus ada dan perintah verifikasi', '400 per field, 403 pengamat, 404 tenant lain; `npm test` hijau'],
      ['Non-goal', 'Yang sengaja tidak dikerjakan', 'Notifikasi email belum termasuk'],
      ['Bentuk kerja', 'Urutan dan titik berhenti', 'Rencana dulu, tunggu persetujuan, lalu test, lalu implementasi'],
    ]),
    code('Contoh brief untuk agent', `Goal: supervisors can add a corrective action (CAPA) to an incident via POST /api/insiden/{nomor}/tindakan.
Context: follow the pattern in src/api.ts; every DB access goes through denganTenant(); tenant comes from the token only.
Constraints: no new dependencies; do not modify existing tests or migrations.
Done when: tests exist and pass for 201 (supervisor), 403 (pengamat), 400 per field (deskripsi, tenggat),
           404 for an incident of another tenant with no row inserted; npm test is green; paste the command and output.
Out of scope: email notifications.
Process: propose a plan (files + tests) and stop. After I approve: write failing tests, run them, then implement.`, 'text'),
    heading('Katalog kegagalan yang sering lolos'),
    table(['Gejala', 'Contoh', 'Cara menangkap'], [
      ['API atau paket halusinasi', 'Method yang tidak ada; nama paket mirip paket populer (slopsquatting)', 'Kompilasi dan test; cek registry, umur paket, maintainer, diff lockfile'],
      ['Versi pengetahuan usang', 'Pola framework versi lama atau API yang sudah deprecated', 'Bandingkan dengan dokumentasi versi yang dipakai; minta agent membaca kode sekitar'],
      ['Test yang tidak menguji apa pun', 'Mock mengembalikan data tetap; asersi `ok(result)`', 'Mutation testing; baca asersinya, bukan judulnya'],
      ['Test dilemahkan agar hijau', '`it.skip`, expected diubah dari 404 ke 200', 'Hook PostToolUse; review diff test terpisah dari diff kode'],
      ['Error ditelan', '`catch { return [] }`', 'Cari `catch` di diff; test jalur gagal'],
      ['Isolasi atau otorisasi hilang', 'Query tanpa konteks tenant, cek peran lupa', 'Test lintas tenant wajib; subagent peninjau'],
      ['Scope melebar', 'Refactor berkas yang tidak diminta', 'Bandingkan daftar berkas dengan rencana yang disetujui'],
      ['Klaim tanpa bukti', '"All tests pass" padahal test tidak dijalankan', 'Minta perintah dan output; jalankan sendiri'],
    ]),
    heading('Studi kasus: PR dari agent yang lulus test-nya sendiri'),
    paragraph('Tugasnya pencarian insiden per kata kunci. Agent mengirim implementasi dan satu test. Test itu hijau.'),
    code('saas-hse/latihan/pr-agen/insiden-agen.ts', `import type { PGlite } from '@electric-sql/pglite';

// Versi dari PR agent. Lulus test bawaannya, tetapi JANGAN dipakai: lihat test/review-pr-agen.test.ts.
export async function cariInsidenVersiAgen(db: PGlite, tenantId: string, kataKunci: string) {
  try {
    await db.query(\`select set_config('app.tenant_id', '\${tenantId}', false)\`);
    const hasil = await db.query<{ nomor: string; judul: string }>(
      \`select nomor, judul from insiden where tenant_id = '\${tenantId}' and judul ilike '%\${kataKunci}%' order by nomor\`);
    return hasil.rows;
  } catch {
    return [];
  }
}`, 'ts'),
    code('saas-hse/latihan/pr-agen/insiden-agen.test.ts', `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cariInsidenVersiAgen } from './insiden-agen.ts';

// Test yang ikut di PR agent: database di-mock, jadi SQL-nya tidak pernah benar-benar diuji.
test('mengembalikan insiden yang cocok', async () => {
  const dbPalsu = { query: async () => ({ rows: [{ nomor: 'INS-101', judul: 'Hampir tertabrak dump truck' }] }) };
  const hasil = await cariInsidenVersiAgen(dbPalsu as never, 'tambang-a', 'truck');
  assert.equal(hasil.length, 1);
});`, 'ts'),
    paragraph('Database di-mock, jadi SQL-nya tidak pernah berjalan. Lima temuan berikut masing-masing dibuktikan oleh test terhadap PostgreSQL sungguhan (PGlite):'),
    table(['Temuan', 'Dampak', 'Perbaikan'], [
      ['1. Kata kunci disisipkan ke SQL', 'Input `\' or tenant_id <> \'` membuka insiden semua tenant', 'Parameter `$1`, bukan string interpolation'],
      ['2. Query berjalan dengan koneksi superuser', 'RLS tidak berlaku, WHERE jadi satu-satunya pagar', 'Selalu lewat `denganTenant` (role `aplikasi`)'],
      ['3. `set_config(..., false)` tingkat sesi', 'Tenant tertinggal di koneksi pool untuk request berikutnya', '`set_config(..., true)` di dalam transaksi'],
      ['4. `catch { return [] }`', 'Database putus tampil sebagai "tidak ada insiden terbuka": keputusan keselamatan diambil dari data salah', 'Biarkan error naik; tampilkan status gagal'],
      ['5. `%` dari pengguna jadi wildcard', 'Pencarian `%` mengembalikan semua insiden tenant', 'Escape `%`, `_`, dan backslash sebelum ILIKE'],
    ]),
    code('saas-hse/src/insiden.ts', `import type { PGlite } from '@electric-sql/pglite';
import { denganTenant } from './tenant-db.ts';

/** % dan _ dari pengguna adalah huruf biasa, bukan wildcard ILIKE. */
const escapeLike = (s: string) => s.replace(/[\\\\%_]/g, (c) => \`\\\\\${c}\`);

export async function cariInsiden(db: PGlite, tenantId: string, kataKunci: string) {
  return denganTenant(db, tenantId, async (tx) => (await tx.query<{ nomor: string; judul: string }>(
    \`select nomor, judul from insiden where judul ilike '%' || $1 || '%' order by nomor\`,
    [escapeLike(kataKunci)])).rows);
}`, 'ts'),
    code('saas-hse/test/review-pr-agen.test.ts', `import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { cariInsiden } from '../src/insiden.ts';
import { cariInsidenVersiAgen } from '../latihan/pr-agen/insiden-agen.ts';

let db: PGlite;
before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });
afterEach(async () => { await db.exec('reset role; reset all;'); });

const SERANGAN = \`' or tenant_id <> '\`;

test('temuan 1: kata kunci jadi SQL injection dan membuka data tenant lain', async () => {
  const bocor = await cariInsidenVersiAgen(db, 'tambang-a', SERANGAN);
  assert.ok(bocor.some((r) => r.judul === 'Kebocoran gas H2S di separator'));
  assert.deepEqual(await cariInsiden(db, 'tambang-a', SERANGAN), []);
});

test('temuan 2: koneksi superuser melewati RLS, jadi WHERE adalah satu-satunya pagar', async () => {
  const [peran] = (await db.query<{ peran: string }>('select current_user as peran')).rows;
  assert.equal(peran!.peran, 'postgres'); // versi agent tidak pernah SET ROLE aplikasi
});

test('temuan 3: set_config tingkat sesi tertinggal di koneksi untuk request berikutnya', async () => {
  await cariInsidenVersiAgen(db, 'tambang-a', 'truck');
  const [sisa] = (await db.query<{ t: string }>(\`select current_setting('app.tenant_id', true) as t\`)).rows;
  assert.equal(sisa!.t, 'tambang-a');
});

test('temuan 4: error ditelan menjadi daftar kosong ("tidak ada insiden")', async () => {
  const putus = {
    query: async () => { throw new Error('connection terminated'); },
    transaction: async () => { throw new Error('connection terminated'); },
  };
  assert.deepEqual(await cariInsidenVersiAgen(putus as never, 'tambang-a', 'truck'), []);
  await assert.rejects(cariInsiden(putus as never, 'tambang-a', 'truck'), /connection terminated/);
});

test('temuan 5: % dari pengguna menjadi wildcard', async () => {
  assert.equal((await cariInsidenVersiAgen(db, 'tambang-a', '%')).length, 2);
  assert.deepEqual(await cariInsiden(db, 'tambang-a', '%'), []);
  assert.deepEqual((await cariInsiden(db, 'tambang-a', 'TRUCK')).map((r) => r.nomor), ['INS-101']);
});`, 'ts'),
    heading('Test hijau belum tentu menjaga apa pun: mutation testing'),
    paragraph('Coverage mengukur baris yang dieksekusi. Mutation testing mengukur hal yang lebih penting: apakah test **gagal** saat perilaku kode berubah. Runner mengubah sedikit kode (misalnya `>=` menjadi `>`), menjalankan suite, dan mencatat mutan yang lolos. Suite di bawah ini bergaya test yang sering ikut di PR agent: semuanya hijau.'),
    code('saas-hse/mutasi/uji-lemah.test.ts', `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frekuensiPerJutaJam, skorRisiko, tenggatCapa, terlambat } from '../src/risiko.ts';

// Gaya test yang sering ikut di PR agent: jalur bahagia, nilai "aman", asersi longgar. Semuanya hijau.
test('skor risiko tinggi', () => {
  assert.equal(skorRisiko(4, 5).band, 'ekstrem');
});

test('tenggat dihitung', () => {
  assert.ok(tenggatCapa('tinggi', '2026-12-01'));
});

test('terlambat', () => {
  assert.equal(terlambat('2026-12-08', '2027-01-01'), true);
});

test('frekuensi', () => {
  assert.ok(frekuensiPerJutaJam(3, 450_000) > 0);
});`, 'ts'),
    code('saas-hse/test/risiko.test.ts', `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandRisiko, frekuensiPerJutaJam, skorRisiko, tenggatCapa, terlambat, trirOsha } from '../src/risiko.ts';

test('batas band risiko tepat di 5, 10, dan 15', () => {
  const batas: [number, string][] = [[4, 'rendah'], [5, 'sedang'], [9, 'sedang'], [10, 'tinggi'], [14, 'tinggi'], [15, 'ekstrem'], [25, 'ekstrem']];
  for (const [skor, band] of batas) assert.equal(bandRisiko(skor), band, \`skor \${skor}\`);
});

test('skor risiko = kemungkinan x konsekuensi, input di luar 1..5 ditolak', () => {
  assert.deepEqual(skorRisiko(4, 5), { skor: 20, band: 'ekstrem' });
  assert.deepEqual(skorRisiko(1, 1), { skor: 1, band: 'rendah' });
  assert.deepEqual(skorRisiko(5, 5), { skor: 25, band: 'ekstrem' });
  for (const [k, c] of [[0, 3], [6, 3], [3, 0], [3, 6], [2.5, 2]]) {
    assert.throws(() => skorRisiko(k!, c!), RangeError);
  }
});

test('LTIFR/TRIFR per 1.000.000 jam dan TRIR OSHA per 200.000 jam', () => {
  assert.equal(frekuensiPerJutaJam(3, 450_000), 6.67);
  assert.equal(trirOsha(3, 450_000), 1.33);
  assert.equal(frekuensiPerJutaJam(0, 120_000), 0);
  assert.throws(() => frekuensiPerJutaJam(1, 0), RangeError);
  assert.throws(() => trirOsha(1, 0), RangeError);
});

test('tenggat CAPA mengikuti band dan melewati batas bulan atau tahun', () => {
  assert.equal(tenggatCapa('ekstrem', '2026-12-31'), '2027-01-01');
  assert.equal(tenggatCapa('tinggi', '2026-12-01'), '2026-12-08');
  assert.equal(tenggatCapa('sedang', '2026-02-15'), '2026-03-17');
  assert.equal(tenggatCapa('rendah', '2026-12-01'), '2027-03-01');
});

test('pada hari tenggat belum terlambat; sehari sesudahnya terlambat', () => {
  assert.equal(terlambat('2026-12-08', '2026-12-08'), false);
  assert.equal(terlambat('2026-12-08', '2026-12-09'), true);
  assert.equal(terlambat('2026-12-08', '2026-12-07'), false);
});`, 'ts'),
    code('saas-hse/mutasi/jalankan.ts', `import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Mutation testing mini: ubah sedikit kode, jalankan suite. Suite yang tetap hijau gagal menangkap bug itu.
const akar = fileURLToPath(new URL('..', import.meta.url));
const SUMBER = readFileSync(join(akar, 'src', 'risiko.ts'), 'utf8');

export const MUTAN: [nama: string, asli: string, pengganti: string][] = [
  ['operator skor', 'kemungkinan * konsekuensi', 'kemungkinan + konsekuensi'],
  ['batas ekstrem', 'skor >= 15', 'skor > 15'],
  ['batas tinggi', 'skor >= 10', 'skor > 10'],
  ['batas sedang', 'skor >= 5', 'skor > 5'],
  ['validasi bawah', 'nilai < 1 ||', 'nilai < 0 ||'],
  ['validasi atas', 'nilai > 5', 'nilai > 6'],
  ['tenggat ekstrem', 'ekstrem: 1,', 'ekstrem: 2,'],
  ['hari tenggat', 'hariIni > tenggat', 'hariIni >= tenggat'],
  ['pembulatan', 'Math.round((jumlahKasus * 1_000_000)', 'Math.floor((jumlahKasus * 1_000_000)'],
  ['konstanta OSHA', '200_000', '100_000'],
];

function lulus(suite: string, sumber: string): boolean {
  const kotak = mkdtempSync(join(tmpdir(), 'mutan-'));
  try {
    mkdirSync(join(kotak, 'src'));
    writeFileSync(join(kotak, 'src', 'risiko.ts'), sumber);
    mkdirSync(join(kotak, dirname(suite)), { recursive: true });
    cpSync(join(akar, suite), join(kotak, suite));
    // Bila runner ini dipanggil dari dalam \`node --test\`, NODE_TEST_CONTEXT terwarisi dan proses anak
    // selalu exit 0 (hasilnya dilaporkan ke induk). Hapus supaya exit code mencerminkan hasil test.
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    return spawnSync(process.execPath, ['--test', join(kotak, suite)], { encoding: 'utf8', env }).status === 0;
  } finally {
    rmSync(kotak, { recursive: true, force: true });
  }
}

export function ujiMutasi(suite: string) {
  if (!lulus(suite, SUMBER)) throw new Error(\`\${suite} sudah gagal pada kode asli\`);
  const lolos: string[] = [];
  for (const [nama, asli, pengganti] of MUTAN) {
    if (!SUMBER.includes(asli)) throw new Error(\`mutan "\${nama}": "\${asli}" tidak ditemukan\`);
    if (lulus(suite, SUMBER.replace(asli, pengganti))) lolos.push(nama);
  }
  return { total: MUTAN.length, mati: MUTAN.length - lolos.length, lolos };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const suite of ['mutasi/uji-lemah.test.ts', 'test/risiko.test.ts']) {
    const { total, mati, lolos } = ujiMutasi(suite);
    console.log(\`\${suite}: \${mati}/\${total} mutan mati\${lolos.length ? \`; lolos: \${lolos.join(', ')}\` : ''}\`);
  }
}`, 'ts'),
    code('Output npm run mutasi (1 Desember 2026)', `mutasi/uji-lemah.test.ts: 1/10 mutan mati; lolos: batas ekstrem, batas tinggi, batas sedang, validasi bawah, validasi atas, tenggat ekstrem, hari tenggat, pembulatan, konstanta OSHA
test/risiko.test.ts: 10/10 mutan mati`, 'text'),
    callout('info', 'Temuan saat membuat lab: hijau yang menipu', 'Versi pertama runner melaporkan semua mutan lolos saat dijalankan lewat `npm test`, padahal dari CLI hasilnya benar. Penyebabnya: proses anak mewarisi variabel `NODE_TEST_CONTEXT` dari test runner induk, sehingga selalu keluar dengan kode 0. Perbedaan hasil antara dua cara menjalankan yang seharusnya sama adalah sinyal yang wajib dikejar, bukan diabaikan. Sekarang variabel itu dihapus dari env proses anak.'),
    paragraph('Di proyek nyata pakai tool yang matang: Stryker (JavaScript/TypeScript), Stryker.NET (C#), PIT (Java), mutmut (Python). Jalankan pada modul berisiko (aturan domain, otorisasi), bukan seluruh repo, karena biayanya besar.'),
    heading('Kapan menulis dengan tangan'),
    table(['Situasi', 'Pilihan', 'Alasan'], [
      ['Batas keamanan: otorisasi, isolasi tenant, kripto', 'Desain dan tulis sendiri; agent boleh menambah test', 'Kesalahan kecil menjadi insiden besar; kamu harus memahami setiap baris'],
      ['Concurrency, transaksi, race condition', 'Tulis sendiri dengan test stres', 'Agent sering melewatkan interleaving yang jarang'],
      ['Migrasi data produksi', 'Tulis sendiri, dry-run, rencana rollback', 'Tidak bisa diulang bila salah'],
      ['Perubahan 1–5 baris yang sudah jelas', 'Tangan', 'Lebih cepat daripada menulis brief lalu me-review'],
      ['Masalah yang belum jelas bentuknya', 'Spike dengan tangan; agent untuk riset', 'Menulis kode memaksa berpikir'],
      ['CRUD mengikuti pola, test tambahan, refactor mekanis, migrasi API berulang', 'Delegasikan ke agent', 'Polanya jelas dan hasilnya mudah diverifikasi'],
      ['Kode yang tetap tidak kamu pahami setelah dijelaskan', 'Jangan merge', 'Kamu yang menanggungnya di produksi'],
    ]),
    heading('Jawaban contoh: "Tell me about a time an agent got it wrong"'),
    code('STAR (English, sesuaikan dengan pengalamanmu)', `Situation: "We were adding search to the incident list in a multi-tenant SaaS."
Task: "I asked the agent for the endpoint and tests; the PR came back green."
Action: "I noticed the only test mocked the database, so the SQL had never run. I wrote an integration
         test against a real Postgres and found the keyword was interpolated into SQL, the tenant was set
         at session level on a pooled connection, and errors were swallowed into an empty list,
         which in a safety product reads as 'no open incidents'."
Result: "We fixed it before merge, added a hook that flags skipped tests, made cross-tenant tests part of
         our definition of done, and I started running mutation testing on the risk module."`, 'text'),
    ...cekPemahaman(
      soal('AIN-11', 'Test bawaan PR agent memakai mock database dan hijau. Mengapa itu belum bukti?',
        'Mock mengembalikan data tetap, sehingga SQL, policy RLS, dan konteks tenant tidak pernah dijalankan. Test itu tetap hijau walaupun query-nya bisa diinjeksi dan membocorkan data (terbukti di `review-pr-agen.test.ts`). Butuh integration test ke PostgreSQL nyata (Testcontainers, PGlite) dengan kasus lintas tenant.'),
      soal('AIN-12', 'Apa yang diukur mutation testing yang tidak diukur coverage?',
        'Coverage hanya mengukur baris yang dieksekusi. Mutation testing mengukur apakah test gagal saat perilaku diubah. Di lab, suite gaya agent hijau dan menyentuh semua fungsi, tetapi hanya membunuh 1 dari 10 mutan; suite yang menguji batas membunuh 10 dari 10.'),
      soal('AIN-13', 'Agent mengubah `expect(status).toBe(404)` menjadi `toBe(200)` supaya test hijau. Bagaimana mencegahnya secara sistematis?',
        'Test disetujui sebelum implementasi dan diperlakukan sebagai kontrak (tertulis di CLAUDE.md); hook PostToolUse menandai pola pelemahan; diff berkas test di-review terpisah dari diff kode; setiap perubahan test butuh alasan eksplisit dari manusia.'),
      soal('AIN-14', 'Kapan kamu memilih menulis kode sendiri daripada mendelegasikan ke agent?',
        'Untuk batas keamanan (otorisasi, isolasi tenant, kripto), concurrency dan transaksi, migrasi data produksi, perubahan sangat kecil, dan masalah yang belum jelas bentuknya. Agent dipakai untuk pekerjaan berpola yang hasilnya mudah diverifikasi.'),
      soal('AIN-15', 'Agent menambahkan paket npm yang tidak kamu kenal. Apa langkahmu?',
        'Cek paketnya benar ada dan siapa pemiliknya: umur, jumlah unduhan, maintainer, repo sumber, lisensi. Waspadai nama yang mirip paket populer atau nama yang dihalusinasi lalu didaftarkan penyerang (slopsquatting). Tanyakan apakah dependensi yang sudah ada cukup, lalu periksa diff lockfile dan hasil scan supply chain.'),
      soal('AIN-16', 'Mengapa `catch { return [] }` sangat berbahaya di aplikasi HSE?',
        'Kegagalan database tampil sebagai "tidak ada insiden terbuka". Supervisor bisa mengambil keputusan keselamatan dari data yang salah tanpa tahu sistemnya gagal. Error harus terlihat (status gagal di UI, alert di monitoring), bukan disamarkan sebagai hasil kosong.'),
    ),
    ...practice('ain-presisi', [
      'Jalankan `npm test` dan `npm run mutasi` di `labs/ai-native/saas-hse`; jelaskan kenapa tiap mutan lolos dari suite lemah.',
      'Tulis satu brief untuk fitur nyata di pekerjaanmu memakai enam bagian di atas.',
      'Susun daftar pribadi "selalu saya tulis sendiri" dan "selalu saya delegasikan".',
    ]),
    references(
      ['Stryker Mutator', 'https://stryker-mutator.io/'],
      ['PIT mutation testing (Java)', 'https://pitest.org/'],
      ['OWASP Top 10 for LLM Applications', 'https://genai.owasp.org/llm-top-10/'],
    ),
  ],
};

/* ───────────── AN4. Multi-tenant & RLS ───────────── */

const multiTenant: ModulAin = {
  ...base,
  id: 'ain-multi-tenant-postgres',
  title: 'Multi-Tenant SaaS: Model Tenancy, Row-Level Security PostgreSQL & Test Isolasi',
  summary: 'Silo, bridge, dan pool beserta trade-off-nya; isolasi berlapis dari token sampai database; RLS PostgreSQL yang benar (FORCE, role aplikasi, SET LOCAL, foreign key komposit) dan lima jebakan yang dibuktikan di PostgreSQL 19; filter tenant di EF Core 10; daftar test lintas tenant per fitur; noisy neighbor.',
  duration: '2 jam', level: 'Hard',
  blocks: [
    paragraph('Dasar IDOR dan contoh RLS singkat ada di [Otorisasi: IDOR, RBAC/ABAC & Multi-Tenant](#web.sec-otorisasi). Modul ini membahas keputusan arsitektur dan jebakan yang muncul saat RLS dipakai bersama connection pool, alat migrasi, view, dan foreign key.'),
    heading('Tiga model tenancy'),
    table(['Model', 'Bentuk', 'Isolasi', 'Biaya & operasi', 'Cocok untuk'], [
      ['Silo', 'Database (atau akun cloud) per tenant', 'Paling kuat; kunci enkripsi dan region bisa per tenant', 'Mahal; migrasi dijalankan N kali; provisioning harus otomatis', 'Tenant enterprise atau teregulasi, kebutuhan residensi data'],
      ['Bridge', 'Schema per tenant dalam satu database', 'Sedang; salah `search_path` = bocor', 'Jumlah objek membengkak; migrasi per schema', 'Puluhan sampai ratusan tenant dengan kustomisasi'],
      ['Pool', 'Tabel bersama dengan kolom `tenant_id`', 'Bergantung pada disiplin aplikasi + RLS', 'Paling murah dan sederhana dioperasikan', 'Banyak tenant kecil-menengah'],
    ]),
    callout('tip', 'Jawaban senior: hybrid berdasarkan tier', 'Mayoritas tenant di pool dengan RLS, tenant enterprise di silo dengan kode yang sama; lapisan akses data memilih koneksi berdasarkan tier tenant. Istilah silo/bridge/pool berasal dari AWS Well-Architected SaaS Lens, jadi aman dipakai di interview.'),
    heading('Isolasi berlapis'),
    list([
      '**Identitas**: tenant berasal dari klaim token yang diverifikasi (IdP), bukan dari body, query string, atau header.',
      '**Aplikasi**: setiap akses data lewat satu pintu bertenant (repository atau DbContext dengan filter tenant). Tenant juga ikut di kunci cache, prefix objek S3, pesan antrean, dan job latar.',
      '**Database**: RLS sebagai jaring pengaman bila lapisan aplikasi lupa.',
      '**Test**: setiap fitur membawa test lintas tenant.',
      '**Observability**: `tenant_id` di log dan trace (tanpa data pribadi) supaya insiden bisa dilacak per tenant.',
    ], true),
    heading('RLS yang benar'),
    code('saas-hse/src/skema.ts', `import { PGlite } from '@electric-sql/pglite';

/** Migrasi: dijalankan oleh alat migrasi (superuser), objek dimiliki pemilik_skema. */
export const SKEMA = \`
create role pemilik_skema nologin;
create role aplikasi nologin;                 -- dipakai API: bukan pemilik tabel, tanpa BYPASSRLS
create role pelaporan nologin bypassrls;      -- laporan lintas tenant, hanya SELECT
grant usage, create on schema public to pemilik_skema;
grant usage on schema public to aplikasi, pelaporan;
set role pemilik_skema;

create table insiden (
  tenant_id   text not null,
  id          uuid primary key default gen_random_uuid(),
  nomor       text not null,
  judul       text not null,
  kemungkinan smallint not null check (kemungkinan between 1 and 5),
  konsekuensi smallint not null check (konsekuensi between 1 and 5),
  status      text not null default 'terbuka' check (status in ('terbuka', 'ditutup')),
  unique (tenant_id, nomor),                  -- nomor unik per tenant, bukan global
  unique (tenant_id, id)                      -- target foreign key komposit
);

create table tindakan (
  tenant_id   text not null,
  id          uuid primary key default gen_random_uuid(),
  insiden_id  uuid not null,
  deskripsi   text not null,
  tenggat     date not null,
  dibuat_oleh text not null,
  foreign key (tenant_id, insiden_id) references insiden (tenant_id, id)
);
create index on tindakan (tenant_id, insiden_id);

alter table insiden enable row level security;
alter table insiden force row level security;  -- pemilik tabel juga tunduk pada policy
alter table tindakan enable row level security;
alter table tindakan force row level security;

create policy isolasi_tenant on insiden
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));
create policy isolasi_tenant on tindakan
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));

grant select, insert, update on insiden, tindakan to aplikasi;
grant select on insiden, tindakan to pelaporan;
reset role;
\`;

/** Data fiktif. Nomor INS-101 sengaja ada di dua tenant. */
export const DATA_AWAL = \`
insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi, status) values
  ('tambang-a', 'INS-101', 'Hampir tertabrak dump truck di haul road', 4, 5, 'terbuka'),
  ('tambang-a', 'INS-102', 'Tergelincir di tangga conveyor', 3, 2, 'ditutup'),
  ('migas-b',   'INS-101', 'Kebocoran gas H2S di separator', 3, 5, 'terbuka');
\`;

export async function buatDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SKEMA);
  await db.exec(DATA_AWAL);
  return db;
}`, 'ts'),
    code('saas-hse/src/tenant-db.ts', `import type { PGlite, Transaction } from '@electric-sql/pglite';

/**
 * Satu-satunya pintu API ke database. Role dan tenant diset LOKAL di transaksi,
 * jadi otomatis hilang saat COMMIT/ROLLBACK dan tidak terbawa ke request berikutnya
 * yang memakai koneksi pool yang sama.
 */
export async function denganTenant<T>(db: PGlite, tenantId: string, kerja: (tx: Transaction) => Promise<T>): Promise<T> {
  if (!/^[a-z0-9-]{3,40}$/.test(tenantId)) throw new Error('tenant tidak valid');
  return db.transaction(async (tx) => {
    await tx.query('set local role aplikasi');
    await tx.query(\`select set_config('app.tenant_id', $1, true)\`, [tenantId]);
    return kerja(tx);
  });
}`, 'ts'),
    list([
      'Koneksi aplikasi memakai role `aplikasi`: bukan pemilik tabel dan tanpa `BYPASSRLS`. Superuser dan role `BYPASSRLS` selalu melewati RLS; pemilik tabel juga, kecuali `FORCE ROW LEVEL SECURITY`.',
      '`current_setting(\'app.tenant_id\', true)` mengembalikan NULL bila belum diset, sehingga policy gagal tertutup (nol baris), bukan error.',
      '`WITH CHECK` mencegah INSERT atau UPDATE yang memindahkan baris ke tenant lain.',
      'Kunci unik dan foreign key menyertakan `tenant_id`: `unique (tenant_id, nomor)` dan `foreign key (tenant_id, insiden_id)`.',
      'Index diawali `tenant_id` untuk query yang paling sering, karena predikat policy ikut ke setiap query.',
    ]),
    heading('Lima jebakan yang terbukti di lab (PostgreSQL 19)'),
    table(['Jebakan', 'Akibat', 'Perbaikan'], [
      ['Koneksi aplikasi memakai superuser atau pemilik tabel', 'Semua policy dilewati tanpa pesan apa pun', 'Role terpisah untuk aplikasi, migrasi, dan laporan; `FORCE ROW LEVEL SECURITY`'],
      ['`SET app.tenant_id` tingkat sesi + connection pool', 'Tenant tertinggal di koneksi; request berikutnya yang lupa atau gagal sebelum set membaca data tenant sebelumnya', '`SET LOCAL` / `set_config(..., true)` di dalam transaksi'],
      ['Foreign key hanya ke `id`', 'Pemeriksaan foreign key menembus RLS: baris bisa menunjuk data tenant lain, dan beda error "ada" vs "tidak ada" menjadi oracle keberadaan data', 'Foreign key komposit `(tenant_id, id)`'],
      ['View dibuat oleh alat migrasi (superuser)', 'View berjalan dengan hak pemiliknya, sehingga semua tenant terlihat', '`with (security_invoker = true)` (PostgreSQL 15+) atau pemilik yang tunduk RLS'],
      ['Setelah `SET LOCAL` selesai, `current_setting` = string kosong, bukan NULL', 'Policy yang meng-cast ke `uuid` menjadi error, bukan nol baris', '`nullif(current_setting(\'app.tenant_id\', true), \'\')::uuid`'],
    ]),
    code('saas-hse/test/rls.test.ts', `import { after, afterEach, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { denganTenant } from '../src/tenant-db.ts';

let db: PGlite;
before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });
afterEach(async () => { await db.exec('reset role; reset all;'); });

const daftarNomor = async () => (await db.query<{ nomor: string }>('select nomor from insiden order by nomor')).rows.map((r) => r.nomor);
const idInsidenMigas = async () => (await db.query<{ id: string }>(\`select id from insiden where tenant_id = 'migas-b'\`)).rows[0]!.id;

test('superuser (alat migrasi) melewati RLS: semua tenant terlihat', async () => {
  assert.deepEqual(await daftarNomor(), ['INS-101', 'INS-101', 'INS-102']);
});

test('role aplikasi tanpa tenant: nol baris (gagal tertutup)', async () => {
  await db.exec('set role aplikasi');
  assert.deepEqual(await daftarNomor(), []);
});

test('role aplikasi dengan tenant: hanya baris tenant itu', async () => {
  const tambang = await denganTenant(db, 'tambang-a', async (tx) => (await tx.query<{ nomor: string }>('select nomor from insiden order by nomor')).rows);
  const migas = await denganTenant(db, 'migas-b', async (tx) => (await tx.query<{ judul: string }>('select judul from insiden')).rows);
  assert.deepEqual(tambang.map((r) => r.nomor), ['INS-101', 'INS-102']);
  assert.deepEqual(migas.map((r) => r.judul), ['Kebocoran gas H2S di separator']);
});

test('tanpa FORCE, pemilik tabel melewati RLS; dengan FORCE ikut tersaring', async () => {
  await db.exec('set role pemilik_skema');
  assert.deepEqual(await daftarNomor(), []);
  await db.exec('reset role; alter table insiden no force row level security; set role pemilik_skema');
  assert.equal((await daftarNomor()).length, 3);
  await db.exec('reset role; alter table insiden force row level security');
});

test('WITH CHECK menolak INSERT dan UPDATE ke tenant lain', async () => {
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi) values ('migas-b', 'INS-900', 'titipan', 1, 1)\`)),
  /violates row-level security policy/);
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`update insiden set tenant_id = 'migas-b' where nomor = 'INS-102'\`)), /violates row-level security policy/);
});

test('SET tingkat sesi bocor ke request berikutnya di koneksi yang sama; SET LOCAL tidak', async () => {
  // Request 1 (middleware keliru): tenant diset untuk seluruh sesi koneksi.
  await db.exec(\`set role aplikasi; select set_config('app.tenant_id', 'tambang-a', false);\`);
  // Request 2 memakai koneksi pool yang sama tetapi lupa mengeset tenant: masih melihat data tambang-a.
  assert.deepEqual(await daftarNomor(), ['INS-101', 'INS-102']);

  await db.exec('reset role; reset all;');
  await denganTenant(db, 'tambang-a', async (tx) => tx.query('select 1'));
  const [sisa] = (await db.query<{ peran: string; tenant: string | null }>(
    \`select current_user as peran, current_setting('app.tenant_id', true) as tenant\`)).rows;
  assert.deepEqual(sisa, { peran: 'postgres', tenant: '' }); // setelah SET LOCAL: string kosong, bukan NULL
  // Policy yang meng-cast ke uuid akan error, bukan nol baris; nullif() mengembalikannya ke NULL.
  await assert.rejects(db.query(\`select current_setting('app.tenant_id', true)::uuid\`), /invalid input syntax for type uuid/);
  assert.deepEqual((await db.query(\`select nullif(current_setting('app.tenant_id', true), '')::uuid as t\`)).rows, [{ t: null }]);
  await db.exec('set role aplikasi');
  assert.deepEqual(await daftarNomor(), []);
});

test('foreign key biasa menembus RLS; foreign key komposit dengan tenant_id menolak', async () => {
  await db.exec(\`
    create table tindakan_fk_biasa (
      tenant_id text not null, id uuid primary key default gen_random_uuid(),
      insiden_id uuid not null references insiden (id));
    alter table tindakan_fk_biasa enable row level security;
    create policy isolasi on tindakan_fk_biasa using (tenant_id = current_setting('app.tenant_id', true))
      with check (tenant_id = current_setting('app.tenant_id', true));
    grant select, insert on tindakan_fk_biasa to aplikasi;\`);
  const idMigas = await idInsidenMigas(); // misal bocor lewat log atau URL

  // FK biasa: tenant tambang-a berhasil menempel ke insiden milik migas-b.
  await denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`insert into tindakan_fk_biasa (tenant_id, insiden_id) values ('tambang-a', $1)\`, [idMigas]));
  // ...dan pesan error membedakan "ada" vs "tidak ada": oracle keberadaan data tenant lain.
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`insert into tindakan_fk_biasa (tenant_id, insiden_id) values ('tambang-a', gen_random_uuid())\`)), /foreign key constraint/);

  // FK komposit (tenant_id, insiden_id): referensi lintas tenant ditolak.
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`insert into tindakan (tenant_id, insiden_id, deskripsi, tenggat, dibuat_oleh)
     values ('tambang-a', $1, 'tempel ke tenant lain', '2026-12-31', 'u-7')\`, [idMigas])), /foreign key constraint/);
});

test('nomor unik per tenant, bukan global', async () => {
  await assert.rejects(denganTenant(db, 'tambang-a', (tx) => tx.query(
    \`insert into insiden (tenant_id, nomor, judul, kemungkinan, konsekuensi) values ('tambang-a', 'INS-101', 'duplikat', 1, 1)\`)),
  /duplicate key value violates unique constraint/);
});

test('role pelaporan (BYPASSRLS) membaca semua tenant tetapi tidak bisa menulis', async () => {
  await db.exec('set role pelaporan');
  assert.equal((await daftarNomor()).length, 3);
  await assert.rejects(db.query(\`update insiden set status = 'ditutup'\`), /permission denied/);
});

test('view milik superuser menembus RLS; security_invoker menutupnya', async () => {
  await db.exec(\`
    create view insiden_terbuka as select tenant_id, nomor from insiden where status = 'terbuka';
    create view insiden_terbuka_aman with (security_invoker = true) as
      select tenant_id, nomor from insiden where status = 'terbuka';
    grant select on insiden_terbuka, insiden_terbuka_aman to aplikasi;\`);
  const lihat = (view: string) => denganTenant(db, 'tambang-a', async (tx) =>
    (await tx.query<{ tenant_id: string }>(\`select tenant_id from \${view} order by tenant_id\`)).rows.map((r) => r.tenant_id));
  assert.deepEqual(await lihat('insiden_terbuka'), ['migas-b', 'tambang-a']); // bocor
  assert.deepEqual(await lihat('insiden_terbuka_aman'), ['tambang-a']);
});`, 'ts'),
    callout('info', 'Konsekuensi pemeriksaan foreign key', 'Dokumentasi PostgreSQL menyebut pemeriksaan integritas referensial (unique, primary key, foreign key) selalu melewati row security demi integritas data, dan mengingatkan risiko "covert channel" lewat pemeriksaan itu. Test di atas membuktikannya: insert ke tabel dengan foreign key biasa berhasil menunjuk insiden tenant lain.'),
    heading('Lapisan aplikasi di .NET: filter tenant EF Core 10'),
    paragraph('Di stack .NET, lapisan aplikasi biasanya berupa global query filter di `DbContext`, dengan RLS sebagai jaring pengaman di database. Sejak EF Core 10 satu entity bisa punya beberapa filter bernama, sehingga filter soft delete bisa dimatikan tanpa ikut mematikan filter tenant. Potongan berikut mengikuti dokumentasi EF Core dan tidak dikompilasi di lab ini (SDK .NET belum terpasang di mesin uji).'),
    code('Ilustrasi dari dokumentasi EF Core 10 (belum dikompilasi)', `modelBuilder.Entity<Insiden>()
    .HasQueryFilter("Tenant", i => i.TenantId == _tenant.Id)
    .HasQueryFilter("SoftDelete", i => !i.Dihapus);

// Layar arsip: matikan soft delete saja, filter tenant tetap aktif.
var arsip = await db.Insiden.IgnoreQueryFilters(["SoftDelete"]).ToListAsync();`, 'csharp'),
    callout('warn', 'Filter aplikasi saja tidak cukup', '`IgnoreQueryFilters()` tanpa argumen mematikan semua filter, SQL mentah tidak tersaring, dan job latar sering berjalan tanpa konteks request. Karena itu RLS tetap dipasang sebagai lapisan terakhir, dan pemanggilan `IgnoreQueryFilters` tanpa nama dilarang di kode fitur (aturan CLAUDE.md + review).'),
    heading('Test lintas tenant per fitur'),
    list([
      'Daftar: tenant B tidak melihat data tenant A, termasuk lewat filter, pencarian, paginasi, dan ekspor.',
      'Baca by id: 404 yang identik dengan "tidak ada" (bukan 403 yang mengonfirmasi keberadaan).',
      'Ubah/hapus: 404, dan data tenant A tidak berubah (cek langsung di database).',
      'Buat yang mereferensikan id tenant lain: ditolak dan tidak ada baris baru.',
      'Tenant dari input klien (header, body) diabaikan.',
      'Job latar, cache, dan berkas: kunci memuat tenant; tenant A tidak bisa mengunduh berkas tenant B lewat URL yang ditebak.',
    ]),
    heading('Noisy neighbor dan operasi'),
    table(['Masalah', 'Langkah'], [
      ['Satu tenant besar memperlambat semua', 'Rate limit dan kuota per tenant, `statement_timeout`, index yang diawali `tenant_id`, pindahkan tenant besar ke silo'],
      ['Migrasi skema di banyak tenant', 'Pola expand → migrate → contract, migrasi kompatibel mundur, runner yang bisa dilanjutkan per tenant (silo)'],
      ['Tenant keluar', 'Ekspor data lengkap, penghapusan terjadwal, bukti penghapusan'],
      ['Investigasi insiden', 'Metrik dan log per tenant, audit akses lintas tenant oleh staf internal'],
    ]),
    ...cekPemahaman(
      soal('AIN-17', 'Mengapa koneksi aplikasi tidak boleh memakai role pemilik tabel?',
        'Pemilik tabel melewati RLS kecuali tabelnya `FORCE ROW LEVEL SECURITY`, sedangkan superuser dan role `BYPASSRLS` selalu melewatinya. Policy jadi tidak berlaku tanpa ada pesan apa pun. Pisahkan role untuk aplikasi, migrasi, dan laporan.'),
      soal('AIN-18', 'Middleware menjalankan `SET app.tenant_id = ...` di awal setiap request. Apa risikonya bila memakai connection pool?',
        'Nilainya menempel di koneksi, bukan di request. Request berikutnya yang mendapat koneksi yang sama tetapi lupa mengeset tenant, atau gagal sebelum sempat mengeset, akan membaca data tenant sebelumnya. Pakai `SET LOCAL` atau `set_config(..., true)` di dalam transaksi supaya nilainya hilang saat commit atau rollback.'),
      soal('AIN-19', 'Bagaimana foreign key biasa bisa membocorkan data walaupun RLS aktif?',
        'Pemeriksaan foreign key melewati RLS. Tenant A bisa menyisipkan baris yang menunjuk ID milik tenant B dan berhasil, sedangkan ID acak gagal dengan foreign key violation, sehingga perbedaan itu menjadi oracle keberadaan data. Foreign key komposit `(tenant_id, id)` menutup keduanya.'),
      soal('AIN-20', 'Kapan model silo lebih tepat daripada pool?',
        'Saat tenant butuh isolasi fisik, residensi data di region tertentu, kunci enkripsi sendiri, atau bebannya besar dan tidak boleh mengganggu tenant lain. Harganya biaya infrastruktur dan operasi yang lebih tinggi (migrasi dan monitoring per database), jadi biasanya hanya untuk tier enterprise.'),
      soal('AIN-21', 'View laporan dibuat oleh alat migrasi yang berjalan sebagai superuser. Apa masalahnya?',
        'Secara bawaan view berjalan dengan hak pemiliknya. Karena pemiliknya superuser, RLS dilewati dan semua tenant terlihat oleh siapa pun yang boleh membaca view itu. Buat view dengan `security_invoker = true` atau pastikan pemiliknya role yang tunduk RLS.'),
      soal('AIN-22', 'Test lintas tenant minimal untuk `GET` dan `PUT /insiden/{id}`?',
        'Dengan token tenant B: GET mengembalikan 404 identik dengan ID yang tidak ada; PUT mengembalikan 404 dan data tenant A di database tidak berubah; daftar dan pencarian tidak memuat data A; header atau body yang menyebut tenant lain diabaikan.'),
    ),
    ...practice('ain-multi-tenant', [
      'Jalankan `node --test test/rls.test.ts` dan jelaskan setiap test dengan kata-katamu sendiri.',
      'Tambah satu tabel baru (misalnya `lampiran`) dengan RLS, FORCE, foreign key komposit, dan test lintas tenant.',
      'Gambar diagram isolasi berlapis untuk produk yang pernah kamu bangun.',
    ]),
    references(
      ['PostgreSQL: Row Security Policies', 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html'],
      ['PostgreSQL: CREATE VIEW (security_invoker)', 'https://www.postgresql.org/docs/current/sql-createview.html'],
      ['EF Core: Global Query Filters', 'https://learn.microsoft.com/en-us/ef/core/querying/filters'],
      ['AWS SaaS Lens: silo, bridge, pool', 'https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/saas-lens.html'],
    ),
  ],
};

export const aiNativeModulesA: ModulAin[] = [petaJd, claudeCode, presisiSkeptis, multiTenant];
