import { useSyncExternalStore } from 'react';

export type QAStatus = 'known' | 'review';
export type ThemePref = 'system' | 'light' | 'dark';
export type ReadingSize = 'compact' | 'comfortable' | 'large';
/** Jawaban terakhir untuk satu soal pilihan ganda. */
export interface QuizAnswer { ok: boolean; at: number }
/** Ringkasan sesi kuis terakhir dan skor terbaik per cakupan latihan. */
export interface QuizRun { score: number; total: number; at: number; bestPct: number }
export interface ReadingPlace { mid: string; section?: string }

export interface PlaybookState {
  /** Kunci "curriculumId.moduleId" untuk modul yang ditandai selesai. */
  done: Record<string, true>;
  /** Status latihan per pertanyaan, kunci "curriculumId.qaId". */
  qa: Record<string, QAStatus>;
  last?: { cid: string; mid: string };
  /** Modul dan bagian terakhir per kurikulum, di luar arsip. */
  recent: Record<string, ReadingPlace>;
  /** ID kurikulum atau curriculumId.moduleId yang disimpan untuk dibaca lagi. */
  bookmarks: Record<string, true>;
  /** Butir checklist yang dicentang, kunci "curriculumId.checklistId.index". */
  checks: Record<string, true>;
  /** Jawaban kuis terakhir per soal, kunci "curriculumId.qaId". */
  quiz: Record<string, QuizAnswer>;
  /** Sesi kuis per cakupan, kunci "curriculumId:cakupan". */
  quizRuns: Record<string, QuizRun>;
  theme: ThemePref;
  readingSize: ReadingSize;
  financeLanguage: 'id' | 'en';
  financeCompare?: boolean;
  financePages?: Record<string, number>;
  focusMode: boolean;
}

const KEY = 'playbook:v1';
const initial: PlaybookState = { done: {}, recent: {}, bookmarks: {}, qa: {}, checks: {}, quiz: {}, quizRuns: {}, theme: 'system', readingSize: 'comfortable', financeLanguage: 'id', focusMode: false };

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function cleanQuiz(v: unknown): Record<string, QuizAnswer> {
  return Object.fromEntries(
    Object.entries(isRecord(v) ? v : {}).flatMap(([k, x]) =>
      isRecord(x) && typeof x.ok === 'boolean' && isNum(x.at) ? [[k, { ok: x.ok, at: x.at }]] : []),
  );
}

function cleanRuns(v: unknown): Record<string, QuizRun> {
  return Object.fromEntries(
    Object.entries(isRecord(v) ? v : {}).flatMap(([k, x]) =>
      isRecord(x) && isNum(x.score) && isNum(x.total) && isNum(x.at) && isNum(x.bestPct)
        ? [[k, { score: x.score, total: x.total, at: x.at, bestPct: x.bestPct }]]
        : []),
  );
}

const onlyTrue = (v: unknown) => Object.fromEntries(Object.entries(isRecord(v) ? v : {}).filter(([, x]) => x === true)) as Record<string, true>;

function cleanPlaces(value: unknown): Record<string, ReadingPlace> {
  const places: Record<string, ReadingPlace> = {};
  for (const [cid, place] of Object.entries(isRecord(value) ? value : {})) {
    if (!/^[a-z0-9-]+$/.test(cid) || !isRecord(place) || typeof place.mid !== 'string') continue;
    const section = typeof place.section === 'string' && /^section-\d+$/.test(place.section) ? place.section : undefined;
    places[cid] = { mid: place.mid, section };
  }
  return places;
}

function load(): PlaybookState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<PlaybookState>;
    return migrate({ ...initial, ...parsed, done: parsed.done ?? {}, qa: parsed.qa ?? {}, checks: parsed.checks ?? {},
      quiz: cleanQuiz(parsed.quiz), quizRuns: cleanRuns(parsed.quizRuns),
      bookmarks: onlyTrue(parsed.bookmarks),
      recent: cleanPlaces(parsed.recent),
      financeLanguage: parsed.financeLanguage === 'en' ? 'en' : 'id',
      financeCompare: parsed.financeCompare === true,
      financePages: isRecord(parsed.financePages) ? parsed.financePages : undefined,
      readingSize: ['compact', 'comfortable', 'large'].includes(parsed.readingSize ?? '') ? parsed.readingSize! : initial.readingSize,
      focusMode: parsed.focusMode === true,
    });
  } catch {
    return initial;
  }
}

