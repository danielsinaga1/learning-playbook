import type { PGlite } from '@electric-sql/pglite';
import { denganTenant } from './tenant-db.ts';

/** % dan _ dari pengguna adalah huruf biasa, bukan wildcard ILIKE. */
const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function cariInsiden(db: PGlite, tenantId: string, kataKunci: string) {
  return denganTenant(db, tenantId, async (tx) => (await tx.query<{ nomor: string; judul: string }>(
    `select nomor, judul from insiden where judul ilike '%' || $1 || '%' order by nomor`,
    [escapeLike(kataKunci)])).rows);
}
