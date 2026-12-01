import type { PGlite, Transaction } from '@electric-sql/pglite';

/**
 * Satu-satunya pintu API ke database. Role dan tenant diset LOKAL di transaksi,
 * jadi otomatis hilang saat COMMIT/ROLLBACK dan tidak terbawa ke request berikutnya
 * yang memakai koneksi pool yang sama.
 */
export async function denganTenant<T>(db: PGlite, tenantId: string, kerja: (tx: Transaction) => Promise<T>): Promise<T> {
  if (!/^[a-z0-9-]{3,40}$/.test(tenantId)) throw new Error('tenant tidak valid');
  return db.transaction(async (tx) => {
    await tx.query('set local role aplikasi');
    await tx.query(`select set_config('app.tenant_id', $1, true)`, [tenantId]);
    return kerja(tx);
  });
}
