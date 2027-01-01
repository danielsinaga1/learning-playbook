import { useEffect, useMemo, useRef, useState } from 'react';
import { CourseIcon } from './CourseTools';
import { FinanceLanguage } from './FinanceReader';
import { findCurriculum } from '../data';
import { Inline, plain } from '../lib/inline';
import { practiceScope, scopeOptions, shuffled, type PracticeItem } from '../lib/practice';
import { goTo, href, type PracticeMode } from '../lib/router';
import { answerQuiz, markQA, saveQuizRun, usePlaybook, type QAStatus } from '../lib/store';
import { Blocks } from './Blocks';
import { CurriculumCtx } from './context';
import { NotFound } from './Views';

const LETTERS = 'ABCDEFGH';

/** Abaikan pintasan keyboard saat pengguna sedang mengetik atau menekan tombol/elemen interaktif. */
function typing(e: KeyboardEvent) {
  const t = e.target;
  return e.ctrlKey || e.metaKey || e.altKey || (t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}
const onControl = (e: KeyboardEvent) => e.target instanceof HTMLElement && /^(BUTTON|A|SUMMARY)$/.test(e.target.tagName);

/** Bawa elemen latihan ke layar bila bagian atasnya tertutup (mis. setelah membaca pembahasan panjang). */
const bringIntoView = (selector: string) =>
  requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el && el.getBoundingClientRect().top < 70) el.scrollIntoView({ block: 'start' });
  });

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/* ───────────── Halaman latihan ───────────── */

export function PracticeView({ cid, scope, mode, focusId }: { cid: string; scope: string; mode?: PracticeMode; focusId?: string }) {
  const language = usePlaybook((s) => s.financeLanguage);
  const c = findCurriculum(cid, language);
  const data = useMemo(() => (c ? practiceScope(c, scope) : undefined), [c, scope]);
  const options = useMemo(() => (c ? scopeOptions(c) : []), [c]);
  useEffect(() => { if (!focusId) window.scrollTo(0, 0); }, [cid, scope, mode, focusId]);
  if (!c || !data) return <NotFound />;

  const en = c.language === 'en';
  const items = data.items;
  const mcqItems = items.filter((p) => p.item.mcq);
  const active: PracticeMode = mode === 'kuis' && mcqItems.length ? 'kuis' : mode === 'kartu' || !mcqItems.length ? 'kartu' : mcqItems.length === items.length ? 'kuis' : 'kartu';
  const go = (nextScope: string, nextMode: PracticeMode) => goTo(href.practice(c.id, nextScope, nextMode));

  return (
    <CurriculumCtx.Provider value={c.id}>
      <div lang={c.language} className={`page practice-page hue-${c.hue}`}>
        <header className="page-head practice-head">
          <p className="eyebrow">
            <a href={href.curriculum(c.id)} aria-label={c.short}><CourseIcon course={c} /></a> {c.short} · {en ? 'Practice' : 'Latihan'}
          </p>
          <h1 lang={c.language}>{data.label}</h1>
          {c.id === 'finance' && <FinanceLanguage />}
          <p className="lede">
            {c.language === 'en' ? 'Take the quiz for a score or use flashcards to review each answer.' :
              mcqItems.length ? 'Kerjakan kuis untuk melihat skor atau gunakan flashcard untuk mengulang materi.' : 'Balik kartu, lalu pilih Paham atau Ulangi.'}
          </p>
          <div className="practice-bar">
            <div className="seg-control" role="group" aria-label={en ? 'Practice mode' : 'Mode latihan'}>
              <button type="button" aria-pressed={active === 'kartu'} onClick={() => go(scope, 'kartu')}>
                {en ? 'Flashcards' : 'Flashcard'} <span className="num">{items.length}</span>
              </button>
              <button type="button" aria-pressed={active === 'kuis'} disabled={!mcqItems.length} onClick={() => go(scope, 'kuis')}
                title={mcqItems.length ? undefined : 'Cakupan ini belum punya soal pilihan ganda'}>
                {en ? 'Multiple choice' : 'Kuis pilihan ganda'} <span className="num">{mcqItems.length}</span>
              </button>
            </div>
            <label className="practice-scope">
              <span>{en ? 'Scope' : 'Cakupan'}</span>
              <select aria-label={en ? 'Practice scope' : 'Cakupan latihan'} value={scope} onChange={(e) => go(e.target.value, active)}>
                {options.map((o) => <option key={o.key} value={o.key}>{o.label} ({o.count})</option>)}
              </select>
            </label>
            {data.kind === 'module' && <a className="btn-ghost" href={href.module(c.id, scope)}>{en ? 'Read lesson' : 'Baca materi modul'}</a>}
          </div>
        </header>
        {items.length === 0
          ? <p className="qa-empty">Belum ada soal di cakupan ini.</p>
          : active === 'kuis'
            ? <Quiz en={en} key={`${scope}:kuis`} cid={c.id} scope={scope} items={mcqItems} />
            : <Flashcards en={en} key={`${scope}:kartu`} cid={c.id} items={items} focusId={focusId} />}
      </div>
    </CurriculumCtx.Provider>
  );
}

