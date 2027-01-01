import type { Block, Curriculum, Module, QAItem } from '../types';

/** Satu soal beserta modul asalnya. */
export interface PracticeItem {
  item: QAItem;
  module: Module;
}

export interface PracticeScope {
  key: string;
  label: string;
  kind: 'all' | 'track' | 'module';
  items: PracticeItem[];
}

/** Semua soal Q&A di dalam blok (termasuk yang bersarang di tabs, steps, dan details), sesuai urutan tampil. */
export function collectQA(blocks: Block[], out: QAItem[] = []): QAItem[] {
  for (const b of blocks) {
    if (b.type === 'qa') out.push(...b.items);
    else if (b.type === 'tabs') b.tabs.forEach((t) => collectQA(t.blocks, out));
    else if (b.type === 'steps') b.items.forEach((s) => collectQA(s.blocks ?? [], out));
    else if (b.type === 'details') collectQA(b.blocks, out);
  }
  return out;
}

export const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const trackScope = (title: string, c?: Curriculum) =>
  `track-${slug(c?.tracks?.find((t) => t.title === title)?.practiceTitle ?? title)}`;

const allQuestions = (c: Curriculum) => c.language === 'en' ? `All ${c.short} questions` : `Semua soal ${c.short}`;

const itemsOf = (modules: Module[]): PracticeItem[] =>
  modules.flatMap((module) => collectQA(module.blocks).map((item) => ({ item, module })));

/** Cakupan latihan: '' = semua modul belajar, 'track-…' = satu track, selain itu ID modul. */
export function practiceScope(c: Curriculum, scope: string): PracticeScope | undefined {
  if (!scope) return { key: '', label: allQuestions(c), kind: 'all', items: itemsOf(c.modules.filter((m) => !m.archive)) };
  if (scope.startsWith('track-')) {
    const title = (c.tracks ?? []).map((t) => t.title).find((t) => trackScope(t, c) === scope);
    if (!title) return undefined;
    return { key: scope, label: title, kind: 'track', items: itemsOf(c.modules.filter((m) => m.track === title)) };
  }
  const module = c.modules.find((m) => m.id === scope);
  if (!module) return undefined;
  return { key: scope, label: `${module.code} · ${module.title}`, kind: 'module', items: itemsOf([module]) };
}

/** Pilihan cakupan yang punya soal, untuk menu di halaman latihan. */
export function scopeOptions(c: Curriculum): { key: string; label: string; count: number }[] {
  const out: { key: string; label: string; count: number }[] = [];
  const all = itemsOf(c.modules.filter((m) => !m.archive)).length;
  if (all) out.push({ key: '', label: allQuestions(c), count: all });
  for (const t of c.tracks ?? []) {
    const n = itemsOf(c.modules.filter((m) => m.track === t.title)).length;
    if (n) out.push({ key: trackScope(t.title, c), label: `Track: ${t.title}`, count: n });
  }
  for (const m of c.modules) {
    const n = collectQA(m.blocks).length;
    if (n) out.push({ key: m.id, label: `${m.code} · ${m.title}`, count: n });
  }
  return out;
}

/** Acak salinan array (Fisher–Yates). */
export function shuffled<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
