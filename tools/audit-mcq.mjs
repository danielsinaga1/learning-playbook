// Audit opsi pilihan ganda: setiap entri di src/data/mcq/*.json harus menunjuk soal yang ada,
// berisi 3–5 opsi unik yang tidak kosong, markup inline seimbang, dan tanpa label huruf.
// Panjang opsi juga diperiksa: kalau jawaban benar hampir selalu opsi terpanjang, kuis bisa ditebak
// tanpa paham materi. Per kurikulum, jawaban benar boleh jadi opsi terpanjang paling banyak 40%
// soal, rata-rata panjangnya paling banyak 1,25× rata-rata pengecoh, dan tidak ada jawaban benar
// yang lebih dari 1,6× (dan ≥ 20 karakter lebih panjang dari) pengecoh terpanjangnya.
// `--strict` juga mewajibkan semua soal Q&A punya opsi pilihan ganda.
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'vite';

const strict = process.argv.includes('--strict');
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'silent' });
try {
  const { curricula } = await server.ssrLoadModule('/src/data/index.ts');
  const errors = [];
  const collect = (blocks, out = []) => {
    for (const b of blocks ?? []) {
      if (b.type === 'qa') out.push(...b.items);
      else if (b.type === 'tabs') b.tabs.forEach((t) => collect(t.blocks, out));
      else if (b.type === 'steps') b.items.forEach((s) => collect(s.blocks, out));
      else if (b.type === 'details') collect(b.blocks, out);
    }
    return out;
  };
  const dir = new URL('../src/data/mcq/', import.meta.url);
  let total = 0;
  let withMcq = 0;
  const letters = {};
  const bias = {};
  for (const c of curricula) {
    const items = c.modules.flatMap((m) => collect(m.blocks));
    const ids = new Set(items.map((q) => q.id));
    total += items.length;
    const missing = items.filter((q) => !q.mcq);
    withMcq += items.length - missing.length;
    for (const q of items) if (q.mcq) letters['ABCDE'[q.mcq.answer]] = (letters['ABCDE'[q.mcq.answer]] ?? 0) + 1;
    const withOpts = items.filter((q) => q.mcq);
    let longest = 0;
    let sumRight = 0;
    let sumWrong = 0;
    for (const q of withOpts) {
      const right = q.mcq.options[q.mcq.answer];
      const wrong = q.mcq.options.filter((_, i) => i !== q.mcq.answer).map((o) => o.length);
      const max = Math.max(...wrong);
      sumRight += right.length;
      sumWrong += wrong.reduce((a, b) => a + b, 0) / wrong.length;
      if (right.length > max) longest++;
      if (right.length > max * 1.6 && right.length - max >= 20) errors.push(`${c.id}.${q.id}: jawaban benar ${right.length} karakter, pengecoh terpanjang ${max}`);
    }
    if (withOpts.length >= 10 && longest / withOpts.length > 0.4) {
      errors.push(`${c.id}: jawaban benar jadi opsi terpanjang di ${longest}/${withOpts.length} soal (maks. 40%)`);
    }
    const ratio = sumWrong ? sumRight / sumWrong : 0;
    if (withOpts.length >= 10 && ratio > 1.25) {
      errors.push(`${c.id}: rata-rata jawaban benar ${ratio.toFixed(2)}× panjang pengecoh (maks. 1,25×)`);
    }
    bias[c.id] = withOpts.length ? `${Math.round((100 * longest) / withOpts.length)}% · ${ratio.toFixed(2)}×` : '-';
    let set = {};
    try { set = JSON.parse(readFileSync(new URL(`${c.id}.json`, dir), 'utf8')); } catch { /* kurikulum tanpa file */ }
    for (const [id, entry] of Object.entries(set)) {
      const where = `${c.id}.${id}`;
      if (!ids.has(id)) errors.push(`${where}: tidak ada soal dengan ID ini`);
      const opts = Array.isArray(entry) ? entry : entry?.o;
      if (!Array.isArray(entry) && !(Number.isInteger(entry?.k) && entry.k >= 0 && entry.k < (opts?.length ?? 0))) {
        errors.push(`${where}: kunci urutan tetap tidak valid`);
      }
      if (!Array.isArray(opts) || opts.length < 3 || opts.length > 5) { errors.push(`${where}: harus 3–5 opsi`); continue; }
      const norm = opts.map((o) => (typeof o === 'string' ? o.trim().toLowerCase() : ''));
      if (norm.some((o) => !o)) errors.push(`${where}: ada opsi kosong`);
      if (new Set(norm).size !== norm.length) errors.push(`${where}: ada opsi kembar`);
      for (const o of opts) {
        if (o.length > 260) errors.push(`${where}: opsi terlalu panjang (${o.length})`);
        if (/^\s*(\(?[A-Ea-e][.)]|\*\*[A-E]\.)\s/.test(o)) errors.push(`${where}: opsi diawali label huruf: ${o.slice(0, 40)}`);
        if ((o.match(/`/g) ?? []).length % 2) errors.push(`${where}: backtick tidak seimbang: ${o.slice(0, 60)}`);
        if ((o.match(/\*\*/g) ?? []).length % 2) errors.push(`${where}: ** tidak seimbang: ${o.slice(0, 60)}`);
      }
    }
    if (missing.length) console.log(`${c.id.padEnd(12)} ${items.length - missing.length}/${items.length} punya opsi`);
    if (strict) for (const q of missing) errors.push(`${c.id}.${q.id}: belum punya opsi pilihan ganda`);
  }
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    if (!curricula.some((c) => `${c.id}.json` === f)) errors.push(`${f}: tidak ada kurikulum dengan ID ini`);
  }
  console.log(`${withMcq}/${total} soal punya opsi pilihan ganda. Sebaran kunci:`, letters);
  console.log('Jawaban benar = opsi terpanjang:', bias);
  if (errors.length) {
    console.error(errors.slice(0, 80).join('\n'));
    if (errors.length > 80) console.error(`… dan ${errors.length - 80} lagi`);
    process.exitCode = 1;
  } else {
    console.log('Opsi pilihan ganda: OK.');
  }
} finally {
  await server.close();
}
