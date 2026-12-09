import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buatDb } from '../src/db.ts';

// Pembungkus yang menghitung round trip ke database, seperti yang terlihat di log ORM.
let db: PGlite;
let roundTrip = 0;
const query = async <T>(sql: string, params: unknown[] = []) => {
  roundTrip += 1;
  return (await db.query<T>(sql, params)).rows;
};

before(async () => { db = await buatDb(); });
after(async () => { await db.close(); });

type Nasabah = { customer_id: number; name: string };
type Pesanan = { customer_id: number; order_id: number };

async function versiLoop() {
  const nasabah = await query<Nasabah>('SELECT customer_id, name FROM customers ORDER BY customer_id');
  const hasil = new Map<number, number[]>();
  for (const n of nasabah) {                                         // 1 query per nasabah: N+1
    const pesanan = await query<Pesanan>('SELECT customer_id, order_id FROM orders WHERE customer_id = $1', [n.customer_id]);
    hasil.set(n.customer_id, pesanan.map((p) => p.order_id).sort());
  }
  return hasil;
}

async function versiBatch() {
  const nasabah = await query<Nasabah>('SELECT customer_id, name FROM customers ORDER BY customer_id');
  const pesanan = await query<Pesanan>('SELECT customer_id, order_id FROM orders WHERE customer_id = ANY($1)',
    [nasabah.map((n) => n.customer_id)]);                            // satu query untuk semua id
  const hasil = new Map<number, number[]>(nasabah.map((n) => [n.customer_id, []]));
  for (const p of pesanan) hasil.get(p.customer_id)!.push(p.order_id);
  for (const v of hasil.values()) v.sort();
  return hasil;
}

async function versiJoin() {
  const baris = await query<{ customer_id: number; order_id: number | null }>(
    `SELECT c.customer_id, o.order_id
     FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
     ORDER BY c.customer_id, o.order_id`);
  const hasil = new Map<number, number[]>();
  for (const b of baris) {
    if (!hasil.has(b.customer_id)) hasil.set(b.customer_id, []);
    if (b.order_id !== null) hasil.get(b.customer_id)!.push(b.order_id);
  }
  return hasil;
}

test('loop menjalankan 1 + N query; batch 2 query; join 1 query; hasilnya sama', async () => {
  roundTrip = 0;
  const loop = await versiLoop();
  assert.equal(roundTrip, 1 + 5);                                    // 5 nasabah

  roundTrip = 0;
  const batch = await versiBatch();
  assert.equal(roundTrip, 2);

  roundTrip = 0;
  const join = await versiJoin();
  assert.equal(roundTrip, 1);

  assert.deepEqual(batch, loop);
  assert.deepEqual(join, loop);
  assert.deepEqual(loop.get(1), [1, 2]);
  assert.deepEqual(loop.get(5), []);                                // Euis belum pernah memesan
});