/** Kurikulum lama yang sudah digabung: algo → java, aws → devops, ai → llm. */
const RENAMED: Record<string, string> = { algo: 'java', aws: 'devops', ai: 'llm' };

function migrate(s: PlaybookState): PlaybookState {
  const aiMid = (cid: string, mid: string) => ['ai', 'llm'].includes(cid) && ['data-infrastructure', 'ai-engineering', 'automation'].includes(mid) ? `hacktiv8-${mid}` : mid;
  const fix = <T,>(rec: Record<string, T>, moduleIds = false) =>
    Object.fromEntries(
      Object.entries(rec).map(([k, v]) => {
        const [cid, ...rest] = k.split('.');
        if (moduleIds && rest.length) rest[0] = aiMid(cid, rest[0]);
        return [[RENAMED[cid] ?? cid, ...rest].join('.'), v];
      }),
    ) as Record<string, T>;
  const last = s.last ? { cid: RENAMED[s.last.cid] ?? s.last.cid, mid: aiMid(s.last.cid, s.last.mid) } : undefined;
  if (last && !s.recent[last.cid]) s.recent[last.cid] = { mid: last.mid };
  return { ...s, done: fix(s.done, true), bookmarks: fix(s.bookmarks, true), qa: fix(s.qa), checks: fix(s.checks), quiz: fix(s.quiz), last };
}

let state: PlaybookState = load();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* penyimpanan tidak tersedia (mode privat, dll.) — tetap jalan di memori */
  }
}

export function setState(fn: (s: PlaybookState) => PlaybookState) {
  state = fn(state);
  save();
  listeners.forEach((l) => l());
}

export function usePlaybook<T>(select: (s: PlaybookState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
  );
}

export const moduleKey = (cid: string, mid: string) => `${cid}.${mid}`;

export function toggleBookmark(key: string) {
  setState((s) => {
    const bookmarks = { ...s.bookmarks };
    if (bookmarks[key]) delete bookmarks[key];
    else bookmarks[key] = true;
    return { ...s, bookmarks };
  });
}

export function toggleDone(cid: string, mid: string) {
  const k = moduleKey(cid, mid);
  setState((s) => {
    const done = { ...s.done };
    if (done[k]) delete done[k];
    else done[k] = true;
    return { ...s, done };
  });
}

export function setQA(cid: string, qid: string, status: QAStatus | null) {
  const k = `${cid}.${qid}`;
  setState((s) => {
    const qa = { ...s.qa };
    if (status === null || qa[k] === status) delete qa[k];
    else qa[k] = status;
    return { ...s, qa };
  });
}

/** Set status latihan tanpa toggle (dipakai flashcard: menilai ulang kartu yang sama tidak menghapus status). */
export function markQA(cid: string, qid: string, status: QAStatus) {
  const k = `${cid}.${qid}`;
  setState((s) => (s.qa[k] === status ? s : { ...s, qa: { ...s.qa, [k]: status } }));
}

/** Catat jawaban kuis; benar → Paham, salah → Ulangi (supaya flashcard "Ulangi" berisi soal yang salah). */
export function answerQuiz(cid: string, qid: string, ok: boolean) {
  const k = `${cid}.${qid}`;
  setState((s) => ({
    ...s,
    quiz: { ...s.quiz, [k]: { ok, at: Date.now() } },
    qa: { ...s.qa, [k]: ok ? 'known' : 'review' },
  }));
}

export function saveQuizRun(key: string, score: number, total: number) {
  setState((s) => {
    const pct = total ? Math.round((score / total) * 100) : 0;
    const prev = s.quizRuns[key];
    return { ...s, quizRuns: { ...s.quizRuns, [key]: { score, total, at: Date.now(), bestPct: Math.max(pct, prev?.bestPct ?? 0) } } };
  });
}

