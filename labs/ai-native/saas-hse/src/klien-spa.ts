/**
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
      const kunci = `${sesi.tenant}:${path}`;
      if (cache.has(kunci)) return cache.get(kunci) as T;
      const gen = generasi;
      const res = await fetchFn(dasarUrl + path, {
        headers: { authorization: `Bearer ${sesi.token}` },
        signal: pembatal.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as T;
      if (gen !== generasi) throw new DOMException('tenant sudah berganti', 'AbortError');
      cache.set(kunci, data);
      return data;
    },
  };
}