/* ───────────── Flashcard ───────────── */

type CardFilter = 'all' | 'unrated' | 'review' | 'known';
const CARD_FILTERS: { id: CardFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'unrated', label: 'Belum dinilai' },
  { id: 'review', label: 'Ulangi' },
  { id: 'known', label: 'Paham' },
];

function Flashcards({ cid, items, focusId, en }: { en: boolean; cid: string; items: PracticeItem[]; focusId?: string }) {
  const qa = usePlaybook((s) => s.qa);
  const statusOf = (id: string): QAStatus | undefined => qa[`${cid}.${id}`];
  const byId = useMemo(() => new Map(items.map((p) => [p.item.id, p])), [items]);
  const match = (f: CardFilter, s?: QAStatus) => f === 'all' || (f === 'unrated' ? !s : s === f);
  const build = (f: CardFilter, mix: boolean) => {
    const ids = items.filter((p) => match(f, statusOf(p.item.id))).map((p) => p.item.id);
    return mix ? shuffled(ids) : ids;
  };

  const [filter, setFilter] = useState<CardFilter>('all');
  const [mix, setMix] = useState(false);
  const [deck, setDeck] = useState(() => {
    const ids = items.map((p) => p.item.id);
    return { ids, pos: Math.max(0, focusId ? ids.indexOf(focusId) : 0) };
  });
  const [flipped, setFlipped] = useState(false);

  const restart = (f: CardFilter, m: boolean, at?: string) => {
    const ids = build(f, m);
    setFilter(f);
    setMix(m);
    setDeck({ ids, pos: Math.max(0, at ? ids.indexOf(at) : 0) });
    setFlipped(false);
  };

  // Dari pencarian atau tautan "Flashcard" di modul: langsung ke kartu yang dituju.
  const previousFocus = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!focusId || !byId.has(focusId)) {
      previousFocus.current = undefined;
      return;
    }
    const jump = (id: string) => {
      const ids = items.map((p) => p.item.id);
      setFilter('all');
      setMix(false);
      setDeck({ ids, pos: Math.max(0, ids.indexOf(id)) });
      setFlipped(false);
      requestAnimationFrame(() => document.getElementById(`q-${id}`)?.scrollIntoView({ block: 'start' }));
    };
    if (previousFocus.current !== focusId) jump(focusId);
    previousFocus.current = focusId;
    const onFocus = (e: Event) => { const id = (e as CustomEvent<string>).detail; if (byId.has(id)) jump(id); };
    window.addEventListener('playbook:focus', onFocus);
    return () => window.removeEventListener('playbook:focus', onFocus);
  }, [focusId, byId, items]);

  const current = deck.ids[deck.pos] ? byId.get(deck.ids[deck.pos]) : undefined;
  const move = (d: number) => {
    setDeck((x) => ({ ...x, pos: Math.min(Math.max(0, x.pos + d), x.ids.length) }));
    setFlipped(false);
    bringIntoView('.practice .qa-toolbar');
  };
  const rate = (s: QAStatus) => {
    if (!current) return;
    markQA(cid, current.item.id, s);
    move(1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || !current) return;
      if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if ((e.key === ' ' || e.key === 'Enter') && !onControl(e)) { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && e.key === '1') rate('review');
      else if (flipped && e.key === '2') rate('known');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const counts = {
    all: items.length,
    known: items.filter((p) => statusOf(p.item.id) === 'known').length,
    review: items.filter((p) => statusOf(p.item.id) === 'review').length,
    unrated: items.filter((p) => !statusOf(p.item.id)).length,
  };
  const pct = (n: number) => `${(n / items.length) * 100}%`;
  const status = current ? statusOf(current.item.id) : undefined;

  return (
    <section className="practice">
      <div className="qa-summary">
        <div className="qa-meter" aria-hidden="true">
          <span className="seg seg-known" style={{ width: pct(counts.known) }} />
          <span className="seg seg-review" style={{ width: pct(counts.review) }} />
        </div>
        <p className="qa-counts">
          <span className="dot dot-known" /> {counts.known} {en ? 'known' : 'paham'}
          <span className="dot dot-review" /> {counts.review} {en ? 'to review' : 'ulangi'}
          <span className="dot dot-none" /> {counts.unrated} {en ? 'unrated' : 'belum dinilai'}
        </p>
      </div>
      <div className="qa-toolbar">
        <div className="seg-control" role="group" aria-label={en ? 'Cards to display' : 'Kartu yang ditampilkan'}>
          {CARD_FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => restart(f.id, mix)}>
              {en ? { all: 'All', unrated: 'Unrated', review: 'Review', known: 'Known' }[f.id] : f.label} <span className="num">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn-ghost" aria-pressed={mix} onClick={() => restart(filter, !mix)}>
          {en ? (mix ? 'Original order' : 'Shuffle') : (mix ? 'Urutan asli' : 'Acak kartu')}
        </button>
      </div>

      {deck.ids.length === 0 ? (
        <p className="qa-empty">
          {en ? (filter === 'review' ? 'No cards marked for review.' : filter === 'known' ? 'No cards marked as known.' : 'All cards have been rated.') : filter === 'review' ? 'Belum ada kartu bertanda Ulangi.' : filter === 'known' ? 'Belum ada kartu bertanda Paham.' : 'Semua kartu sudah dinilai.'}
        </p>
      ) : !current ? (
        <div className="fc-end">
          <h2>{en ? 'Deck complete' : 'Dek selesai'}</h2>
          <p>{en ? `${deck.ids.length} cards studied. ${counts.known} known, ${counts.review} to review.` : `${deck.ids.length} kartu ditinjau. Sekarang ${counts.known} paham dan ${counts.review} perlu diulang.`}</p>
          <div className="pc-actions">
            {counts.review > 0 && <button type="button" className="btn-primary" onClick={() => restart('review', mix)}>{en ? `Review flagged cards (${counts.review})` : `Ulangi ${counts.review} kartu bertanda Ulangi`}</button>}
            <button type="button" className="btn-ghost" onClick={() => restart(filter, mix)}>{en ? 'Start over' : 'Mulai dari awal'}</button>
          </div>
        </div>
      ) : (
        <>
          <article id={`q-${current.item.id}`} className={`fc-card ${flipped ? 'is-flipped' : ''} ${status ? `is-${status}` : ''}`} aria-live="polite">
            <header className="fc-meta">
              <span className="qa-id">{current.item.id}</span>
              <a className="fc-module" href={href.module(cid, current.module.id)}>{current.module.code} · {current.module.title}</a>
              {status && <span className={`qa-state st-${status}`}>{en ? (status === 'known' ? 'Known' : 'Review') : (status === 'known' ? 'Paham' : 'Ulangi')}</span>}
            </header>
            <h2 className="fc-q"><Inline text={current.item.q} /></h2>
            {current.item.prompt && current.item.prompt.length > 0 && <div className="qa-prompt"><Blocks blocks={current.item.prompt} /></div>}
            {current.item.mcq && (
              <ol className="fc-options">
                {current.item.mcq.options.map((o, i) => (
                  <li key={i} className={flipped && i === current.item.mcq!.answer ? 'is-correct' : ''}>
                    <span className="opt-letter">{LETTERS[i]}</span>
                    <span><Inline text={o} /></span>
                  </li>
                ))}
              </ol>
            )}
            {flipped ? (
              <div className="fc-back">
                <span className="qa-label">{en ? 'Answer' : 'Jawaban'}</span>
                <Blocks blocks={current.item.a} />
                <div className="assess" role="group" aria-label={en ? 'Rate your understanding' : 'Nilai pemahamanmu'}>
                  <span className="assess-k">{en ? 'How well do you know this?' : 'Seberapa paham?'}</span>
                  <button type="button" className="assess-btn review" aria-pressed={status === 'review'} onClick={() => rate('review')}>{en ? 'Review' : 'Ulangi'} <kbd>1</kbd></button>
                  <button type="button" className="assess-btn known" aria-pressed={status === 'known'} onClick={() => rate('known')}>{en ? 'Known' : 'Paham'} <kbd>2</kbd></button>
                </div>
              </div>
            ) : (
              <button type="button" className="reveal-btn" onClick={() => setFlipped(true)}>{en ? 'Flip card' : 'Balik kartu'} <kbd>{en ? 'Space' : 'Spasi'}</kbd></button>
            )}
          </article>
          <nav className="fc-nav" aria-label={en ? 'Card navigation' : 'Navigasi kartu'}>
            <button type="button" className="btn-ghost" onClick={() => move(-1)} disabled={deck.pos === 0}>{en ? '← Previous' : '← Sebelumnya'}</button>
            <span className="fc-pos tnum">{en ? 'Card' : 'Kartu'} {deck.pos + 1} {en ? 'of' : 'dari'} {deck.ids.length}</span>
            <button type="button" className="btn-ghost" onClick={() => move(1)}>{en ? 'Next →' : 'Berikutnya →'}</button>
          </nav>
          <p className="fc-hint">{en ? 'Space to flip · ← → to move · 1 to review · 2 if known' : <>Pintasan: <kbd>Spasi</kbd> balik kartu · <kbd>←</kbd> <kbd>→</kbd> pindah · <kbd>1</kbd> Ulangi · <kbd>2</kbd> Paham</>}</p>
        </>
      )}
    </section>
  );
}

