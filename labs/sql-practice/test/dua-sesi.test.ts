// Bukti konkurensi dengan dua sesi psql sungguhan. Dilewati bila PostgreSQL tidak terpasang (atur PG_BIN bila perlu).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKENARIO } from '../dua-sesi/skenario.ts';
import { cariPgBin, ClusterSementara, jalankanSkenario, type HasilSkenario } from '../src/dua-sesi.ts';

const bin = cariPgBin();
const lewati = bin ? false : 'PostgreSQL tidak ditemukan; set PG_BIN ke folder bin-nya';
const c = new ClusterSementara(bin ?? '');
const beku: { versi: string; skenario: Record<string, HasilSkenario> } = JSON.parse(readFileSync(new URL('../dua-sesi/hasil.json', import.meta.url), 'utf8'));
before(async () => { if (bin) await c.mulai(); });
after(async () => { if (bin) await c.berhenti(); });

/** Yang wajib terjadi di setiap skenario; keluaran lengkap ada di dua-sesi/hasil.json. */
const HARAPAN: Record<string, (h: HasilSkenario, galat: string[]) => void> = {
  'lost-update': (h) => assert.match(h.akhir!, /800\.00/),
  'update-atomik': (h) => { assert.equal(h.langkah[2]!.lanjutSetelah, 4); assert.match(h.akhir!, /700\.00/); },
  'select-for-update': (h) => { assert.equal(h.langkah[3]!.lanjutSetelah, 6); assert.match(h.akhir!, /700\.00/); },
  'read-committed': (h) => assert.deepEqual([1, 3].map((i) => h.langkah[i]!.keluaran), ['saldo\n1000.00', 'saldo\n500.00']),
  'repeatable-read': (h, g) => { assert.equal(h.langkah[3]!.keluaran, 'saldo\n1000.00'); assert.deepEqual(g, ['40001']); },
  'write-skew': (h, g) => { assert.deepEqual(g, []); assert.match(h.akhir!, /-1000\.00/); },
  serializable: (h, g) => { assert.deepEqual(g, ['40001']); assert.match(h.akhir!, /500\.00/); },
  deadlock: (h, g) => { assert.deepEqual(g, ['40P01']); assert.match(h.akhir!, /900\.00[\s\S]*1100\.00/); },
  'urutan-kunci': (h, g) => { assert.deepEqual(g, []); assert.match(h.akhir!, /950\.00[\s\S]*1050\.00/); },
  'skip-locked': (h, g) => { assert.equal(h.langkah[3]!.keluaran, 'id\n2'); assert.deepEqual(g, ['55P03']); },
  'lock-timeout': (_h, g) => assert.deepEqual(g, ['55P03']),
  idempotency: (h) => assert.match(h.akhir!, /\n1$/),
  'cari-pemblokir': (h) => assert.match(h.langkah[3]!.keluaran, /B \| Lock \| transactionid \| t/),
  'batas-waktu': (h, g) => { assert.deepEqual(g, ['57014', '25P02']); assert.match(h.akhir!, /1000\.00/); },
  'migrasi-antre': (h, g) => { assert.deepEqual(g, ['55P03']); assert.equal(h.langkah[5]!.keluaran, ''); },
};

// Setiap skenario punya database sendiri di cluster yang sama, jadi aman dijalankan bersamaan.
describe('dua sesi', { concurrency: 5 }, () => {
  for (const s of SKENARIO) {
    test(s.id, { skip: lewati }, async () => {
      const h = await jalankanSkenario(c, s);
      HARAPAN[s.id]!(h, h.langkah.flatMap((l) => (/^ERROR: +(\w+):/m.exec(l.keluaran)?.[1] ?? [])));
      if (c.versi.split('.')[0] === beku.versi.split('.')[0]) assert.deepEqual(h, beku.skenario[s.id]);   // sama dengan yang tampil di modul
    });
  }
});
