import { test } from 'node:test';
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
});
