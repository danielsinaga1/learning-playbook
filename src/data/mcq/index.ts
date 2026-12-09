import type { Block, Curriculum, QAItem } from '../../types';
import { urutanAcak } from '../acak';
import jalur from './jalur.json';
import tools from './tools.json';
import web from './web.json';
import java from './java.json';
import go from './go.json';
import js from './js.json';
import python from './python.json';
import rust from './rust.json';
import cpp from './cpp.json';
import kotlin from './kotlin.json';
import csharp from './csharp.json';
import php from './php.json';
import flutter from './flutter.json';
import swift from './swift.json';
import distributed from './distributed.json';
import lld from './lld.json';
import testing from './testing.json';
import llm from './llm.json';
import interview from './interview.json';
import english from './english.json';
import sql from './sql.json';

/**
 * Opsi pilihan ganda untuk soal yang ditulis sebagai Q&A terbuka, satu file per kurikulum
 * (kunci = ID soal). Opsi pertama di file selalu jawaban benar; urutan tampil diacak secara
 * deterministik per ID. Pembahasan setelah menjawab memakai jawaban asli soal tersebut.
 * Tambah/ubah lewat `node tools/mcq-from-text.mjs <kurikulum> <file.txt>`, periksa dengan `npm run audit:mcq`.
 */
/** Array = opsi pertama benar, diacak saat tampil; objek = urutan tetap (soal yang sudah memuat huruf A–D sendiri). */
type McqEntry = string[] | { o: string[]; k: number };

export const MCQ_SETS: Record<string, Record<string, McqEntry>> = { jalur, tools, web, java, go, js, python, rust, cpp, kotlin, csharp, php, flutter, swift, distributed, lld, testing, llm, interview, english, sql };

function eachQA(blocks: Block[], f: (q: QAItem) => void) {
  for (const b of blocks) {
    if (b.type === 'qa') b.items.forEach(f);
    else if (b.type === 'tabs') b.tabs.forEach((t) => eachQA(t.blocks, f));
    else if (b.type === 'steps') b.items.forEach((s) => eachQA(s.blocks ?? [], f));
    else if (b.type === 'details') eachQA(b.blocks, f);
  }
}

export function withMcq(curricula: Curriculum[]): Curriculum[] {
  for (const c of curricula) {
    const set = MCQ_SETS[c.id];
    if (!set) continue;
    for (const m of c.modules) {
      eachQA(m.blocks, (q) => {
        const entry = set[q.id];
        if (q.mcq || !entry) return;
        if (!Array.isArray(entry)) {
          q.mcq = { options: entry.o, answer: entry.k };
          return;
        }
        const urutan = urutanAcak(q.id, entry.length);
        q.mcq = { options: urutan.map((i) => entry[i]), answer: urutan.indexOf(0) };
      });
    }
  }
  return curricula;
}
