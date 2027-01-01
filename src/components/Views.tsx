import { Fragment, useEffect, useState } from 'react';
import { curricula, findCurriculum, findModule, groupByTrack, learning } from '../data';
import { focusContent, href } from '../lib/router';
import { rememberSection, setReadingSize, toggleDone, toggleFocusMode, usePlaybook, visit, type ReadingSize } from '../lib/store';
import { useStudyTarget } from '../lib/study';
import { descriptions, studyTracks, subjects } from '../lib/learning-map';
import { Archive, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronDown, Circle, ClipboardList, Layers, List, Maximize, Minimize, Search, X } from 'lucide-react';
import { BookmarkButton, CourseIcon } from './CourseTools';
import { FinanceEntry, FinanceReader } from './FinanceReader';
import { curriculumDone, moduleMeta } from '../lib/stats';
import type { Curriculum } from '../types';
import { Badge, Blocks } from './Blocks';
import { CurriculumCtx, ModuleCtx } from './context';
import { collectQA, trackScope } from '../lib/practice';
import { plain } from '../lib/inline';

function Progress({ value, total, label }: { value: number; total: number; label?: string }) {
  return (
    <div className="progress">
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={value} aria-label={label}>
        <span style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
      </div>
      <span className="progress-n tnum">
        {value}/{total}
      </span>
    </div>
  );
}

/* ───────────── Ringkasan kurikulum ───────────── */

export function CurriculumView({ cid }: { cid: string }) {
  const language = usePlaybook((s) => s.financeLanguage);
  const c = findCurriculum(cid, language);
  return c ? <CoursePage c={c} /> : <NotFound />;
}