/* ───────────── Kuis pilihan ganda berskor ───────────── */

type Source = 'all' | 'new' | 'wrong';
interface Session { ids: string[]; pos: number; picks: Record<string, number>; start: number; end?: number }

function Quiz({ cid, scope, items, en }: { en: boolean; cid: string; scope: string; items: PracticeItem[] }) {
  const quiz = usePlaybook((s) => s.quiz);
  const runKey = `${cid}:${scope || 'semua'}`;
  const run = usePlaybook((s) => s.quizRuns[runKey]);
  const byId = useMemo(() => new Map(items.map((p) => [p.item.id, p])), [items]);
  const last = (id: string) => quiz[`${cid}.${id}`];

  const pools: Record<Source, string[]> = {
    all: items.map((p) => p.item.id),
    new: items.filter((p) => !last(p.item.id)).map((p) => p.item.id),
    wrong: items.filter((p) => last(p.item.id)?.ok === false).map((p) => p.item.id),
  };
  const answered = items.filter((p) => last(p.item.id));
  const correct = answered.filter((p) => last(p.item.id)!.ok).length;

  const [source, setSource] = useState<Source>('all');
  const [count, setCount] = useState<number>(items.length > 20 ? 20 : 0); // 0 = semua
  const [mix, setMix] = useState(items.length > 20);
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const start = (ids: string[]) => {
    setSession({ ids, pos: 0, picks: {}, start: Date.now() });
    bringIntoView('.practice');
  };
  const begin = () => {
    let ids = pools[source];
    if (mix) ids = shuffled(ids);
    if (count) ids = ids.slice(0, count);
    if (ids.length) start(ids);
  };

  const playing = !!session && session.end === undefined;
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [playing]);

  const finish = (s: Session) => {
    const done = s.ids.filter((id) => s.picks[id] !== undefined);
    const score = done.filter((id) => s.picks[id] === byId.get(id)!.item.mcq!.answer).length;
    if (done.length) saveQuizRun(runKey, score, done.length);
    setSession({ ...s, end: Date.now() });
    bringIntoView('.practice');
  };

  const currentId = session && session.end === undefined ? session.ids[session.pos] : undefined;
  const current = currentId ? byId.get(currentId) : undefined;
  const picked = current && session ? session.picks[current.item.id] : undefined;

  const pick = (i: number) => {
    if (!session || !current || picked !== undefined) return;
    const ok = i === current.item.mcq!.answer;
    answerQuiz(cid, current.item.id, ok);
    setSession({ ...session, picks: { ...session.picks, [current.item.id]: i } });
  };
  const next = () => {
    if (!session || picked === undefined) return;
    if (session.pos + 1 >= session.ids.length) finish(session);
    else setSession({ ...session, pos: session.pos + 1 });
    bringIntoView('.quiz-bar');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || !current) return;
      const n = current.item.mcq!.options.length;
      const k = e.key.toLowerCase();
      const idx = /^[1-8]$/.test(k) ? Number(k) - 1 : LETTERS.toLowerCase().indexOf(k);
      if (picked === undefined && k.length === 1 && idx >= 0 && idx < n) pick(idx);
      else if (picked !== undefined && e.key === 'Enter' && !onControl(e)) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* Persiapan sesi */
  if (!session) {
    const pool = pools[source].length;
    const n = count ? Math.min(count, pool) : pool;
    return (
      <section className="practice quiz-setup">
        <div className="quiz-stats">
          <div><span className="eyebrow">{en ? 'Last score' : 'Skor terakhir'}</span><strong className="tnum">{run ? `${run.score}/${run.total}` : '–'}</strong>{run && <span>{Math.round((run.score / run.total) * 100)}% · {en ? 'best' : 'terbaik'} {run.bestPct}%</span>}</div>
          <div><span className="eyebrow">{en ? 'Answered' : 'Pernah dijawab'}</span><strong className="tnum">{answered.length}/{items.length}</strong><span>{en ? `${correct} correct on last attempt` : answered.length ? `${correct} benar pada jawaban terakhir` : 'belum ada'}</span></div>
          <div><span className="eyebrow">{en ? 'Incorrect last time' : 'Salah terakhir'}</span><strong className="tnum">{pools.wrong.length}</strong><span>{en ? 'questions to review' : 'soal untuk diulang'}</span></div>
        </div>
        <div className="quiz-options">
          <fieldset>
            <legend>{en ? 'Questions' : 'Soal'}</legend>
            <div className="seg-control" role="group" aria-label={en ? 'Question pool' : 'Sumber soal'}>
              <button type="button" aria-pressed={source === 'all'} onClick={() => setSource('all')}>{en ? 'All' : 'Semua'} <span className="num">{pools.all.length}</span></button>
              <button type="button" aria-pressed={source === 'new'} onClick={() => setSource('new')}>{en ? 'Unanswered' : 'Belum dijawab'} <span className="num">{pools.new.length}</span></button>
              <button type="button" aria-pressed={source === 'wrong'} onClick={() => setSource('wrong')}>{en ? 'Last incorrect' : 'Salah terakhir'} <span className="num">{pools.wrong.length}</span></button>
            </div>
          </fieldset>
          <fieldset>
            <legend>{en ? 'Number' : 'Jumlah'}</legend>
            <div className="seg-control" role="group" aria-label={en ? 'Number of questions' : 'Jumlah soal'}>
              {[10, 20, 0].map((x) => (
                <button key={x} type="button" aria-pressed={count === x} onClick={() => setCount(x)}>{en ? (x ? `${x} questions` : 'All') : (x ? `${x} soal` : 'Semua')}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{en ? 'Order' : 'Urutan'}</legend>
            <div className="seg-control" role="group" aria-label={en ? 'Question order' : 'Urutan soal'}>
              <button type="button" aria-pressed={!mix} onClick={() => setMix(false)}>{en ? 'Lesson order' : 'Sesuai modul'}</button>
              <button type="button" aria-pressed={mix} onClick={() => setMix(true)}>{en ? 'Shuffle' : 'Acak'}</button>
            </div>
          </fieldset>
        </div>
        <button type="button" className="btn-primary quiz-start" disabled={!n} onClick={begin}>
          {en ? (n ? `Start quiz (${n})` : 'No matching questions') : n ? `Mulai kuis (${n} soal)` : 'Tidak ada soal untuk pilihan ini'}
        </button>
        <p className="fc-hint">{en ? 'Allow about two minutes per question. Correct answers count as known. Incorrect answers go into review.' : <>Target tes: ±2 menit per soal. Jawaban benar ditandai <em>Paham</em>, jawaban salah ditandai <em>Ulangi</em>.</>}</p>
      </section>
    );
  }

  /* Hasil */
  if (session.end !== undefined) {
    const done = session.ids.filter((id) => session.picks[id] !== undefined);
    const wrong = done.filter((id) => session.picks[id] !== byId.get(id)!.item.mcq!.answer);
    const score = done.length - wrong.length;
    const pct = done.length ? Math.round((score / done.length) * 100) : 0;
    const ms = session.end - session.start;
    const verdict = en ? (pct === 100 ? 'Every answer was correct.' : pct >= 60 ? 'Review the questions you missed and try again.' : 'Revisit the lesson, then retry the questions you missed.') : pct >= 80 ? 'Siap. Pertahankan dengan mengulang soal yang salah.' : pct >= 60 ? 'Hampir. Ulangi soal yang salah lalu coba lagi.' : 'Baca ulang materinya, lalu kerjakan soal yang salah.';
    return (
      <section className="practice quiz-result" aria-live="polite">
        <div className={`quiz-score ${pct >= 80 ? 'is-good' : pct >= 60 ? 'is-mid' : 'is-low'}`}>
          <span className="eyebrow">{en ? 'Score' : 'Skor'}</span>
          <strong className="tnum">{score}/{done.length}</strong>
          <span className="tnum">{pct}%</span>
        </div>
        <p className="quiz-verdict">{verdict}</p>
        <dl className="quiz-meta">
          <div><dt>{en ? 'Time' : 'Waktu'}</dt><dd className="tnum">{mmss(ms)}</dd></div>
          <div><dt>{en ? 'Average per question' : 'Rata-rata per soal'}</dt><dd className="tnum">{done.length ? mmss(ms / done.length) : '–'}</dd></div>
          <div><dt>{en ? 'Best score' : 'Skor terbaik'}</dt><dd className="tnum">{run ? `${run.bestPct}%` : `${pct}%`}</dd></div>
        </dl>
        {wrong.length > 0 && (
          <>
            <h2 className="quiz-sub">{en ? 'Review' : 'Perlu diulang'} ({wrong.length})</h2>
            <ol className="quiz-wrong">
              {wrong.map((id) => {
                const p = byId.get(id)!;
                const m = p.item.mcq!;
                return (
                  <li key={id}>
                    <a href={href.practice(cid, scope, `q-${id}`)}><span className="qa-id">{id}</span> {plain(p.item.q)}</a>
                    <span className="quiz-pair">{en ? 'Your answer' : 'Jawabanmu'} <b>{LETTERS[session.picks[id]]}</b> · {en ? 'correct' : 'benar'} <b>{LETTERS[m.answer]}</b></span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
        <div className="pc-actions">
          {wrong.length > 0 && <button type="button" className="btn-primary" onClick={() => start(wrong)}>{en ? `Retry incorrect answers (${wrong.length})` : `Ulangi ${wrong.length} soal yang salah`}</button>}
          <button type="button" className="btn-ghost" onClick={() => setSession(null)}>{en ? 'New quiz' : 'Kuis baru'}</button>
        </div>
      </section>
    );
  }

  /* Soal berjalan */
  if (!current) return null;
  const m = current.item.mcq!;
  const answeredNow = session.ids.filter((id) => session.picks[id] !== undefined);
  const right = answeredNow.filter((id) => session.picks[id] === byId.get(id)!.item.mcq!.answer).length;
  return (
    <section className="practice quiz-play">
      <div className="quiz-bar">
        <span className="tnum">{en ? 'Question' : 'Soal'} {session.pos + 1} {en ? 'of' : 'dari'} {session.ids.length}</span>
        <span className="tnum quiz-tally"><span className="ok">{en ? 'Correct' : 'Benar'} {right}</span> · <span className="no">{en ? 'Incorrect' : 'Salah'} {answeredNow.length - right}</span></span>
        <span className="tnum quiz-time" aria-label={en ? 'Elapsed time' : 'Waktu berjalan'}>{mmss(now - session.start)}</span>
      </div>
      <div className="qa-meter" aria-hidden="true"><span className="seg seg-known" style={{ width: `${(answeredNow.length / session.ids.length) * 100}%` }} /></div>
      <article id={`q-${current.item.id}`} className="fc-card quiz-card">
        <header className="fc-meta">
          <span className="qa-id">{current.item.id}</span>
          <span className="fc-module">{current.module.code} · {current.module.title}</span>
        </header>
        <h2 className="fc-q"><Inline text={current.item.q} /></h2>
        {current.item.prompt && current.item.prompt.length > 0 && <div className="qa-prompt"><Blocks blocks={current.item.prompt} /></div>}
        <div className="quiz-opts" role="group" aria-label={en ? 'Answer choices' : 'Pilihan jawaban'}>
          {m.options.map((o, i) => {
            const state = picked === undefined ? '' : i === m.answer ? 'is-correct' : i === picked ? 'is-wrong' : 'is-dim';
            return (
              <button key={i} type="button" className={`quiz-opt ${state}`} disabled={picked !== undefined} aria-pressed={picked === i} onClick={() => pick(i)}>
                <span className="opt-letter">{LETTERS[i]}</span>
                <span className="opt-text"><Inline text={o} /></span>
              </button>
            );
          })}
        </div>
        {picked !== undefined && (
          <div className={`quiz-feedback ${picked === m.answer ? 'is-good' : 'is-bad'}`}>
            <p className="quiz-verdict-line">{en ? (picked === m.answer ? 'Correct.' : `The correct answer is ${LETTERS[m.answer]}.`) : picked === m.answer ? 'Benar.' : `Kurang tepat. Jawaban yang benar: ${LETTERS[m.answer]}.`}</p>
            <Blocks blocks={current.item.a} />
          </div>
        )}
      </article>
      <div className="fc-nav">
        <button type="button" className="btn-ghost" onClick={() => finish(session)}>{en ? 'End quiz' : 'Akhiri kuis'}</button>
        <button type="button" className="btn-primary" onClick={next} disabled={picked === undefined}>
          {session.pos + 1 >= session.ids.length ? (en ? 'See results' : 'Lihat hasil') : (en ? 'Next question →' : 'Soal berikutnya →')}
        </button>
      </div>
      <p className="fc-hint">{en ? 'Choose A–D or 1–4 · Press Enter to continue' : <>Pintasan: <kbd>A</kbd>–<kbd>D</kbd> atau <kbd>1</kbd>–<kbd>4</kbd> memilih · <kbd>Enter</kbd> lanjut</>}</p>
    </section>
  );
}
