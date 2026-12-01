import { callout, code, heading, paragraph, practice, references, table } from './lesson-kit';
import { aiNativeSource, cekPemahaman, list, type ModulAin, soal, steps, TRACK_AIN } from './ai-native-kit';

/* Track "Senior AI Native Software Engineer": AN5 … AN8. Kode dari labs/ai-native/saas-hse (diuji). */

const base = { track: TRACK_AIN, source: aiNativeSource };

/* ───────────── AN5. SPA + API di cloud ───────────── */

const spaApi: ModulAin = {
  ...base,
  id: 'ain-spa-api-cloud',
  title: 'SPA + API di Cloud: Vue, ASP.NET Core, PostgreSQL & AWS dengan Test sebagai Bagian Fitur',
  summary: 'Arsitektur referensi di AWS beserta trade-off Fargate vs Lambda, auth SPA (Authorization Code + PKCE, BFF, klaim tenant), API dengan 9 test per fitur, klien SPA yang aman saat pengguna berganti tenant (teruji), strategi test per lapisan untuk .NET dan Vue, serta peta Java/Spring → .NET.',
  duration: '2 jam', level: 'Med',
  blocks: [
    heading('Arsitektur referensi'),
    table(['Lapisan', 'Pilihan umum di AWS', 'Catatan multi-tenant'], [
      ['SPA (Vue + Vite)', 'S3 + CloudFront dengan Origin Access Control; WAF di depan', 'Build sama untuk semua tenant; branding per tenant dimuat dari API'],
      ['API (ASP.NET Core)', 'ECS Fargate di belakang ALB, atau Lambda di belakang API Gateway', 'Tenant dari JWT; rate limit per tenant'],
      ['Identitas', 'Amazon Cognito atau IdP pelanggan via OIDC/SAML', 'Klaim tenant di token; satu pengguna bisa anggota beberapa tenant'],
      ['Database', 'Amazon RDS / Aurora PostgreSQL; RDS Proxy bila banyak koneksi pendek (Lambda)', 'RLS + role terpisah (AN4); silo untuk tier enterprise'],
      ['Berkas', 'S3 dengan prefix per tenant + presigned URL berumur pendek', 'Kunci objek memuat tenant; cek kepemilikan sebelum membuat URL'],
      ['Asinkron', 'SQS / EventBridge', '`tenant_id` di setiap pesan; worker mengeset konteks tenant'],
      ['Rahasia & konfigurasi', 'Secrets Manager / Parameter Store', 'Tidak ada rahasia di image atau repo'],
      ['Observability', 'CloudWatch, X-Ray atau OpenTelemetry', '`tenant_id` di trace dan log, tanpa data pribadi'],
      ['CI/CD & IaC', 'GitHub Actions dengan OIDC ke IAM role; CDK atau Terraform', 'Tanpa access key jangka panjang di CI'],
    ]),
    table(['Kriteria', 'ECS Fargate', 'Lambda'], [
      ['Pola trafik', 'Stabil, latensi konsisten', 'Bursty, bisa turun ke nol'],
      ['Koneksi PostgreSQL', 'Pool stabil per task', 'Banyak koneksi pendek → butuh RDS Proxy'],
      ['Cold start', 'Tidak ada setelah task jalan', 'Ada; terasa untuk runtime yang berat'],
      ['Biaya', 'Bayar task yang berjalan (ada biaya minimum)', 'Bayar per request dan durasi'],
      ['Proses panjang & WebSocket', 'Cocok', 'Batas waktu eksekusi; perlu layanan lain'],
    ]),
    callout('tip', 'Cara menjawab "Lambda or containers?"', 'Jangan memilih berdasarkan tren. Sebutkan pola trafik, cara aplikasi memakai koneksi database, kebutuhan latensi, dan siapa yang mengoperasikan. Untuk API .NET yang memakai EF Core dan pool koneksi, dengan trafik jam kerja yang stabil, Fargate biasanya lebih sederhana; Lambda unggul untuk pekerjaan event-driven dan trafik yang sangat bergelombang.'),
    heading('Auth untuk SPA dan klaim tenant'),
    list([
      'SPA memakai Authorization Code + PKCE (detail di [Autentikasi](#web.sec-autentikasi)). Token disimpan di memori, atau pakai pola BFF: token tinggal di server dan browser hanya memegang cookie HttpOnly + SameSite.',
      'API memverifikasi JWT: tanda tangan lewat JWKS, `iss`, `aud`, `exp`, lalu mengambil tenant dari klaim. Untuk pengguna yang anggota beberapa tenant, server memeriksa keanggotaan sebelum menerima pilihan tenant.',
      'Header seperti `X-Tenant-Id` dari klien tidak pernah dipercaya; test di bawah membuktikan header itu diabaikan.',
    ]),
    code('saas-hse/src/token.ts', `import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Token minimal (HMAC-SHA256) supaya lab tanpa dependensi. Di produksi: JWT dari IdP
 * (mis. Amazon Cognito) yang diverifikasi dengan JWKS, issuer, audience, dan exp.
 */
export type Peran = 'pengamat' | 'supervisor';
export type Klaim = { sub: string; tenant: string; peran: Peran; exp: number };

export function terbitkan(klaim: Klaim, rahasia: string): string {
  const isi = Buffer.from(JSON.stringify(klaim)).toString('base64url');
  const tanda = createHmac('sha256', rahasia).update(isi).digest('base64url');
  return \`\${isi}.\${tanda}\`;
}

export function verifikasi(token: string | undefined, rahasia: string, sekarangMs = Date.now()): Klaim | null {
  const [isi, tanda, ...sisa] = (token ?? '').split('.');
  if (!isi || !tanda || sisa.length > 0) return null;
  const harus = createHmac('sha256', rahasia).update(isi).digest();
  const dapat = Buffer.from(tanda, 'base64url');
  if (dapat.length !== harus.length || !timingSafeEqual(dapat, harus)) return null;
  const klaim = JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as Klaim;
  return klaim.exp * 1000 > sekarangMs ? klaim : null;
}`, 'ts'),
    heading('API dengan test sebagai bagian fitur'),
    paragraph('Fitur "tambah tindakan korektif" dianggap selesai bila test berikut ada dan hijau: jalur sukses, validasi per field, otorisasi peran, lintas tenant (404 tanpa baris baru), dan request paralel dua tenant. Test memakai PostgreSQL sungguhan (PGlite), bukan mock, sehingga RLS dan konteks tenant ikut diuji. Di .NET padanannya `WebApplicationFactory` + Testcontainers PostgreSQL.'),
    code('saas-hse/src/api.ts', `import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import { denganTenant } from './tenant-db.ts';
import { verifikasi, type Klaim } from './token.ts';

type Jawaban = { status: number; isi: unknown };

export function buatApi(db: PGlite, rahasia: string, hariIni = () => new Date().toISOString().slice(0, 10)) {
  return createServer(async (req, res) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer /, '');
      const klaim = verifikasi(token, rahasia);
      if (!klaim) return kirim(res, { status: 401, isi: { pesan: 'token tidak valid' } });
      // Tenant hanya dari token yang terverifikasi. Header seperti X-Tenant-Id diabaikan.
      kirim(res, await rute(db, klaim, req, hariIni()));
    } catch (e) {
      console.error('galat internal', e); // detail hanya di log server
      kirim(res, { status: 500, isi: { pesan: 'kesalahan internal' } });
    }
  });
}

async function rute(db: PGlite, klaim: Klaim, req: IncomingMessage, hariIni: string): Promise<Jawaban> {
  const url = new URL(req.url ?? '/', 'http://lokal');
  const cocok = url.pathname.match(/^\\/api\\/insiden(?:\\/([A-Z]{3}-\\d{1,6})(\\/tindakan)?)?$/);
  if (!cocok) return { status: 404, isi: { pesan: 'tidak ditemukan' } };
  const [, nomor, tindakan] = cocok;

  if (req.method === 'GET' && !nomor) {
    const status = url.searchParams.get('status');
    const rows = await denganTenant(db, klaim.tenant, async (tx) => (await tx.query(
      \`select nomor, judul, kemungkinan * konsekuensi as skor, status from insiden
        where ($1::text is null or status = $1) order by nomor\`, [status])).rows);
    return { status: 200, isi: rows };
  }
  if (req.method === 'GET' && nomor && !tindakan) {
    const [row] = await denganTenant(db, klaim.tenant, async (tx) =>
      (await tx.query('select nomor, judul, status from insiden where nomor = $1', [nomor])).rows);
    // Milik tenant lain dan tidak ada dijawab sama: 404, supaya keberadaan data tidak bocor.
    return row ? { status: 200, isi: row } : { status: 404, isi: { pesan: 'insiden tidak ditemukan' } };
  }
  if (req.method === 'POST' && nomor && tindakan) {
    if (klaim.peran !== 'supervisor') return { status: 403, isi: { pesan: 'butuh peran supervisor' } };
    const body = await bacaJson(req);
    const galat = validasiTindakan(body, hariIni);
    if (Object.keys(galat).length > 0) return { status: 400, isi: { pesan: 'input tidak valid', galat } };
    const { deskripsi, tenggat } = body as { deskripsi: string; tenggat: string };
    return denganTenant(db, klaim.tenant, async (tx) => {
      const [insiden] = (await tx.query<{ id: string }>('select id from insiden where nomor = $1', [nomor])).rows;
      if (!insiden) return { status: 404, isi: { pesan: 'insiden tidak ditemukan' } };
      const [baru] = (await tx.query<{ id: string }>(
        \`insert into tindakan (tenant_id, insiden_id, deskripsi, tenggat, dibuat_oleh)
         values ($1, $2, $3, $4, $5) returning id\`,
        [klaim.tenant, insiden.id, deskripsi.trim(), tenggat, klaim.sub])).rows;
      return { status: 201, isi: { id: baru!.id, insiden: nomor, tenggat } };
    });
  }
  return { status: 405, isi: { pesan: 'metode tidak didukung' } };
}

export function validasiTindakan(body: unknown, hariIni: string): Record<string, string> {
  const galat: Record<string, string> = {};
  const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof b.deskripsi !== 'string' || b.deskripsi.trim().length < 10 || b.deskripsi.length > 500) {
    galat.deskripsi = 'wajib 10-500 karakter';
  }
  if (!tanggalIso(b.tenggat)) galat.tenggat = 'tanggal valid YYYY-MM-DD';
  else if (b.tenggat < hariIni) galat.tenggat = 'tidak boleh sebelum hari ini';
  return galat;
}

function tanggalIso(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(s)) return false;
  const t = Date.parse(\`\${s}T00:00:00Z\`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s; // menolak 2026-02-30
}

async function bacaJson(req: IncomingMessage): Promise<unknown> {
  let teks = '';
  for await (const potong of req) {
    teks += potong;
    if (teks.length > 10_000) return null;
  }
  try {
    return JSON.parse(teks);
  } catch {
    return null;
  }
}

function kirim(res: ServerResponse, { status, isi }: Jawaban) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(isi));
}`, 'ts'),
    code('saas-hse/test/api.test.ts', `import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/skema.ts';
import { buatApi } from '../src/api.ts';
import { terbitkan, type Klaim } from '../src/token.ts';

const RAHASIA = 'rahasia-khusus-test';
let db: PGlite;
let server: Server;
let dasar: string;

before(async () => {
  db = await buatDb();
  server = buatApi(db, RAHASIA, () => '2026-12-01');
  await new Promise<void>((siap) => server.listen(0, '127.0.0.1', siap));
  dasar = \`http://127.0.0.1:\${(server.address() as AddressInfo).port}\`;
});
after(async () => {
  server.close();
  await db.close();
});

const token = (klaim: Partial<Klaim> = {}) => terbitkan(
  { sub: 'u-7', tenant: 'tambang-a', peran: 'supervisor', exp: Math.floor(Date.now() / 1000) + 600, ...klaim }, RAHASIA);

async function minta(path: string, opsi: { klaim?: Partial<Klaim>; token?: string; method?: string; body?: string; headers?: Record<string, string> } = {}) {
  const res = await fetch(dasar + path, {
    method: opsi.method ?? 'GET',
    body: opsi.body,
    headers: { authorization: \`Bearer \${opsi.token ?? token(opsi.klaim)}\`, 'content-type': 'application/json', ...opsi.headers },
  });
  return { status: res.status, isi: await res.json() as any };
}

test('daftar insiden hanya milik tenant di token', async () => {
  const { status, isi } = await minta('/api/insiden');
  assert.equal(status, 200);
  assert.deepEqual(isi.map((i: any) => [i.nomor, i.skor]), [['INS-101', 20], ['INS-102', 6]]);
});

test('header X-Tenant-Id dari klien diabaikan', async () => {
  const { isi } = await minta('/api/insiden', { headers: { 'x-tenant-id': 'migas-b' } });
  assert.deepEqual(isi.map((i: any) => i.judul), ['Hampir tertabrak dump truck di haul road', 'Tergelincir di tangga conveyor']);
});

test('token hilang, dipalsukan, atau kedaluwarsa: 401', async () => {
  const asli = token();
  const palsu = \`\${Buffer.from(JSON.stringify({ sub: 'x', tenant: 'migas-b', peran: 'supervisor', exp: 9999999999 })).toString('base64url')}.\${asli.split('.')[1]}\`;
  for (const t of ['', palsu, token({ exp: Math.floor(Date.now() / 1000) - 1 })]) {
    assert.equal((await minta('/api/insiden', { token: t })).status, 401);
  }
});

test('insiden tenant lain dijawab 404, sama persis dengan yang tidak ada', async () => {
  const lain = await minta('/api/insiden/INS-102', { klaim: { tenant: 'migas-b' } });
  const tidakAda = await minta('/api/insiden/INS-999', { klaim: { tenant: 'migas-b' } });
  assert.deepEqual(lain, tidakAda);
  assert.equal(lain.status, 404);
});

test('filter status', async () => {
  const { isi } = await minta('/api/insiden?status=terbuka');
  assert.deepEqual(isi.map((i: any) => i.nomor), ['INS-101']);
});

test('tambah tindakan: pengamat 403, supervisor 201 dan tercatat untuk tenant di token', async () => {
  const body = JSON.stringify({ deskripsi: 'Pasang spotter dan rambu di persimpangan haul road', tenggat: '2026-12-02' });
  assert.equal((await minta('/api/insiden/INS-101/tindakan', { method: 'POST', body, klaim: { peran: 'pengamat' } })).status, 403);

  const { status, isi } = await minta('/api/insiden/INS-101/tindakan', { method: 'POST', body });
  assert.equal(status, 201);
  const [baris] = (await db.query<{ tenant_id: string; dibuat_oleh: string; judul: string }>(
    \`select t.tenant_id, t.dibuat_oleh, i.judul from tindakan t join insiden i on i.id = t.insiden_id where t.id = $1\`, [isi.id])).rows;
  assert.deepEqual(baris, { tenant_id: 'tambang-a', dibuat_oleh: 'u-7', judul: 'Hampir tertabrak dump truck di haul road' });
});

test('validasi input mengembalikan 400 per field', async () => {
  const kasus: [unknown, Record<string, string>][] = [
    [{ deskripsi: 'pendek', tenggat: '2026-12-05' }, { deskripsi: 'wajib 10-500 karakter' }],
    [{ deskripsi: 'Ganti anak tangga yang aus', tenggat: '2026-02-30' }, { tenggat: 'tanggal valid YYYY-MM-DD' }],
    [{ deskripsi: 'Ganti anak tangga yang aus', tenggat: '2026-11-30' }, { tenggat: 'tidak boleh sebelum hari ini' }],
  ];
  for (const [body, galat] of kasus) {
    const { status, isi } = await minta('/api/insiden/INS-102/tindakan', { method: 'POST', body: JSON.stringify(body) });
    assert.equal(status, 400);
    assert.deepEqual(isi.galat, galat);
  }
  assert.equal((await minta('/api/insiden/INS-102/tindakan', { method: 'POST', body: '{bukan json' })).status, 400);
});

test('tindakan untuk insiden tenant lain: 404 dan tidak ada baris baru', async () => {
  const sebelum = (await db.query('select 1 from tindakan')).rows.length;
  const { status } = await minta('/api/insiden/INS-102/tindakan', {
    method: 'POST', klaim: { tenant: 'migas-b' },
    body: JSON.stringify({ deskripsi: 'Mencoba menulis ke tenant lain', tenggat: '2026-12-10' }),
  });
  assert.equal(status, 404);
  assert.equal((await db.query('select 1 from tindakan')).rows.length, sebelum);
});

test('request paralel dua tenant tidak saling bocor', async () => {
  const hasil = await Promise.all(Array.from({ length: 20 }, (_, i) => {
    const tenant = i % 2 === 0 ? 'tambang-a' : 'migas-b';
    return minta('/api/insiden', { klaim: { tenant } }).then((r) => [tenant, r.isi.length]);
  }));
  for (const [tenant, jumlah] of hasil) assert.equal(jumlah, tenant === 'tambang-a' ? 2 : 1);
});`, 'ts'),
    heading('Klien SPA saat pengguna berganti tenant'),
    paragraph('Bug yang sering lolos di SPA multi-tenant: pengguna berpindah dari tenant A ke B saat request A masih berjalan, lalu respons A datang belakangan dan ditampilkan di layar B. Atau data A masih tersimpan di cache store. Klien di bawah mengunci cache per tenant, membatalkan request lama dengan `AbortController`, dan membuang respons yang datang setelah tenant berganti. Di Vue, klien ini dipegang store Pinia; saat tenant berganti, semua store yang memegang data tenant di-reset.'),
    code('saas-hse/src/klien-spa.ts', `/**
 * Klien API untuk SPA (dipakai dari store Pinia atau composable Vue). Tiga aturan multi-tenant:
 * cache dikunci per tenant, ganti tenant membatalkan request yang masih jalan,
 * dan respons yang datang setelah tenant berganti dibuang.
 */
export type Sesi = { tenant: string; token: string };

export function buatKlienSpa(dasarUrl: string, fetchFn: typeof fetch = fetch) {
  let sesi: Sesi | null = null;
  let generasi = 0;
  let pembatal = new AbortController();
  const cache = new Map<string, unknown>();

  return {
    gantiSesi(baru: Sesi) {
      pembatal.abort();
      pembatal = new AbortController();
      generasi += 1;
      cache.clear();
      sesi = baru;
    },
    async ambil<T>(path: string): Promise<T> {
      if (!sesi) throw new Error('belum masuk');
      const kunci = \`\${sesi.tenant}:\${path}\`;
      if (cache.has(kunci)) return cache.get(kunci) as T;
      const gen = generasi;
      const res = await fetchFn(dasarUrl + path, {
        headers: { authorization: \`Bearer \${sesi.token}\` },
        signal: pembatal.signal,
      });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const data = (await res.json()) as T;
      if (gen !== generasi) throw new DOMException('tenant sudah berganti', 'AbortError');
      cache.set(kunci, data);
      return data;
    },
  };
}`, 'ts'),
    code('saas-hse/test/klien-spa.test.ts', `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buatKlienSpa } from '../src/klien-spa.ts';

type Panggilan = { url: string; auth: string; signal: AbortSignal; lepas: (data: unknown) => void };

function fetchTertunda() {
  const antre: Panggilan[] = [];
  const fetchFn = ((url: string, init: RequestInit) => new Promise<Response>((selesai, gagal) => {
    const signal = init.signal!;
    signal.addEventListener('abort', () => gagal(signal.reason));
    antre.push({
      url, signal, auth: (init.headers as Record<string, string>).authorization,
      lepas: (data) => selesai(new Response(JSON.stringify(data), { status: 200 })),
    });
  })) as typeof fetch;
  return { fetchFn, antre };
}

test('token tenant aktif dikirim dan hasil di-cache per tenant', async () => {
  const { fetchFn, antre } = fetchTertunda();
  const klien = buatKlienSpa('https://api.contoh', fetchFn);
  klien.gantiSesi({ tenant: 'tambang-a', token: 'tok-a' });
  const janji = klien.ambil<string[]>('/api/insiden');
  antre[0]!.lepas(['INS-101']);
  assert.deepEqual(await janji, ['INS-101']);
  assert.equal(antre[0]!.auth, 'Bearer tok-a');
  assert.deepEqual(await klien.ambil('/api/insiden'), ['INS-101']); // dari cache
  assert.equal(antre.length, 1);
});

test('ganti tenant: request lama dibatalkan dan cache tenant lama tidak terpakai', async () => {
  const { fetchFn, antre } = fetchTertunda();
  const klien = buatKlienSpa('https://api.contoh', fetchFn);
  klien.gantiSesi({ tenant: 'tambang-a', token: 'tok-a' });
  const lama = klien.ambil('/api/insiden');
  klien.gantiSesi({ tenant: 'migas-b', token: 'tok-b' });
  await assert.rejects(lama, { name: 'AbortError' });
  assert.equal(antre[0]!.signal.aborted, true);

  const baru = klien.ambil<string[]>('/api/insiden');
  antre[1]!.lepas(['INS-101 (migas-b)']);
  assert.deepEqual(await baru, ['INS-101 (migas-b)']);
  assert.equal(antre[1]!.auth, 'Bearer tok-b');
});

test('respons yang tidak bisa dibatalkan tetapi datang terlambat tetap dibuang', async () => {
  const klien = buatKlienSpa('https://api.contoh', (async () => {
    await new Promise((r) => setTimeout(r, 20));
    return new Response(JSON.stringify(['data tambang-a']), { status: 200 });
  }) as typeof fetch); // fetch palsu ini mengabaikan signal
  klien.gantiSesi({ tenant: 'tambang-a', token: 'tok-a' });
  const lama = klien.ambil('/api/insiden');
  klien.gantiSesi({ tenant: 'migas-b', token: 'tok-b' });
  await assert.rejects(lama, { name: 'AbortError', message: 'tenant sudah berganti' });
});`, 'ts'),
    heading('Strategi test per lapisan'),
    table(['Lapisan', '.NET', 'Vue', 'Yang diuji'], [
      ['Unit', 'xUnit', 'Vitest', 'Aturan domain: matriks risiko, tenggat CAPA, validasi'],
      ['Integrasi API', '`WebApplicationFactory` + Testcontainers PostgreSQL', 'n/a', 'Endpoint + database + RLS + otorisasi, termasuk lintas tenant'],
      ['Kontrak', 'OpenAPI dari API', 'Klien TypeScript hasil generate', 'Perubahan kontrak yang merusak terdeteksi di CI'],
      ['Komponen', 'n/a', 'Vue Test Utils + Vitest', 'State loading/gagal/kosong, validasi form'],
      ['End-to-end', 'Playwright', 'Playwright', '1–3 perjalanan kritis: lapor insiden, tambah CAPA, ganti tenant'],
    ]),
    heading('Peta Java/Spring → .NET'),
    paragraph('Untuk engineer Java, kebanyakan konsep punya padanan langsung. Per 1 Desember 2026: .NET 10 adalah rilis LTS, .NET 11 (STS) rilis 10 November 2026, dan keduanya didukung sampai 14 November 2028; .NET 8 dan 9 sudah habis masa dukungannya pada 10 November 2026.'),
    table(['Java / Spring', '.NET / ASP.NET Core'], [
      ['Spring Boot, `@RestController`', 'ASP.NET Core: minimal API (`MapGet`, `MapPost`) atau controller `[ApiController]`'],
      ['Spring DI (`@Component`, scope)', 'DI bawaan: `AddSingleton`, `AddScoped`, `AddTransient`'],
      ['Servlet filter / `HandlerInterceptor`', 'Middleware, endpoint filter'],
      ['JPA / Hibernate, Spring Data', 'EF Core (`DbContext`, LINQ), Dapper untuk SQL mentah'],
      ['Flyway / Liquibase', 'EF Core migrations (atau tetap Flyway/DbUp)'],
      ['`@Transactional`', 'Unit of work `SaveChanges`, `BeginTransactionAsync` untuk transaksi eksplisit'],
      ['Bean Validation', 'DataAnnotations atau FluentValidation'],
      ['Spring Security (JWT resource server)', '`AddAuthentication().AddJwtBearer()`, authorization policy'],
      ['`application.yml` + `@ConfigurationProperties`', '`appsettings.json` + options pattern'],
      ['JUnit 5, Mockito', 'xUnit, NSubstitute atau Moq'],
      ['`@SpringBootTest` + MockMvc', '`WebApplicationFactory<Program>` + `HttpClient`'],
      ['Testcontainers', 'Testcontainers for .NET'],
      ['`CompletableFuture`, virtual thread', '`async`/`await`, `Task`'],
      ['Stream API', 'LINQ'],
      ['Actuator, Micrometer', 'Health checks, OpenTelemetry'],
    ]),
    paragraph('Pendalaman: [Minimal API](#csharp.cs-aspnet-minimal-api), [EF Core & PostgreSQL](#csharp.cs-ef-core), [Middleware & JWT](#csharp.cs-auth-middleware), [Testing xUnit & WebApplicationFactory](#csharp.cs-testing-xunit); untuk Vue: [Komponen & Composables](#js.jse-vue-komponen), [Pinia & Vue Router](#js.jse-vue-pinia-router).'),
    ...cekPemahaman(
      soal('AIN-23', 'Mengapa tenant tidak boleh diambil dari header `X-Tenant-Id`, walaupun request sudah login?',
        'Header dikendalikan klien. Pengguna tenant A cukup mengganti header untuk membaca data tenant B. Tenant harus berasal dari klaim token yang diverifikasi; bila pengguna boleh memilih tenant, server memeriksa keanggotaannya lebih dulu.'),
      soal('AIN-24', 'API .NET dengan EF Core dan trafik jam kerja yang stabil: Lambda atau ECS Fargate?',
        'Biasanya Fargate: pool koneksi stabil, tanpa cold start, latensi konsisten, dan mudah menjalankan proses panjang. Lambda cocok untuk trafik bergelombang atau event-driven, tetapi untuk PostgreSQL perlu RDS Proxy karena banyak koneksi pendek. Sebutkan juga siapa yang mengoperasikan dan pola biayanya.'),
      soal('AIN-25', 'Bug apa yang dicegah aturan "respons yang datang setelah tenant berganti dibuang" di klien SPA?',
        'Request untuk tenant A masih berjalan saat pengguna pindah ke tenant B, lalu responsnya datang belakangan dan ditampilkan di konteks B. Akibatnya data tenant A tampil di layar tenant B, atau tersimpan di cache B.'),
      soal('AIN-26', 'Apa padanan `@SpringBootTest` + MockMvc di .NET?',
        '`WebApplicationFactory<Program>` yang menjalankan aplikasi di TestServer dalam proses, lalu diuji lewat `HttpClient`. Dependensi bisa diganti lewat `ConfigureTestServices`, dan database nyata disediakan Testcontainers PostgreSQL.'),
      soal('AIN-27', 'Apa isi "definition of done" untuk endpoint baru di SaaS multi-tenant?',
        'Test jalur sukses, validasi, otorisasi peran, dan lintas tenant; migrasi yang kompatibel mundur; log dan metrik tanpa data pribadi; kontrak OpenAPI diperbarui; feature flag bila rilisnya bertahap. Semua dijalankan di CI, bukan hanya di laptop.'),
      soal('AIN-28', 'Mengapa token di SPA sebaiknya tidak disimpan di localStorage?',
        'Skrip apa pun yang berhasil berjalan di halaman (XSS, dependensi yang tersusupi) bisa membaca localStorage dan mengirim token ke luar. Simpan token di memori dengan masa berlaku pendek, atau pakai pola BFF dengan cookie HttpOnly + SameSite.'),
    ),
    ...practice('ain-spa-api', [
      'Jalankan `test/api.test.ts` dan `test/klien-spa.test.ts`; tambah test untuk endpoint baru `GET /api/insiden/{nomor}/tindakan`.',
      'Gambar arsitektur 6 kotak (SPA, API, IdP, database, berkas, antrean) dan tandai di mana tenant diperiksa.',
      'Latih penjelasan peta Java → .NET untuk lima baris pertama tabel.',
    ]),
    references(
      ['CloudFront Origin Access Control', 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html'],
      ['Amazon RDS Proxy', 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html'],
      ['ASP.NET Core integration tests', 'https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests'],
      ['.NET support policy', 'https://dotnet.microsoft.com/en-us/platform/support/policy'],
    ),
  ],
};

/* ───────────── AN6. Domain risk & HSE ───────────── */

const domainHse: ModulAin = {
  ...base,
  id: 'ain-domain-hse',
  title: 'Domain Risk & HSE untuk Engineer: Istilah, Matriks Risiko, Indikator & Fitur yang Sering Dibangun',
  summary: 'Bahasa pengguna HSE dan sektor resources: hazard vs risk, matriks risiko 5x5, hierarki kontrol, critical control management (ICMM), siklus insiden dan CAPA, indikator LTIFR/TRIFR/TRIR dengan perhitungan teruji, fitur yang lazim (offline-first, izin kerja, audit trail), dan tempat AI yang aman di aplikasi keselamatan.',
  duration: '45 menit', level: 'Easy',
  blocks: [
    paragraph('HSE (health, safety, environment) dan risk software dipakai perusahaan tambang, migas, energi, dan konstruksi untuk mencatat insiden, menilai risiko, mengelola izin kerja, dan melapor ke regulator. Interviewer tidak mengharapkan kamu ahli K3, tetapi engineer yang paham istilahnya akan bertanya hal yang tepat dan merancang data dengan benar.'),
    heading('Istilah inti'),
    table(['Istilah', 'Arti singkat', 'Implikasi ke software'], [
      ['Hazard', 'Sumber potensi bahaya (dump truck bergerak, gas H2S)', 'Entitas sendiri di register; dipakai berulang di banyak penilaian'],
      ['Risk', 'Kemungkinan × konsekuensi hazard itu terwujud', 'Skor dan band per penilaian, dengan riwayat perubahan'],
      ['Incident / near miss', 'Kejadian yang menimbulkan atau hampir menimbulkan cedera, kerusakan, atau dampak lingkungan', 'Formulir cepat dari lapangan; near miss justru didorong untuk dilaporkan'],
      ['LTI, MTI, RWI, first aid', 'Lost time injury, medical treatment injury, restricted work injury, pertolongan pertama', 'Klasifikasi menentukan masuk indikator mana'],
      ['CAPA', 'Corrective and preventive action', 'Workflow dengan pemilik, tenggat, eskalasi, bukti penyelesaian'],
      ['Permit to work (PTW)', 'Izin tertulis untuk pekerjaan berisiko (panas, ketinggian, ruang terbatas)', 'Persetujuan berlapis, status real-time, masa berlaku'],
      ['JSA / JHA, Take 5', 'Analisis bahaya per langkah kerja; cek risiko singkat sebelum mulai', 'Checklist templat per tenant, bisa diisi offline'],
      ['Critical control', 'Kontrol yang mencegah atau membatasi kejadian dengan konsekuensi besar', 'Verifikasi terjadwal; kegagalan memicu tindakan'],
      ['Lead vs lag indicator', 'Ukuran proaktif (inspeksi, verifikasi kontrol) vs hasil (cedera)', 'Dashboard menampilkan keduanya'],
      ['ISO 45001, ISO 31000, ISO 14001', 'Sistem manajemen K3; pedoman manajemen risiko; sistem manajemen lingkungan', 'Fitur audit dan bukti kepatuhan'],
    ]),
    heading('Matriks risiko dan indikator (kode teruji)'),
    paragraph('Skor risiko = kemungkinan × konsekuensi pada skala 1–5. Band dan tenggat di lab ini adalah contoh kebijakan fiktif; tiap perusahaan punya matriks sendiri, jadi di produk nyata nilainya dikonfigurasi per tenant. Test-nya ada di [AN3](#interview.ain-presisi-skeptis) dan dipakai sebagai suite kuat dalam mutation testing.'),
    code('saas-hse/src/risiko.ts', `/** Perhitungan domain HSE. Band dan tenggat adalah contoh kebijakan fiktif; tiap perusahaan punya matriksnya sendiri. */
export type Band = 'rendah' | 'sedang' | 'tinggi' | 'ekstrem';

export function bandRisiko(skor: number): Band {
  if (skor >= 15) return 'ekstrem';
  if (skor >= 10) return 'tinggi';
  if (skor >= 5) return 'sedang';
  return 'rendah';
}

export function skorRisiko(kemungkinan: number, konsekuensi: number): { skor: number; band: Band } {
  for (const [nama, nilai] of [['kemungkinan', kemungkinan], ['konsekuensi', konsekuensi]] as const) {
    if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) throw new RangeError(\`\${nama} harus bilangan bulat 1..5\`);
  }
  const skor = kemungkinan * konsekuensi;
  return { skor, band: bandRisiko(skor) };
}

/** LTIFR/TRIFR gaya Australia: kasus per 1.000.000 jam kerja, dibulatkan 2 desimal. */
export function frekuensiPerJutaJam(jumlahKasus: number, jamKerja: number): number {
  if (jamKerja <= 0) throw new RangeError('jam kerja harus lebih dari 0');
  return Math.round((jumlahKasus * 1_000_000) / jamKerja * 100) / 100;
}

/** TRIR gaya OSHA: kasus per 200.000 jam (100 pekerja x 40 jam x 50 minggu). */
export function trirOsha(jumlahKasus: number, jamKerja: number): number {
  if (jamKerja <= 0) throw new RangeError('jam kerja harus lebih dari 0');
  return Math.round((jumlahKasus * 200_000) / jamKerja * 100) / 100;
}

const HARI_TENGGAT: Record<Band, number> = { ekstrem: 1, tinggi: 7, sedang: 30, rendah: 90 };

/** Tenggat tindakan korektif dari band risiko; tanggal ISO (YYYY-MM-DD), dihitung di UTC. */
export function tenggatCapa(band: Band, dibuka: string): string {
  const tanggal = new Date(\`\${dibuka}T00:00:00Z\`);
  tanggal.setUTCDate(tanggal.getUTCDate() + HARI_TENGGAT[band]);
  return tanggal.toISOString().slice(0, 10);
}

/** Terlambat jika hari ini sudah melewati tenggat; pada hari tenggat belum terlambat. */
export function terlambat(tenggat: string, hariIni: string): boolean {
  return hariIni > tenggat;
}`, 'ts'),
    table(['Indikator', 'Rumus', 'Contoh: 3 kasus, 450.000 jam'], [
      ['LTIFR (Australia)', 'LTI × 1.000.000 ÷ jam kerja', '6,67'],
      ['TRIFR (Australia)', '(LTI + MTI + RWI) × 1.000.000 ÷ jam kerja; sebagian organisasi menambahkan fatalitas', '6,67 bila ketiganya recordable'],
      ['TRIR (OSHA, AS)', 'Recordable × 200.000 ÷ jam kerja (100 pekerja × 40 jam × 50 minggu)', '1,33'],
    ]),
    callout('warn', 'Definisi berbeda antar organisasi', 'Kasus yang dihitung sebagai "recordable" dan basis jamnya (1.000.000 vs 200.000) berbeda antar negara dan perusahaan. Jangan hardcode: simpan definisi indikator sebagai konfigurasi tenant dan tampilkan basisnya di dashboard.'),
    heading('Hierarki kontrol'),
    paragraph('Urutan dari paling efektif ke paling lemah menurut Safe Work Australia: elimination, substitution, isolation, engineering controls, administrative controls, PPE. Di software, setiap kontrol menyimpan jenisnya. Penilaian risiko yang hanya mengandalkan administrative control dan PPE untuk risiko ekstrem layak diberi peringatan.'),
    heading('Critical control management'),
    paragraph('ICMM menerbitkan Health and Safety Critical Control Management Good Practice Guide pada 2015 dan edisi gabungan yang diperbarui pada April 2026. Konsep intinya: identifikasi material unwanted event (MUE), tentukan kontrol kritis yang mencegah atau membatasinya, tetapkan performance requirement, lalu verifikasi secara berkala dengan pemilik yang jelas (MUE owner dan critical control owner). Fitur yang lazim: jadwal verifikasi, checklist per kontrol, dan tindakan otomatis bila verifikasi gagal.'),
    heading('Fitur yang sering dibangun dan implikasi teknisnya'),
    table(['Fitur', 'Implikasi teknis'], [
      ['Laporan insiden dari lapangan', 'Offline-first (PWA atau mobile), ID dibuat di klien (UUID), antrean sinkronisasi, idempotency, penanganan konflik, foto dan lokasi'],
      ['Investigasi & CAPA', 'State machine dengan transisi yang diaudit, tenggat dan eskalasi, notifikasi'],
      ['Risk register', 'Versi dan riwayat penilaian, matriks yang dikonfigurasi per tenant'],
      ['Permit to work', 'Persetujuan berlapis, status real-time, masa berlaku, konflik antar izin di area sama'],
      ['Inspeksi & audit', 'Templat checklist per tenant, skor, temuan menjadi CAPA'],
      ['Laporan regulator & dashboard', 'Data yang tidak bisa diubah diam-diam (audit trail), agregasi per site dan periode, definisi indikator yang dikonfigurasi'],
    ]),
    callout('info', 'Data sensitif', 'Laporan cedera bisa memuat data medis. Batasi akses sesuai kebutuhan, jangan log isi laporan, pakai soft delete dengan retensi (catatan insiden jarang boleh dihapus permanen), dan redaksi data pribadi sebelum teks dikirim ke LLM.'),
    heading('AI di aplikasi keselamatan: di mana aman'),
    table(['Use case', 'Risiko', 'Guardrail'], [
      ['Klasifikasi jenis dan potensi keparahan laporan', 'Insiden serius tergolong ringan sehingga prioritasnya turun', 'Hanya saran; manusia mengonfirmasi; ukur recall per kelas berat'],
      ['Ringkasan investigasi', 'Fakta dihalusinasi', 'Sitasi ke kalimat sumber; ringkasan ditandai sebagai draf'],
      ['Tanya jawab prosedur (RAG)', 'Jawaban dari versi prosedur yang sudah usang', 'Metadata versi dan tanggal; tolak menjawab bila sumber tidak ditemukan'],
      ['Agent yang membuat CAPA', 'Aksi tulis yang salah atau berlebihan', 'Persetujuan manusia per aksi (lihat [Tool Calling LangChain & LangGraph](#llm.aie-tool-calling-langgraph))'],
      ['Membaca laporan dari lapangan', 'Teks laporan berisi instruksi (prompt injection)', 'Perlakukan sebagai data; tool dengan hak minimal; tidak ada aksi tulis tanpa persetujuan'],
    ]),
    ...cekPemahaman(
      soal('AIN-29', 'Apa beda hazard dan risk?',
        'Hazard adalah sumber potensi bahaya, misalnya dump truck yang bergerak di haul road. Risk adalah kombinasi kemungkinan dan konsekuensi hazard itu menimbulkan kerugian, misalnya pekerja tertabrak di persimpangan haul road, dinilai dengan matriks kemungkinan × konsekuensi.'),
      soal('AIN-30', 'Sebuah site mencatat 2 LTI dan 4 kasus recordable dalam 800.000 jam kerja. Berapa LTIFR dan TRIR versi OSHA?',
        'LTIFR = 2 × 1.000.000 ÷ 800.000 = 2,5. TRIR OSHA = 4 × 200.000 ÷ 800.000 = 1,0. Basis 1.000.000 jam dipakai di Australia, sedangkan 200.000 jam dipakai OSHA.'),
      soal('AIN-31', 'Urutkan hierarki kontrol dari paling efektif.',
        'Elimination, substitution, isolation, engineering controls, administrative controls, PPE. PPE paling lemah karena tidak mengendalikan bahaya di sumbernya dan bergantung pada perilaku orang.'),
      soal('AIN-32', 'Mengapa aplikasi pelaporan insiden sering harus offline-first?',
        'Site tambang dan migas sering tanpa sinyal. Laporan harus bisa dibuat di lokasi saat ingatan masih segar, lalu tersinkron nanti. Konsekuensinya: ID dibuat di klien, antrean sinkronisasi, idempotency di server, dan penanganan konflik bila dua orang mengubah data yang sama.'),
      soal('AIN-33', 'Model AI mengklasifikasi tingkat keparahan laporan insiden. Metrik apa yang paling penting?',
        'Recall untuk kelas berat: insiden serius tidak boleh tergolong ringan. Lihat confusion matrix per kelas, bukan akurasi total yang bisa tinggi hanya karena mayoritas laporan ringan. Hasil model tetap berupa saran yang dikonfirmasi manusia.'),
    ),
    ...practice('ain-domain-hse', [
      'Jelaskan hazard, risk, CAPA, dan permit to work dalam bahasa Inggris masing-masing satu kalimat.',
      'Hitung ulang contoh LTIFR dan TRIR tanpa melihat rumus.',
      'Sebutkan dua fitur produk HSE dan tantangan teknis terbesarnya.',
    ]),
    references(
      ['Safe Work Australia: LTIFR', 'https://data.safeworkaustralia.gov.au/interactive-data/lost-time-injury-frequency-rates'],
      ['National Safety Council: TRIR', 'https://injuryfacts.nsc.org/definitions/trir-total-recordable-incident-rate/'],
      ['Safe Work Australia: hierarchy of controls', 'https://www.safeworkaustralia.gov.au/safety-topic/managing-health-and-safety/identify-assess-and-control-hazards/managing-risks'],
      ['ICMM: Critical Control Management', 'https://www.icmm.com/en-gb/guidance/health-safety/2026/ccm-good-practice-guide'],
    ),
  ],
};

/* ───────────── AN7. Solutioning ───────────── */

const solutioning: ModulAin = {
  ...base,
  id: 'ain-solutioning',
  title: 'Agency in Solutioning: Opsi, Trade-off, Rekomendasi & Memperbaiki Proses',
  summary: 'Kerangka lima langkah dari masalah ke rekomendasi, dua contoh lengkap (klien enterprise yang menuntut isolasi data; adopsi AI coding agent di tim), catatan keputusan 10 baris, cara "lebih suka bicara" tanpa kehilangan jejak keputusan, memperbaiki proses lewat eksperimen kecil, dan tiga templat cerita STAR berbahasa Inggris.',
  duration: '60 menit', level: 'Med',
  blocks: [
    paragraph('"Agency in solutioning" berarti kamu tidak berhenti di daftar opsi. Kamu memberi rekomendasi yang jelas beserta alasan, risiko, dan kondisi yang akan membuatmu berubah pikiran, lalu menggerakkan langkah berikutnya. Senior yang hanya melempar opsi ke manajer memindahkan pekerjaan berpikir, bukan menyelesaikannya.'),
    heading('Kerangka lima langkah'),
    steps([
      { title: 'Perjelas masalah dan batasan', text: 'Siapa terdampak, apa yang tidak bisa ditawar (kepatuhan, tenggat kontrak), dan seperti apa "berhasil" yang terukur.' },
      { title: 'Dua sampai tiga opsi, termasuk minimal', text: 'Selalu sertakan opsi paling sederhana atau "tidak berubah" sebagai pembanding biaya dan risiko.' },
      { title: 'Kriteria dan trade-off', text: 'Tabel kecil: isolasi, biaya, waktu, risiko operasi, kemudahan dibalik.' },
      { title: 'Rekomendasi', text: 'Satu pilihan, alasannya, risikonya beserta mitigasi, dan "what would change my mind".' },
      { title: 'Reversibility dan langkah berikut', text: 'Keputusan yang mudah dibalik (two-way door) diputuskan cepat dengan eksperimen; yang sulit dibalik (one-way door: model data, model tenancy, vendor) butuh analisis dan lebih banyak orang.' },
    ]),
    heading('Contoh 1: klien enterprise menuntut data terpisah di region tertentu'),
    table(['Kriteria', 'A. Tetap pool + RLS + kunci KMS per tenant', 'B. Schema per tenant', 'C. Silo: database sendiri untuk tier enterprise'], [
      ['Isolasi yang bisa dibuktikan ke auditor klien', 'Logis, bergantung pada kebenaran policy', 'Logis, salah `search_path` = bocor', 'Fisik; paling mudah dibuktikan'],
      ['Residensi data', 'Tidak, kecuali seluruh pool pindah region', 'Tidak', 'Ya, database di region klien'],
      ['Biaya tambahan', 'Rendah', 'Sedang', 'Tinggi per tenant'],
      ['Beban operasi', 'Tidak berubah', 'Migrasi per schema', 'Provisioning otomatis, migrasi per database'],
      ['Perubahan kode', 'Kecil', 'Sedang', 'Routing koneksi per tier; kode fitur sama'],
    ]),
    paragraph('Rekomendasi: **C untuk tier enterprise, A tetap untuk tier standar** (hybrid). Alasan: residensi data adalah syarat yang tidak bisa dipenuhi A atau B, dan kode fitur tetap satu karena RLS dan filter tenant juga berlaku di silo. Risiko: migrasi skema harus berjalan di banyak database. Mitigasinya runner migrasi yang idempoten per tenant dan dashboard status migrasi. Yang akan mengubah keputusan: bila lebih dari sekitar sepertiga tenant butuh silo, biaya operasinya menuntut otomasi platform yang lebih besar dulu.'),
    heading('Contoh 2: tim 8 orang ingin memakai AI coding agent'),
    table(['Opsi', 'Plus', 'Minus'], [
      ['Bebas pakai tool apa saja', 'Cepat mulai', 'Tanpa guardrail; kualitas dan keamanan tidak konsisten; tidak terukur'],
      ['Wajib satu tool untuk semua mulai minggu depan', 'Seragam', 'Penolakan tim; kesalahan konfigurasi menyebar ke semua'],
      ['Pilot 2 squad selama 4 minggu dengan guardrail dan metrik', 'Belajar dengan risiko kecil; ada data untuk memutuskan', 'Butuh waktu persiapan; hasil tergantung pemilihan squad'],
    ]),
    paragraph('Rekomendasi: pilot. Siapkan CLAUDE.md, aturan permission, dua hook, dan aturan review ("kode agent di-review seperti kode siapa pun; PR menyebut cara verifikasinya"). Ukur lead time, ukuran PR, waktu review, dan defect yang lolos dibanding 4 minggu sebelumnya. Yang akan mengubah keputusan: defect yang lolos naik, atau waktu review naik lebih besar daripada waktu coding yang dihemat.'),
    heading('Catatan keputusan 10 baris'),
    code('Templat catatan keputusan', `Keputusan: [satu kalimat]
Konteks: [masalah dan batasan yang tidak bisa ditawar]
Opsi: A [...], B [...], C [...]
Dipilih: [opsi] karena [2-3 alasan terpenting]
Trade-off yang diterima: [apa yang kita korbankan]
Risiko & mitigasi: [...]
Ditinjau ulang bila: [kondisi yang akan mengubah keputusan]
Pemilik: [nama]   Tanggal: [YYYY-MM-DD]
Dibahas dengan: [siapa saja, lewat call/pairing apa]`, 'text'),
    heading('Lebih suka bicara, tanpa kehilangan jejak'),
    list([
      'Selesaikan ambiguitas lewat panggilan 15 menit, pairing, atau demo, bukan rantai komentar panjang.',
      'Setelah bicara, tulis catatan keputusan di tiket atau PR. Sepuluh baris cukup untuk keputusan yang mudah dibalik.',
      'Dokumen desain yang lebih panjang hanya untuk keputusan yang sulit dibalik atau melibatkan banyak tim.',
      'Untuk tim lintas zona waktu: jika tim di Australia, Perth memakai AWST (UTC+8, sama dengan WITA) dan Sydney/Melbourne memakai AEDT (UTC+11) saat musim panas; jadwalkan sesi sinkron di irisan jam kerja dan biarkan sisanya asinkron.',
    ]),
    heading('Memperbaiki proses dari dalam'),
    steps([
      { title: 'Amati dengan data', text: 'Contoh: 30% PR menunggu review lebih dari 2 hari; test flaky gagal 1 dari 10 build.' },
      { title: 'Usulkan eksperimen kecil', text: 'Satu perubahan, ukuran keberhasilan, batas waktu 2–4 minggu. Contoh: PR maksimal 400 baris dan template PR dengan bagian "how I verified".' },
      { title: 'Tawarkan diri menjalankannya', text: 'Agency berarti ikut mengerjakan, bukan hanya mengusulkan.' },
      { title: 'Tinjau bersama dan putuskan', text: 'Pertahankan, ubah, atau hentikan berdasarkan data, bukan perasaan.' },
    ]),
    heading('Tiga templat STAR (English)'),
    code('1. Keputusan teknis dengan trade-off', `S: "An enterprise customer required their data to stay in [region] and be provably isolated."
T: "I had to propose how to support this without forking our codebase."
A: "I laid out three options with a trade-off table, recommended a silo database for the enterprise tier
    while keeping the pooled model for everyone else, and walked product and ops through it in a 30-minute call.
    I wrote a ten-line decision note afterwards and built the per-tenant migration runner first."
R: "We onboarded the customer in [time], and the same approach served [n] more enterprise tenants."`, 'text'),
    code('2. Output agent yang salah', `S/T: "An agent-generated PR for incident search came back green."
A: "I didn't trust a test that mocked the database, wrote an integration test against real Postgres,
    and found SQL injection, a session-level tenant setting on pooled connections and swallowed errors."
R: "Fixed before merge; cross-tenant integration tests became part of our definition of done,
    and a hook now flags skipped or weakened tests."`, 'text'),
    code('3. Perbaikan proses', `S: "Reviews were the bottleneck: [x]% of PRs waited more than two days."
T: "I wanted to shorten lead time without lowering review quality."
A: "I proposed a four-week experiment: PRs under 400 lines, a PR template with 'how I verified',
    and a daily 15-minute review slot. I ran the numbers weekly and shared them in retro."
R: "Median review wait dropped from [x] to [y] hours; the team kept the template and the size limit."`, 'text'),
    ...cekPemahaman(
      soal('AIN-34', 'Apa beda menyajikan opsi biasa dengan "agency in solutioning"?',
        'Agency berarti kamu tetap memberi rekomendasi yang jelas, lengkap dengan alasan, risiko, mitigasi, dan kondisi yang akan mengubah keputusan, lalu menggerakkan langkah berikutnya. Menyerahkan daftar opsi tanpa rekomendasi memindahkan pekerjaan berpikir ke orang lain.'),
      soal('AIN-35', 'Mengapa opsi "minimal" atau "tidak berubah" sebaiknya selalu disertakan?',
        'Opsi itu menjadi pembanding biaya dan risiko, kadang memang pilihan terbaik, dan memaksa kamu menjelaskan nilai nyata dari perubahan yang diusulkan.'),
      soal('AIN-36', 'Bagaimana menyeimbangkan "lebih suka bicara daripada dokumen" dengan kebutuhan jejak keputusan?',
        'Putuskan lewat percakapan singkat, lalu tulis catatan keputusan sekitar sepuluh baris di tiket atau PR: konteks, opsi, pilihan, alasan, risiko, kapan ditinjau ulang. Dokumen panjang hanya untuk keputusan yang sulit dibalik atau lintas tim.'),
      soal('AIN-37', 'Apa beda keputusan two-way door dan one-way door, dan contohnya di SaaS?',
        'Two-way door mudah dibalik, jadi bisa diputuskan cepat lewat eksperimen (nama endpoint baru di balik feature flag, pilihan library UI). One-way door sulit dibalik dan butuh analisis lebih dalam (model tenancy, skema data inti, vendor identitas, format data yang sudah dipakai klien).'),
      soal('AIN-38', 'Bagaimana mengusulkan perbaikan proses tanpa terdengar seperti mengeluh?',
        'Bawa data, usulkan satu eksperimen kecil dengan ukuran keberhasilan dan batas waktu, tawarkan diri menjalankannya, lalu tinjau hasilnya bersama tim dan putuskan berdasarkan data.'),
    ),
    ...practice('ain-solutioning', [
      'Tulis catatan keputusan 10 baris untuk satu keputusan nyata yang pernah kamu ambil.',
      'Isi tiga templat STAR dengan pengalamanmu sendiri dan ucapkan masing-masing di bawah 2 menit.',
      'Latih menjawab "what would change your mind?" untuk rekomendasi contoh 1.',
    ]),
  ],
};

/* ───────────── AN8. Simulasi interview ───────────── */

const simulasi: ModulAin = {
  ...base,
  id: 'ain-simulasi',
  title: 'Simulasi Interview: 20 Pertanyaan dengan Jawaban Contoh (English), Live Coding dengan Agent & System Design HSE SaaS',
  summary: 'Pertanyaan yang paling mungkin muncul untuk JD ini beserta jawaban contoh berbahasa Inggris, cara bernarasi saat live coding dengan agent, dan system design "multi-tenant incident reporting dengan triase AI" langkah demi langkah.',
  duration: '90 menit', level: 'Hard',
  blocks: [
    callout('tip', 'Cara memakai modul ini', 'Baca pertanyaannya, jawab keras-keras dalam bahasa Inggris maksimal 2 menit, baru buka jawaban contoh. Jawaban contoh adalah struktur, bukan naskah: ganti bagian dalam kurung dengan pengalamanmu sendiri.'),
    heading('Live coding dengan agent: yang dinilai'),
    list([
      'Cara kamu membingkai tugas sebelum agent menulis apa pun (membaca kode, rencana, test).',
      'Kebiasaan verifikasi: menjalankan test sendiri, membaca diff, menangkap kesalahan.',
      'Kapan kamu mengambil alih keyboard dan menulis sendiri.',
      'Narasi trade-off sambil bekerja, termasuk mengakui ketidakpastian.',
    ]),
    code('Kalimat narasi yang berguna (English)', `"Before the agent writes anything, I'll ask it to read the existing endpoint and summarise the pattern."
"I'll write the failing test first so we both agree on what done means."
"This diff touches the authorization check, so I'll read it line by line rather than trust the summary."
"The agent invented a method that doesn't exist; I'll point it to the actual interface."
"This part is small and security-sensitive, so I'll just write it myself."
"I'm not sure about the library's behaviour here; let me check the docs instead of guessing."`, 'text'),
    heading('System design: multi-tenant incident reporting dengan triase AI'),
    steps([
      { title: 'Requirement', text: 'Pekerja lapangan melapor insiden (teks, foto, lokasi), termasuk saat offline. Supervisor menerima, menginvestigasi, dan membuat CAPA. Sekitar 500 tenant, 50 ribu pengguna, puncak saat pergantian shift. Non-fungsional: isolasi tenant yang bisa diaudit, audit trail, residensi data untuk tenant tertentu, ketersediaan tinggi untuk pelaporan.' },
      { title: 'API dan data', text: '`POST /incidents` dengan ID dari klien (idempoten), `POST /incidents/{id}/attachments` (presigned URL S3), `GET /incidents?status=`, `POST /incidents/{id}/actions`. Tabel pool dengan `tenant_id`, RLS, foreign key komposit, event log append-only untuk audit.' },
      { title: 'Arsitektur', text: 'PWA Vue (antrean offline di IndexedDB) → CloudFront → API ASP.NET Core di ECS Fargate → Aurora PostgreSQL. Lampiran langsung ke S3 lewat presigned URL dengan prefix tenant. Event "insiden dibuat" ke SQS; worker triase memanggil LLM (misalnya Claude lewat Amazon Bedrock di region yang memenuhi residensi) dan menyimpan saran klasifikasi.' },
      { title: 'Triase AI yang aman', text: 'Redaksi data pribadi sebelum ke LLM, output terstruktur (jenis, potensi keparahan, alasan), hanya saran yang dikonfirmasi supervisor, recall kelas berat dipantau dengan eval, batas biaya per tenant, fallback "tidak terklasifikasi" bila LLM gagal sehingga pelaporan tidak pernah terblokir.' },
      { title: 'Skala dan kegagalan', text: 'Rate limit per tenant, worker triase terpisah dari jalur pelaporan, dead-letter queue, retry idempoten, read replica untuk dashboard, tenant enterprise di silo. Bila LLM atau antrean bermasalah, laporan tetap tersimpan.' },
      { title: 'Observability dan keamanan', text: 'Trace dengan `tenant_id`, metrik laporan per site, alert bila sinkronisasi offline tertunda, audit akses staf internal, test lintas tenant di CI, review berkala policy RLS.' },
    ]),
    heading('20 pertanyaan dengan jawaban contoh'),
    {
      type: 'qa', items: [
        soal('AIN-39', 'Walk me through how you deliver a feature with an AI coding agent.',
          "I start in plan mode and ask the agent to read similar features and summarise the pattern, then I approve a plan that lists files and tests. I write or approve failing tests first, including a cross-tenant case, and let the agent implement in small steps while I run the checks. Before opening the PR I read the full diff, ask a reviewer subagent to look for isolation and security issues, and describe in the PR how I verified it. The agent speeds up the typing; the design decisions and the accountability stay with me."),
        soal('AIN-40', 'How do you keep an agent from going off the rails in a large codebase?',
          "Three things. Context: a short CLAUDE.md with the build and test commands, the invariants and a map of the code, plus scoped rules for specific folders. Checks: tests and linters the agent can run itself, so it gets a pass or fail signal instead of my opinion. Enforcement: permission rules and hooks for what must never happen, such as editing secrets or applied migrations, or skipping tests. I also keep tasks small and clear the context between unrelated tasks."),
        soal('AIN-41', 'Tell me about a time an AI agent produced code that looked right but was wrong.',
          "An agent-generated PR for incident search came back with a green test, but the test mocked the database, so the SQL had never run. I wrote an integration test against a real Postgres and found three problems: the keyword was interpolated into SQL, the tenant was set at session level on a pooled connection, and errors were swallowed into an empty list, which in a safety product reads as no open incidents. We fixed it before merge and made real-database cross-tenant tests part of our definition of done."),
        soal('AIN-42', 'When do you write code by hand instead of delegating to an agent?',
          "When the cost of a subtle mistake is high and the logic is short: authorization and tenant isolation, cryptography, concurrency and transactions, and production data migrations. Also tiny changes, where writing a prompt takes longer than writing the code, and exploratory work where writing the code is how I think. I delegate patterned work that is easy to verify: CRUD that follows an existing pattern, extra tests, mechanical refactors and repetitive API migrations."),
        soal('AIN-43', 'How do you review a 600-line PR generated by an agent?',
          "First I check the scope against the agreed plan and push back if it grew. Then I read the tests before the code, asking whether they would fail if the behaviour were wrong, and whether they hit a real database. I review security-relevant parts line by line: authorization, tenant scoping, input handling and error handling. Anything I can't explain doesn't get merged. If it's too big to review properly, I ask for it to be split; size is a review risk in itself."),
        soal('AIN-44', 'How would you enforce tenant isolation in a multi-tenant SaaS on PostgreSQL?',
          "In layers. The tenant comes only from the verified token. The application goes through a single tenant-scoped data access path, such as a DbContext with a tenant query filter. In the database, row-level security with FORCE, an application role that is neither owner nor BYPASSRLS, and the tenant set with SET LOCAL inside each transaction so it can't leak across pooled connections. Composite foreign keys that include tenant_id, views with security_invoker, and cross-tenant tests for every endpoint."),
        soal('AIN-45', 'A customer reports seeing another company\'s incident. What do you do in the first hour?',
          "Treat it as a security incident. Contain first: if we can identify the path, disable the feature or endpoint behind a flag, even if that degrades the product. Preserve evidence: logs and traces with tenant ids, and don't redeploy over the evidence. Assess scope: which tenants, which records, since when. Communicate early to the incident lead, security and legal, because there may be breach notification obligations depending on jurisdiction. Then fix the root cause, add the missing cross-tenant test, and run a blameless post-mortem."),
        soal('AIN-46', 'How do you test a feature end to end in an SPA plus API application?',
          "Most confidence comes from API integration tests against a real database: happy path, validation, authorization and cross-tenant cases, with Testcontainers in .NET. Domain rules get fast unit tests, the contract between SPA and API is checked through the OpenAPI spec and a generated client, components are tested with Vitest, and a handful of Playwright journeys cover the critical flows, such as reporting an incident offline and switching tenants. Tests ship with the feature, not afterwards."),
        soal('AIN-47', 'How do you decide between Lambda and containers for an API?',
          "I look at the traffic shape, how the app uses database connections, latency requirements and who operates it. A .NET API with EF Core, a connection pool and steady business-hours traffic usually fits ECS Fargate better: no cold starts and stable connections. Lambda shines for spiky or event-driven work, but with PostgreSQL I'd put RDS Proxy in front because of the many short-lived connections. I'd rather pick the boring option the team can run well."),
        soal('AIN-48', 'How do you handle secrets and credentials when agents run commands on your machine?',
          "The agent's environment has no production credentials at all; production access goes through audited paths. In Claude Code I deny reads of .env files and deny commands like the AWS CLI or psql against real environments, and I remember that a Read deny rule doesn't cover shell commands, so the Bash rules or a sandbox matter too. A hook blocks edits to secret files. In CI the agent gets the minimum token scope and never has merge or deploy rights."),
        soal('AIN-49', 'Your test suite is green but you don\'t trust it. What do you do?',
          "I check what the tests actually assert and whether they would fail if the behaviour changed. Mutation testing makes that measurable: in one exercise a happy-path suite killed only one of ten mutants while a boundary-focused suite killed all ten. I also look for mocks that replace the thing under test, and I watch for different results between two ways of running the same suite, which once revealed a runner that always exited zero."),
        soal('AIN-50', 'How would you introduce AI coding agents to a team that is skeptical?',
          "I'd take the skepticism seriously, because it's often right. I'd propose a time-boxed pilot with one or two squads, guardrails from day one (CLAUDE.md, permission rules, hooks, and a rule that agent code is reviewed like anyone else's code), and metrics agreed upfront: lead time, review time, defect escape rate. People who don't want to use it don't have to. After four weeks we decide with data, not enthusiasm."),
        soal('AIN-51', 'Describe a technical decision where you presented options and a recommendation.',
          "Use your own story with this shape: the problem and non-negotiable constraints; two or three options including the minimal one; a small trade-off table; your recommendation, why, the main risk and its mitigation, and what would change your mind; how you aligned people, ideally in a short conversation; and the outcome with a number."),
        soal('AIN-52', 'How do you handle disagreement with a product manager about scope?',
          "I try to understand the goal behind the request first, then make the trade-off visible: what we can ship by the date, what the risk is, and what we'd cut. I usually offer a smaller version that delivers most of the value, with the rest behind a follow-up. If we still disagree, the PM owns the priority and I own the technical risk statement, so I make sure the risk is written down in the decision note and then commit to the decision."),
        soal('AIN-53', 'What is your approach to database migrations with zero downtime?',
          "Expand, migrate, contract. Add new columns or tables in a backward-compatible way, deploy code that writes to both or reads from the new path, backfill in batches with a throttle, switch reads, and only then remove the old structure in a later release. Every step must work with both the old and the new code running. For a multi-tenant silo setup, the runner is idempotent per tenant and reports progress, so a failure on one tenant doesn't block the others."),
        soal('AIN-54', 'How would you add an AI feature, such as incident classification, safely?',
          "Start with the decision the feature supports and the cost of each error. For severity, the costly error is classifying a serious incident as minor, so I'd measure recall on the severe classes with an evaluation set before launch. The model only suggests, and a supervisor confirms. Personal data is redacted before calling the model, outputs are structured and validated, cost and rate are limited per tenant, and if the model fails the report is still saved as unclassified."),
        soal('AIN-55', 'How do you prevent prompt injection when an agent reads incident reports?',
          "I assume the report text can contain instructions, so it's treated as data, never as commands. The agent gets least-privilege tools; reads are scoped to the tenant from the token, not from model arguments, and any write action needs human approval. The risky combination is private data, untrusted content and a way to send data out, so I make sure the agent never has all three at once, and I test with injected reports as part of the evaluation set."),
        soal('AIN-56', 'What do you put in a CLAUDE.md, and why?',
          "Only what the agent can't infer from the code: exact build and test commands, the invariants that must never be broken (tenant comes from the token, no IgnoreQueryFilters in feature code, no edits to applied migrations), a short map of the codebase and the definition of done. Style rules belong in the formatter, and long docs are referenced instead of pasted. I keep it under about 200 lines and review changes to it like code, because it shapes every session."),
        soal('AIN-57', 'How do you measure whether AI tools made your team faster?',
          "Delivery outcomes, compared with a baseline: lead time from ticket to production, PR size and review wait time, change failure rate and escaped defects. I also look at the share of PRs that include meaningful tests. I avoid lines of code generated or suggestion acceptance rate, because they measure activity, not results, and they can go up while quality goes down."),
        soal('AIN-58', 'Why this role, and why the resources sector?',
          "Shape your answer as: what draws you to the product (software where data correctness and isolation have real-world safety consequences), what you bring (shipping production systems with AI agents while staying rigorous about verification, plus multi-tenant SaaS and testing), and what you want to learn (the domain, and working closely with people in the field). Mention something specific you learned about the company."),
      ],
    },
    references(
      ['Claude Code best practices', 'https://code.claude.com/docs/en/best-practices'],
      ['OWASP Top 10 for LLM Applications', 'https://genai.owasp.org/llm-top-10/'],
      ['Strategi interview & behavioral (playbook)', '#interview.iv-strategi-behavioral'],
    ),
  ],
};

export const aiNativeModulesB: ModulAin[] = [spaApi, domainHse, solutioning, simulasi];
