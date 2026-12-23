// Jalankan semua skenario dua sesi di PostgreSQL sementara, lalu simpan keluarannya ke dua-sesi/hasil.json.
// Dengan argumen regex, hanya skenario yang cocok yang dijalankan ulang; hasil skenario lain dipertahankan.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { SKENARIO } from '../dua-sesi/skenario.ts';
import { cariPgBin, ClusterSementara, jalankanSkenario } from '../src/dua-sesi.ts';

const bin = cariPgBin();
if (!bin) { console.error('PostgreSQL tidak ditemukan. Pasang PostgreSQL atau set PG_BIN ke folder bin-nya.'); process.exit(1); }
const filter = process.argv[2] ? new RegExp(process.argv[2]) : /./;
const tujuan = new URL('../dua-sesi/hasil.json', import.meta.url);
const c = new ClusterSementara(bin);
try {
  await c.mulai();
  const hasil: Record<string, unknown> = {};
  const dipilih = SKENARIO.filter((x) => filter.test(x.id));
  const semua = await Promise.all(dipilih.map((s) => jalankanSkenario(c, s)));   // database terpisah: aman bersamaan
  for (const [n, s] of dipilih.entries()) {
    const h = semua[n]!;
    hasil[s.id] = h;
    console.log(`\n== ${s.id}`);
    h.langkah.forEach((l, i) => console.log(`${i + 1}. [${l.sesi}] ${l.sql}\n${(l.keluaran || '(ok)').replace(/^/gm, '      ')}${l.lanjutSetelah ? `\n      (menunggu kunci; lanjut setelah langkah ${l.lanjutSetelah})` : ''}`));
    if (h.akhir) console.log('akhir:\n' + h.akhir.replace(/^/gm, '      '));
  }
  const lama = existsSync(tujuan) ? JSON.parse(readFileSync(tujuan, 'utf8')).skenario : {};
  const gabung = { ...lama, ...hasil };
  writeFileSync(tujuan, JSON.stringify({ versi: c.versi, skenario: Object.fromEntries(SKENARIO.filter((s) => s.id in gabung).map((s) => [s.id, gabung[s.id]])) }, null, 1) + '\n');
  console.log(`\n${Object.keys(hasil).length} skenario dijalankan (PostgreSQL ${c.versi})`);
} finally {
  await c.berhenti();
}
