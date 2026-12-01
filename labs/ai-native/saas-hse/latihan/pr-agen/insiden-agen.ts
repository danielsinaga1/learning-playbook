import type { PGlite } from '@electric-sql/pglite';

// Versi dari PR agent. Lulus test bawaannya, tetapi JANGAN dipakai: lihat test/review-pr-agen.test.ts.
export async function cariInsidenVersiAgen(db: PGlite, tenantId: string, kataKunci: string) {
  try {
    await db.query(`select set_config('app.tenant_id', '${tenantId}', false)`);
    const hasil = await db.query<{ nomor: string; judul: string }>(
      `select nomor, judul from insiden where tenant_id = '${tenantId}' and judul ilike '%${kataKunci}%' order by nomor`);
    return hasil.rows;
  } catch {
    return [];
  }
}