export function toggleCheck(key: string) {
  setState((s) => {
    const checks = { ...s.checks };
    if (checks[key]) delete checks[key];
    else checks[key] = true;
    return { ...s, checks };
  });
}

export function visit(cid: string, mid: string, archive = false) {
  if (archive || (state.last?.cid === cid && state.last?.mid === mid)) return;
  setState((s) => {
    // Simpan kunjungan terbaru di akhir tanpa kehilangan posisi baca.
    const recent = { ...s.recent };
    const place = recent[cid];
    delete recent[cid];
    recent[cid] = place?.mid === mid ? place : { mid };
    return { ...s, last: { cid, mid }, recent };
  });
}

export function rememberSection(cid: string, mid: string, section?: string) {
  const place = state.recent[cid];
  if (place?.mid !== mid || place.section === section) return;
  setState((s) => ({ ...s, recent: { ...s.recent, [cid]: { mid, section } } }));
}

export function setTheme(theme: ThemePref) {
  setState((s) => ({ ...s, theme }));
}

export function setReadingSize(readingSize: ReadingSize) {
  setState((s) => ({ ...s, readingSize }));
}

export function toggleFocusMode() {
  setState((s) => ({ ...s, focusMode: !s.focusMode }));
}

export function resetProgress() {
  setState((s) => ({ ...initial, bookmarks: s.bookmarks, theme: s.theme, readingSize: s.readingSize, financeLanguage: s.financeLanguage, financeCompare: s.financeCompare, focusMode: s.focusMode }));
}

const EXPORT_FORMAT = 'backend-playbook-progress';

/** Cadangan progres (modul selesai, status latihan, skor kuis, checklist, penanda, posisi baca) sebagai JSON; preferensi tampilan tidak ikut. */
export function exportProgress(): string {
  const { done, bookmarks, recent, qa, checks, quiz, quizRuns, last } = state;
  return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: new Date().toISOString(), done, bookmarks, recent, qa, checks, quiz, quizRuns, last }, null, 2);
}


/**
 * Gabungkan cadangan ke progres saat ini: yang sudah ada tidak dihapus, status latihan dari cadangan menang.
 * Mengembalikan jumlah entri yang dibaca, atau melempar Error bila file bukan cadangan playbook.
 */
export function importProgress(text: string): { done: number; qa: number; checks: number } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('File bukan JSON yang valid.');
  }
  if (!isRecord(data) || data.format !== EXPORT_FORMAT) throw new Error('File ini bukan cadangan progres Backend Playbook.');
  const done = onlyTrue(data.done);
  const checks = onlyTrue(data.checks);
  const qa = Object.fromEntries(
    Object.entries(isRecord(data.qa) ? data.qa : {}).filter(([, x]) => x === 'known' || x === 'review'),
  ) as Record<string, QAStatus>;
  const last = isRecord(data.last) && typeof data.last.cid === 'string' && typeof data.last.mid === 'string'
    ? { cid: data.last.cid, mid: data.last.mid }
    : undefined;
  const incoming = migrate({ ...initial, done, recent: cleanPlaces(data.recent), bookmarks: onlyTrue(data.bookmarks), qa, checks, quiz: cleanQuiz(data.quiz), quizRuns: cleanRuns(data.quizRuns), last });
  setState((s) => ({
    ...s,
    done: { ...s.done, ...incoming.done },
    bookmarks: { ...s.bookmarks, ...incoming.bookmarks },
    recent: { ...incoming.recent, ...s.recent },
    qa: { ...s.qa, ...incoming.qa },
    checks: { ...s.checks, ...incoming.checks },
    quiz: { ...s.quiz, ...incoming.quiz },
    quizRuns: { ...s.quizRuns, ...incoming.quizRuns },
    last: s.last ?? incoming.last,
  }));
  return { done: Object.keys(done).length, qa: Object.keys(qa).length, checks: Object.keys(checks).length };
}