function CoursePage({ c }: { c: Curriculum }) {
  const en = c.language === 'en';
  const done = usePlaybook((s) => s.done);
  const place = usePlaybook((s) => s.recent[c.id]);
  const tracks = studyTracks(c);
  const current = tracks.find((g) => !g.archive && g.modules.some(({ module }) => module.id === place?.mid));
  const [expanded, setExpanded] = useState<number[]>([current?.position ?? 0]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  useEffect(() => { window.scrollTo(0, 0); }, [c.id]);
  const d = curriculumDone(c, done);
  const total = learning(c).length;
  const study = tracks.filter((t) => !t.archive);
  const nTracks = study.length;
  const allOpen = study.every((t) => expanded.includes(t.position));
  const term = query.trim().toLowerCase();
  const visibleTracks = tracks.map((group) => ({ ...group,
    finished: group.modules.filter(({ module }) => done[`${c.id}.${module.id}`]).length,
    visibleModules: group.modules.filter(({ module: m }) => {
    const isDone = !!done[`${c.id}.${m.id}`];
    return `${m.title} ${m.summary} ${m.track ?? ''} ${m.code} ${group.phase}`.toLowerCase().includes(term)
      && (status === 'all' || (!m.archive && (status === 'done' ? isDone : !isDone)));
  }) })).filter((group) => group.visibleModules.length);
  const matchCount = visibleTracks.reduce((count, group) => count + group.visibleModules.length, 0);
  const filtered = !!term || status !== 'all';
  const phases = new Map<string, typeof visibleTracks>();
  for (const track of visibleTracks) {
    if (!phases.has(track.phase)) phases.set(track.phase, []);
    phases.get(track.phase)!.push(track);
  }
  function jumpTo(position: number) {
    if (!filtered && !expanded.includes(position)) setExpanded([...expanded, position]);
    requestAnimationFrame(() => {
      const heading = document.getElementById(`track-${position}`);
      heading?.scrollIntoView({ block: 'start' });
      heading?.querySelector('button')?.focus({ preventScroll: true });
    });
  }
  const allQ = learning(c).flatMap((m) => collectQA(m.blocks));
  const qTotal = allQ.length;
  const mcqTotal = allQ.filter((q) => q.mcq).length;

  return (
    <CurriculumCtx.Provider value={c.id}>
      <div lang={c.language} className={`page course-page hue-${c.hue}`}>
        <header className="page-head">
          <div className="course-heading">
            <p className="eyebrow">
              <CourseIcon course={c} />
              {en ? 'Economics & finance' : subjects.find((s) => s.courses.some((course) => course.id === c.id))?.label}
            </p>
            <BookmarkButton course={c} />
          </div>
          <h1 lang={c.language}>{c.title}</h1>
          <p className="lede" lang={c.language}>{descriptions[c.id] ?? c.description}</p>
          {c.id === 'finance' && <FinanceEntry />}
          <div className="course-facts"><span><BookOpen size={15} />{total} {en ? 'lessons' : 'modul belajar'}</span><span><Layers size={15} />{nTracks} {en ? 'tracks' : 'track'}</span>{qTotal > 0 && <span><ClipboardList size={15} />{en ? `${qTotal} practice questions` : `${qTotal.toLocaleString('id-ID')} soal latihan`}</span>}</div>
          <div className="course-completion"><span>{en ? `${d} of ${total} lessons completed` : `${d} dari ${total} modul selesai`}</span><strong>{Math.round(100 * d / Math.max(1, total))}%</strong></div>
          <Progress value={d} total={total} label={en ? 'Course progress' : 'Progres kurikulum'} />
          <div className="course-actions">
            <CourseStart course={c} />
            {qTotal > 0 && (
              <a className="practice-link" href={href.practice(c.id)} title={en ? `${mcqTotal} multiple-choice questions` : `${mcqTotal} soal pilihan ganda`}>
                <ClipboardList size={16} /> {en ? 'Practice' : 'Latihan soal'} ({qTotal})
              </a>
            )}
            {tracks.length > 1 && (
              <label className="jump-track">
                <List size={16} /> {en ? 'Choose track' : 'Pilih track'}
                <select aria-label={en ? 'Choose track' : 'Pilih track'} value="" onChange={(e) => jumpTo(Number(e.target.value))}>
                  <option value="" disabled>{en ? 'Choose track' : 'Pilih track'}</option>
                  {Array.from(phases, ([phase, groups]) => {
                    const options = groups.map((g) => <option key={g.position} value={g.position}>{g.title || 'Daftar modul'}</option>);
                    return phase ? <optgroup key={phase} label={phase}>{options}</optgroup> : options;
                  })}
                </select>
              </label>
            )}
          </div>
        </header>

        <details className="course-overview">
          <summary>{en ? 'About the course and study guide' : <>Tentang kurikulum{c.intro && ' & panduan belajar'}</>}</summary>
          <p>{c.description}</p>
          {c.intro && <Blocks blocks={c.intro} />}
        </details>

        {c.sources && c.sources.length > 0 && (
          <details className="course-sources">
            <summary>{en ? 'Sources' : 'Sumber materi'} ({c.sources.length})</summary>
            <ul>{c.sources.map((source, i) => <li key={i}>{source}</li>)}</ul>
          </details>
        )}

        <div className="course-layout">
          <aside className="course-outline">
            <h2>{en ? 'Learning path' : 'Peta belajar'}</h2>
            <nav aria-label={en ? 'Course tracks' : 'Daftar track kurikulum'}>
              {Array.from(phases, ([phase, groups]) => <Fragment key={phase}>
                {phase && <strong className="outline-phase">{phase}</strong>}
                {groups.map(({ position, title, modules, archive, finished }) => {
                  const complete = !archive && finished === modules.length;
                  return <button key={position} type="button" onClick={() => jumpTo(position)} aria-controls={`track-${position}`}>
                    <span className={`outline-step${complete ? ' is-complete' : ''}`}>
                      {archive ? <Archive size={14} /> : complete ? <CheckCircle2 size={14} /> : String(position + 1).padStart(2, '0')}
                    </span>
                    <span>{title || 'Daftar modul'}<small>{archive ? `${modules.length} dokumen` : `${finished}/${modules.length} ${en ? 'lessons completed' : 'modul selesai'}`}</small></span>
                  </button>;
                })}
              </Fragment>)}
            </nav>
          </aside>
          <div className="course-tracks">
          <div className="course-section-title">
            <h2>{en ? 'Lessons' : 'Materi pembelajaran'}</h2>
            {!filtered && nTracks > 1 && <button type="button" onClick={() => setExpanded(allOpen ? [] : study.map((t) => t.position))}>
              {en ? (allOpen ? 'Collapse all' : 'Expand all') : (allOpen ? 'Tutup semua' : 'Buka semua')}
            </button>}
          </div>
          <div className="module-filters">
            <label className="module-search"><Search size={17} aria-hidden="true" /><input type="search" aria-label={en ? 'Search this course' : 'Cari modul dalam kurikulum'} placeholder={en ? 'Search by lesson or track...' : 'Cari judul modul atau track...'} value={query} onChange={(e) => setQuery(e.target.value)} />{query && <button type="button" aria-label={en ? 'Clear search' : 'Hapus pencarian modul'} onClick={() => setQuery('')}><X size={15} /></button>}</label>
            <label className="module-status">{en ? 'Progress' : 'Status belajar'}<select aria-label={en ? 'Lesson status' : 'Status modul'} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">{en ? 'All lessons' : 'Semua modul'}</option><option value="pending">{en ? 'Incomplete' : 'Belum selesai'}</option><option value="done">{en ? 'Completed' : 'Selesai'}</option></select></label>
          </div>
          {filtered && <div className="module-results"><p role="status">{en ? `Matching lessons · ${matchCount}` : `${matchCount} modul ditemukan`}</p><button type="button" onClick={() => { setQuery(''); setStatus('all'); }}>{en ? 'Reset filters' : 'Reset filter'}</button></div>}
          {!visibleTracks.length && <div className="module-empty"><Search size={28} aria-hidden="true" /><h3>{en ? 'No matching lessons' : 'Belum ada modul yang cocok'}</h3><p>{en ? 'Try another keyword or progress filter.' : 'Coba kata kunci lain atau pilih status belajar yang berbeda.'}</p></div>}
        {visibleTracks.map((g, index) => {
          const i = g.position;
          const open = filtered || expanded.includes(i);
          const showPhase = g.phase && g.phase !== visibleTracks[index - 1]?.phase;
          const questionCount = !g.archive && g.title && nTracks > 1 ? trackQ(g.modules) : 0;
          return (
            <Fragment key={i}>
            {showPhase && <div className="phase-label">{g.phase}</div>}
            <section className={`track${g.archive ? ' track-archive' : ''}${open ? ' is-open' : ''}`}>
              <header className="track-head">
                <span className="track-step">{g.archive ? <Archive size={16} /> : String(i + 1).padStart(2, '0')}</span>
                <h2 id={`track-${i}`}>
                  <button type="button" aria-controls={`lessons-${i}`} aria-expanded={open} aria-disabled={filtered}
                    onClick={() => {
                      if (!filtered) setExpanded(open ? expanded.filter((id) => id !== i) : [...expanded, i]);
                    }}>
                    {g.title || 'Daftar modul'}
                    {!filtered && <ChevronDown size={18} aria-hidden="true" />}
                  </button>
                </h2>
                <span className="track-n tnum">
                  {g.archive ? `${g.modules.length} dokumen` : `${g.finished}/${g.modules.length} ${en ? 'completed' : 'selesai'}`}
                </span>
                {open && g.summary && <p>{g.summary}</p>}
                {open && questionCount > 0 && (
                  <a className="track-practice" href={href.practice(c.id, trackScope(g.title, c))}>{en ? `Practice this track (${questionCount} questions)` : `Latihan track (${questionCount} soal)`} →</a>
                )}
              </header>
              <ol className="m-list" hidden={!open} id={`lessons-${i}`}>
                {g.visibleModules.map(({ module: m }) => {
                  const isDone = !!done[`${c.id}.${m.id}`];
                  const meta = moduleMeta(m, c.language);
                  return (
                    <li key={m.id} className={isDone ? 'is-done' : ''}>
                      <a href={href.module(c.id, m.id)}>
                        <span className="m-code tnum">{m.code}</span>
                        <span className="m-body">
                          <span className="m-title">{m.title}</span>
                          {m.summary && <span className="m-sum">{m.summary}</span>}
                        </span>
                        <span className="m-meta">
                          {m.level && <LevelBadge level={m.level} />}
                          {meta.map((x) => (
                            <span key={x} className="chip">
                              {x}
                            </span>
                          ))}
                        </span>
                        {!g.archive && <span className="m-state">{isDone ? <CheckCircle2 size={19} aria-label={en ? 'Completed' : 'Selesai'} /> : <Circle size={19} aria-label={en ? 'Incomplete' : 'Belum selesai'} />}</span>}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
            </Fragment>
          );
        })}
          </div>
        </div>
      </div>
    </CurriculumCtx.Provider>
  );
}

function CourseStart({ course }: { course: Curriculum }) {
  const { complete, started, lesson, link } = useStudyTarget(course);
  const en = course.language === 'en';
  return <a className="btn-primary" href={link} title={lesson.title}>
    {complete ? (en ? 'Review' : 'Ulas lagi') : started || lesson !== course.modules[0] ? (en ? 'Continue learning' : 'Lanjutkan belajar') : (en ? 'Start learning' : 'Mulai belajar')}
    <ArrowRight size={16} />
  </a>;
}

const trackQ = (mods: { module: import('../types').Module }[]) => mods.reduce((n, { module: m }) => n + collectQA(m.blocks).length, 0);

function LevelBadge({ level }: { level: 'Easy' | 'Med' | 'Hard' }) {
  const tone = level === 'Easy' ? 'low' : level === 'Med' ? 'mid' : 'high';
  return <Badge tone={tone}>{{ Easy: 'Pemula', Med: 'Menengah', Hard: 'Lanjutan' }[level]}</Badge>;
}

/* ───────────── Modul ───────────── */

export function ModuleView({ cid, mid, focusId }: { cid: string; mid: string; focusId?: string }) {
  const language = usePlaybook((s) => s.financeLanguage);
  const hit = findModule(cid, mid, language);
  const exists = !!hit;
  const isDone = usePlaybook((s) => !!s.done[`${hit?.curriculum.id ?? cid}.${hit?.module.id ?? mid}`]);
  const readingSize = usePlaybook((s) => s.readingSize);
  const focusMode = usePlaybook((s) => s.focusMode);
  const realCid = hit?.curriculum.id ?? cid;
  const realMid = hit?.module.id ?? mid;

  useEffect(() => {
    if (!exists) return;
    visit(realCid, realMid, hit?.module.archive);
    if (focusId) {
      const frame = requestAnimationFrame(() => focusContent(focusId));
      return () => cancelAnimationFrame(frame);
    } else {
      window.scrollTo(0, 0);
    }
  }, [realCid, realMid, exists, focusId, hit?.module.archive]);

  if (!hit) return <NotFound />;
  const { curriculum: c, module: m, index } = hit;
  const en = c.language === 'en';
  // Pager hanya berpindah di antara modul sejenis (belajar ↔ belajar, arsip ↔ arsip).
  const sameKind = (x?: (typeof c.modules)[number]) => (x && !!x.archive === !!m.archive ? x : undefined);
  const prev = sameKind(c.modules[index - 1]);
  const next = sameKind(c.modules[index + 1]);
  const total = learning(c).length;
  const meta = moduleMeta(m, c.language);
  // Jangan ulangi ringkasan bila kalimatnya persis pembuka paragraf pertama.
  const first = m.blocks[0];
  const lede =
    first?.type === 'p' && plain(first.text).replace(/\s+/g, ' ').startsWith(m.summary.replace(/…$/, '')) ? '' : m.summary;

  return (
    <CurriculumCtx.Provider value={c.id}>
      <ModuleCtx.Provider value={m.id}>
      <article lang={c.language} className={`page reader-page reading-${readingSize} hue-${c.hue}`}>
        <div className="reader-toolbar">
          <a className="reader-back" aria-label={en ? `Back to ${c.short}` : `Kembali ke ${c.short}`} href={href.curriculum(c.id)}><ArrowLeft size={16} aria-hidden="true" /> <span>{c.short}</span></a>
          <div className="reader-controls">
            <BookmarkButton course={c} lesson={m} />
            <label className="reading-select"><span aria-hidden="true">Aa</span><select aria-label={en ? 'Text size' : 'Ukuran teks materi'} value={readingSize} onChange={(e) => setReadingSize(e.target.value as ReadingSize)}><option value="compact">{en ? 'Compact' : 'Ringkas'}</option><option value="comfortable">{en ? 'Comfortable' : 'Nyaman'}</option><option value="large">{en ? 'Large' : 'Besar'}</option></select></label>
            <button type="button" className="focus-btn" aria-pressed={focusMode} onClick={toggleFocusMode}>{focusMode ? <Minimize size={15} /> : <Maximize size={15} />} {en ? (focusMode ? 'Exit focus' : 'Focus mode') : (focusMode ? 'Keluar fokus' : 'Mode fokus')}</button>
          </div>
        </div>
        <LessonSwitcher key={c.language} course={c} currentId={m.id} />
        <div className="reader-layout">
        <div className="reader-sheet">
        <header className="page-head">
          <p className="eyebrow">
            <a href={href.curriculum(c.id)} className="mono-chip">
              {c.monogram}
            </a>{' '}
            {c.short}
            {m.track ? ` · ${m.track}` : ''} · {m.archive ? m.code : en ? `Lesson ${index + 1} of ${total}` : `Modul ${index + 1} dari ${total}`}
          </p>
          <h1 lang={c.language}>{m.title}</h1>
          {lede && <p className="lede" lang={c.language}>{lede}</p>}
          {c.id === 'finance' && <FinanceEntry mid={m.id} />}
          {(m.level || meta.length > 0) && (
            <div className="head-meta">
              {m.level && <LevelBadge level={m.level} />}
              {meta.map((x) => (
                <span key={x} className="chip">
                  {x}
                </span>
              ))}
              {isDone && <span className="chip chip-done">{en ? 'Completed' : 'Selesai'}</span>}
            </div>
          )}
        </header>

        <div className="reading-content" lang={c.language}>
          <Blocks blocks={m.blocks} anchorPrefix="section" />
          {c.id === 'finance' && <FinanceReader mid={m.id} focusId={focusId} />}
        </div>

        <footer className="m-foot">
          {!m.archive && (
            <button type="button" className={`done-btn ${isDone ? 'is-done' : ''}`} aria-pressed={isDone} onClick={() => toggleDone(c.id, m.id)}>
              <span className="tick" aria-hidden="true" />
              {en ? (isDone ? 'Completed · undo' : 'Mark lesson complete') : isDone ? 'Modul selesai — klik untuk batalkan' : 'Tandai modul ini selesai'}
            </button>
          )}
          <nav className="pager" aria-label={en ? 'Previous and next lesson' : 'Modul sebelumnya dan berikutnya'}>
            {prev ? (
              <a href={href.module(c.id, prev.id)} className="pager-prev">
                <span className="eyebrow">{en ? 'Previous' : 'Sebelumnya'}</span>
                <span>
                  {prev.code} · {prev.title}
                </span>
              </a>
            ) : (
              <a href={href.curriculum(c.id)} className="pager-prev">
                <span className="eyebrow">{en ? 'Back' : 'Kembali'}</span>
                <span>{en ? 'Course overview' : 'Ringkasan kurikulum'}</span>
              </a>
            )}
            {next ? (
              <a href={href.module(c.id, next.id)} className="pager-next">
                <span className="eyebrow">{en ? 'Next' : 'Berikutnya'}</span>
                <span>
                  {next.code} · {next.title}
                </span>
              </a>
            ) : (
              <NextCurriculum current={c} />
            )}
          </nav>
        </footer>
        </div>
        <TableOfContents en={en} cid={c.id} mid={m.id} blocks={m.blocks} />
        </div>
      </article>
      </ModuleCtx.Provider>
    </CurriculumCtx.Provider>
  );
}

function LessonSwitcher({ course, currentId }: { course: Curriculum; currentId: string }) {
  const done = usePlaybook((s) => s.done);
  const [query, setQuery] = useState('');
  const current = course.modules.find((m) => m.id === currentId)!;
  const en = course.language === 'en';
  const group = course.modules.filter((m) => !!m.archive === !!current.archive);
  const completed = group.filter((m) => done[`${course.id}.${m.id}`]).length;
  const term = query.trim().toLowerCase();
  const tracks = groupByTrack(course).filter((g) => !!g.modules[0]?.module.archive === !!current.archive);
  const [selection, setSelection] = useState('');
  const matches = tracks.filter((t) => !selection || t.title === selection).map((t) => ({
    title: t.title,
    lessons: t.modules.filter(({ module: m }) => `${m.title} ${t.title} ${m.code}`.toLowerCase().includes(term)),
  })).filter((t) => t.lessons.length);
  return <details className="lesson-switcher" onToggle={(e) => {
    if (!e.currentTarget.open) return;
    const list = e.currentTarget.querySelector('nav');
    const active = list?.querySelector('a[aria-current]');
    if (list && active) list.scrollTop += active.getBoundingClientRect().top - list.getBoundingClientRect().top - 54;
  }}>
    <summary><span className="lesson-switcher-icon"><List size={19} aria-hidden="true" /></span><span><strong>{current.archive ? 'Daftar dokumen sumber' : en ? 'Lessons' : 'Daftar pelajaran'}</strong><small>{current.track || course.short} · {current.archive ? `${group.length} dokumen` : `${completed}/${group.length} ${en ? 'lessons completed' : 'modul selesai'}`}</small></span><span className="lesson-switcher-hint">{en ? 'Switch lessons' : 'Pindah materi'}</span><span className="chev" aria-hidden="true" /></summary>
    <div className="lesson-switcher-body">
      <div className="lesson-filters">
        <label className="module-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label={en ? 'Search lessons' : 'Cari pelajaran'} placeholder={en ? 'Find a lesson...' : 'Cari pelajaran...'} value={query} onChange={(e) => setQuery(e.target.value)} />
          {query && <button type="button" aria-label={en ? 'Clear search' : 'Hapus pencarian pelajaran'} onClick={() => setQuery('')}><X size={15} /></button>}
        </label>
        {tracks.length > 1 && <select aria-label={en ? 'Filter tracks' : 'Filter track pelajaran'} value={selection} onChange={(e) => setSelection(e.target.value)}>
          <option value="">{en ? 'All tracks' : 'Semua track'}</option>
          {tracks.map((t) => <option key={t.title} value={t.title}>{t.title}</option>)}
        </select>}
      </div>
      <nav key={`${selection}/${term}`} aria-label={en ? 'Lessons in this course' : 'Daftar pelajaran kurikulum'}>
        {matches.map(({ title, lessons }) => <div key={title}>
          <h3>{title}</h3>
          <ol>{lessons.map(({ module: m }) => <li key={m.id}>
            <a href={href.module(course.id, m.id)} aria-current={m.id === currentId ? 'page' : undefined}
              onClick={(e) => { if (m.id === currentId) e.currentTarget.closest('details')?.removeAttribute('open'); }}>
              <span className="lesson-number">{m.code}</span><span><strong>{m.title}</strong></span>
              {m.id === currentId ? <span className="current-lesson">{en ? 'Current lesson' : 'Sedang dibaca'}</span>
                : done[`${course.id}.${m.id}`] ? <CheckCircle2 size={17} aria-label={en ? 'Completed' : 'Selesai'} /> : <ArrowRight size={16} aria-hidden="true" />}
            </a>
          </li>)}</ol>
        </div>)}
      </nav>
      {!matches.length && <p className="lesson-empty" role="status">{en ? 'No lessons found. Try another keyword.' : 'Tidak ada pelajaran yang cocok. Coba kata kunci lain.'}</p>}
    </div>
  </details>;
}

function TableOfContents({ cid, mid, blocks, en }: { en: boolean; cid: string; mid: string; blocks: import('../types').Block[] }) {
  const sections = blocks.flatMap((b, i) => b.type === 'h' ? [{ id: `section-${i}`, title: plain(b.text), sub: b.level === 4 }] : []);
  const [active, setActive] = useState(sections[0]?.id ?? '');
  const [progress, setProgress] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(() => window.matchMedia('(min-width: 1251px)').matches);
  useEffect(() => {
    const sheet = document.querySelector<HTMLElement>('.reader-sheet');
    if (!sheet) return;
    let frame = 0;
    const update = () => {
      const bounds = sheet.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - window.innerHeight + 90);
      setProgress(Math.min(100, Math.max(0, Math.round((90 - bounds.top) / distance * 100))));
      const headings = sheet.querySelectorAll<HTMLElement>('[id^="section-"]');
      let current: string | undefined;
      for (const h of headings) {
        if (h.getBoundingClientRect().top > 180) break;
        current = h.id;
      }
      setActive(current ?? headings[0]?.id ?? '');
      if (frame) rememberSection(cid, mid, current);
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const observer = new ResizeObserver(onScroll);
    observer.observe(sheet);
    update();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [cid, mid]);

  return <aside className="reader-aside">
    <details className="contents" open={contentsOpen} onToggle={(e) => setContentsOpen(e.currentTarget.open)}>
      <summary>{en ? 'IN THIS LESSON' : 'DALAM MODUL INI'} <span className="chev" aria-hidden="true" /></summary>
      {sections.length ? <nav aria-label={en ? 'Lesson contents' : 'Daftar isi modul'}><ol>{sections.map((s) => <li key={s.id} className={s.sub ? 'is-sub' : ''}><a href={href.section(cid, mid, s.id)} aria-current={active === s.id ? 'location' : undefined} onClick={() => { if (window.location.hash === href.section(cid, mid, s.id)) focusContent(s.id); }}>{s.title}</a></li>)}</ol></nav> : <p className="contents-empty">Baca materi dan latihan di halaman ini.</p>}
    </details>
    <div className="reading-progress"><span>{en ? 'Reading position' : 'Posisi membaca'} <strong className="tnum">{progress}%</strong></span><div className="bar" role="progressbar" aria-label={en ? 'Reading position' : 'Posisi membaca'} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div><p>{en ? 'Take your time with each section before moving on.' : 'Luangkan waktu. Pahami satu bagian sebelum melanjutkan.'}</p></div>
    <a className="back-to-top" href={href.module(cid, mid)} onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}>{en ? '↑ Back to top' : '↑ Kembali ke atas'}</a>
  </aside>;
}

function NextCurriculum({ current }: { current: Curriculum }) {
  const i = curricula.findIndex((c) => c.id === current.id);
  const nextC = curricula[(i + 1) % curricula.length];
  if (nextC.id === current.id) return <span />;
  return (
    <a href={href.curriculum(nextC.id)} className="pager-next">
      <span className="eyebrow">{current.language === 'en' ? 'Next course' : 'Kurikulum berikutnya'}</span>
      <span>{nextC.title}</span>
    </a>
  );
}

export function NotFound() {
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Tidak ditemukan</p>
        <h1>Halaman ini tidak ada</h1>
        <p className="lede">
          Link mungkin sudah berubah. <a href={href.home()}>Kembali ke beranda</a> untuk memilih kurikulum.
        </p>
      </header>
    </div>
  );
}
