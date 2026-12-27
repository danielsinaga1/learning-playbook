import { useEffect, useState } from 'react';
import {
  ArrowRight, BookOpen, CalendarDays, ChartNoAxesColumnIncreasing, Check, ChevronRight,
  ClipboardList, Clock3, CodeXml, Layers, LayoutGrid, List, RotateCcw, Search, Sparkles, ArrowUpRight, Compass,
} from 'lucide-react';
import { curricula, findModule, learning } from '../data';
import { collectQA } from '../lib/practice';
import { href, type LibraryView } from '../lib/router';
import { countCode, countVocab, curriculumDone } from '../lib/stats';
import { moduleKey, usePlaybook } from '../lib/store';
import { useStudyTarget } from '../lib/study';
import { descriptions, subjects } from '../lib/learning-map';
import type { Curriculum, Module } from '../types';
import { BookmarkButton, CourseIcon } from './CourseTools';

const catalog = curricula.map((course) => {
  const modules = learning(course);
  const tracks = course.tracks?.filter((t) => t.title !== 'Arsip Sumber') ?? [];
  const questions = modules.flatMap((m) => collectQA(m.blocks));
  const words = modules.reduce((n, m) => n + countVocab(m.blocks), 0);
  const text = [course.title, course.short, course.description, descriptions[course.id], ...tracks.map((t) => t.title)];
  return { course, modules, tracks, questions, words, keywords: text.join(' ').toLowerCase() };
});

const stats = [
  { label: 'Kurikulum', value: catalog.length, icon: BookOpen, color: 'violet' },
  { label: 'Modul belajar', value: catalog.reduce((n, c) => n + c.modules.length, 0), icon: Layers, color: 'blue' },
  { label: 'Soal latihan', value: catalog.reduce((n, c) => n + c.questions.length, 0), icon: ClipboardList, color: 'orange' },
  { label: 'Contoh kode', value: catalog.reduce((n, c) => n + c.modules.reduce((i, m) => i + countCode(m.blocks), 0), 0), icon: CodeXml, color: 'teal' },
];
const filters = [
  { id: 'all', label: 'Semua' },
  { id: 'started', label: 'Sedang dipelajari' },
  { id: 'new', label: 'Belum dimulai' },
  { id: 'done', label: 'Selesai' },
] as const;

const categories = [{ id: 'all', label: 'Semua bidang' }, ...subjects];

const titles = { home: 'Jelajahi kurikulum', kurikulum: 'Semua kurikulum', tersimpan: 'Tersimpan', latihan: 'Latihan soal' };
const level = { Easy: 'Pemula', Med: 'Menengah', Hard: 'Lanjutan' };

function FeaturedLesson() {
  const last = usePlaybook((s) => s.last);
  const hit = last && findModule(last.cid, last.mid);
  const course = hit?.curriculum ?? curricula[0];
  const lessons = learning(course);
  const target = useStudyTarget(course);
  const review = hit && (hit.module.archive || target.complete);
  const lesson = review ? hit.module : target.lesson;
  const link = review ? href.module(course.id, lesson.id) : target.link;
  const next = hit && lesson !== hit.module;
  const label = !hit ? 'Mulai belajar' : next ? 'Modul berikutnya' : review ? 'Baca ulang' : 'Lanjutkan belajar';

  return (
    <section className={`hero${lesson.title.length > 38 ? ' long-title' : ''}`} aria-label="Rekomendasi belajar">
      <div className="learning-visual" aria-hidden="true">
        <div className="visual-orbit" />
        <div className="visual-note"><span /><span /><span /></div>
        <div className="visual-book"><BookOpen size={48} /><span>LEARN. BUILD. REPEAT.</span></div>
        <div className="visual-check"><Check size={20} /></div>
        <div className="visual-code"><CodeXml size={19} /><span>Selangkah lebih mahir</span></div>
      </div>
      <div className="hero-copy">
        <div className="hero-tag">
          {hit ? <BookOpen size={16} /> : <Sparkles size={16} />}
          {hit ? course.short : 'Langkah pertama'}
        </div>
        <h2 title={lesson.title}>{lesson.title}</h2>
        <div className="hero-meta">
          {!hit && <span><BookOpen /> {course.short}</span>}
          <span><Layers /> {lesson.archive ? 'Arsip' : `Modul ${lessons.indexOf(lesson) + 1} dari ${lessons.length}`}</span>
          {lesson.duration && <span><Clock3 /> {lesson.duration}</span>}
          {hit && lesson.level && <span><ChartNoAxesColumnIncreasing /> {level[lesson.level]}</span>}
        </div>
        <div className="hero-actions">
          <a className={`primary-link${next ? '' : ' resume'}`} href={link}>
            {label} <ArrowRight size={17} />
          </a>
          {next
            ? <a className="resume" href={href.module(course.id, hit.module.id)}>Baca ulang <ChevronRight size={16} /></a>
            : <a href={href.curriculum(course.id)}>Lihat kurikulum <ChevronRight size={16} /></a>}
        </div>
      </div>
    </section>
  );
}

function LearningSummary() {
  const done = usePlaybook((s) => s.done);
  const recent = usePlaybook((s) => s.recent);
  const qa = usePlaybook((s) => s.qa);
  const finished = catalog.reduce((n, { course }) => n + curriculumDone(course, done), 0);
  const started = catalog.filter(({ course, modules }) => curriculumDone(course, done) < modules.length
    && (recent[course.id] || modules.some((m) => done[moduleKey(course.id, m.id)])));
  const completed = catalog.filter(({ course, modules }) => curriculumDone(course, done) === modules.length).length;
  const reviews = catalog.reduce((n, { course, questions }) => n + questions.filter((q) => qa[`${course.id}.${q.id}`] === 'review').length, 0);
  return <section className="learning-summary" aria-label="Ringkasan belajar pribadi">
    <div className="panel-heading"><span className="panel-icon"><ChartNoAxesColumnIncreasing size={18} /></span><h2>Perjalanan belajarmu</h2></div>
    <div className="personal-metrics">
      <div><strong>{finished.toLocaleString('id-ID')}</strong><span>Modul selesai</span></div>
      <div><strong>{started.length.toLocaleString('id-ID')}</strong><span>Kurikulum aktif</span></div>
      <div><strong>{completed.toLocaleString('id-ID')}</strong><span>Kurikulum tuntas</span></div>
    </div>
    <a className="summary-action" href={href.library(reviews ? 'latihan' : 'kurikulum')}>
      {reviews ? <RotateCcw size={17} /> : <Compass size={17} />}
      <span>{reviews ? `${reviews} soal menunggu untuk diulang` : 'Lihat semua kurikulum'}</span><ArrowUpRight size={16} />
    </a>
  </section>;
}

function RecentLearning() {
  const recent = usePlaybook((s) => s.recent);
  const last = usePlaybook((s) => s.last);
  const entries = Object.entries(recent).reverse().flatMap(([cid, place]) => {
    const hit = findModule(cid, place.mid);
    return hit && !hit.module.archive ? [{ ...hit, place }] : [];
  }).sort((a, b) => Number(b.curriculum.id === last?.cid) - Number(a.curriculum.id === last?.cid)).slice(0, 3);
  if (!entries.length) return null;
  return <section className="recent-learning" aria-label="Materi yang terakhir dibuka">
    <div className="section-title"><h2>Terakhir dipelajari</h2><Clock3 size={19} /></div>
    <div className="recent-grid">{entries.map(({ curriculum: c, module: m, place }) => <a key={c.id} href={place.section ? href.section(c.id, m.id, place.section) : href.module(c.id, m.id)}>
      <CourseIcon course={c} /><span><small>{c.short}</small><strong>{m.title}</strong></span><ArrowUpRight size={17} />
    </a>)}</div>
  </section>;
}

function Overview() {
  const [today] = useState(() => new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar',
  }));
  return (
    <>
      <header className="greeting">
        <div className="greeting-copy"><h1>Halo, Daniel!</h1></div>
        <div className="dashboard-date"><CalendarDays size={16} />{today}</div>
      </header>
      <div className="dashboard-welcome"><FeaturedLesson /><LearningSummary /></div>
      <div className="catalog-totals">
        {stats.map(({ icon: Icon, label, value }) => (
          <span key={label}><Icon size={15} aria-hidden="true" /> <strong>{value.toLocaleString('id-ID')}</strong> {label.toLowerCase()}</span>
        ))}
      </div>
      <RecentLearning />
    </>
  );
}

function CourseCard({ entry, practice }: { entry: typeof catalog[number]; practice: boolean }) {
  const { course: c, modules, tracks, questions, words } = entry;
  const done = usePlaybook((s) => s.done);
  const qa = usePlaybook((s) => s.qa);
  const target = useStudyTarget(c);
  const total = practice ? questions.length : modules.length;
  const count = practice ? questions.filter((q) => qa[`${c.id}.${q.id}`]).length : curriculumDone(c, done);
  const link = practice ? href.practice(c.id) : href.curriculum(c.id);
  const caption = practice ? 'Latihan' : target.complete ? 'Ulas lagi' : count || target.started ? 'Lanjut' : 'Mulai';
  const review = practice ? questions.filter((q) => qa[`${c.id}.${q.id}`] === 'review').length : 0;
  return (
    <article className={`c-card hue-${c.hue}`}>
      <div className="c-card-top">
        <CourseIcon course={c} />
        <BookmarkButton course={c} />
      </div>
      <div className="c-card-body">
        <h3><a href={link} title={c.title}>{c.short}</a></h3>
        <div className="course-meta">
          {practice ? <>
            <span><ClipboardList size={14} />{total} soal</span>
            {review > 0 && <span className="needs-review"><RotateCcw size={14} />{review} perlu diulang</span>}
          </> : <>
            <span><BookOpen size={14} />{total} modul</span>
            <span><Layers size={14} />{tracks.length} track</span>
            {words > 0 && <span>{words.toLocaleString('id-ID')} kosakata</span>}
          </>}
        </div>
        <p>{descriptions[c.id] ?? c.description}</p>
      </div>
      <div className="c-card-footer">
        <div className="course-progress">
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-label={`Progres ${c.short}`}>
            <span style={{ width: `${100 * count / total}%` }} />
          </div>
          <span className="tnum">{count === total ? <Check size={16} aria-label="Selesai" /> : `${count}/${total}`}</span>
        </div>
        <a className="c-card-cta" href={practice ? link : target.link} title={practice ? c.short : target.lesson.title}>
          {caption} <ArrowRight size={15} />
        </a>
      </div>
    </article>
  );
}

function SavedModule({ course, lesson }: { course: Curriculum; lesson: Module }) {
  return (
    <div className="saved-module">
      <CourseIcon course={course} />
      <a href={href.module(course.id, lesson.id)}>
        <span>{course.short} · {lesson.archive ? 'Arsip' : 'Modul'} {lesson.code}</span>
        {lesson.title}
      </a>
      <BookmarkButton course={course} lesson={lesson} />
    </div>
  );
}

function LessonResults({ lessons }: { lessons: { course: Curriculum; lesson: Module }[] }) {
  const [limit, setLimit] = useState(4);
  const remaining = lessons.length - limit;
  return <section className="saved-modules catalog-matches" aria-label="Hasil pencarian modul">
    <h2 aria-live="polite">{lessons.length} modul ditemukan</h2>
    {lessons.slice(0, limit).map(({ course, lesson }) =>
      <SavedModule key={moduleKey(course.id, lesson.id)} course={course} lesson={lesson} />)}
    {remaining > 0 && <button type="button" className="btn-ghost" onClick={() => setLimit(limit + 10)}>
      Tampilkan {Math.min(10, remaining)} modul lagi
    </button>}
  </section>;
}

export function Library({ view }: { view: 'home' | LibraryView }) {
  const done = usePlaybook((s) => s.done);
  const recent = usePlaybook((s) => s.recent);
  const saved = usePlaybook((s) => s.bookmarks);
  const [filter, setFilter] = useState<typeof filters[number]['id']>('all');
  const [query, setQuery] = useState('');
  const [list, setList] = useState(false);
  const [category, setCategory] = useState('all');
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const term = query.trim().toLowerCase();
  const savedOnly = view === 'tersimpan';
  const practice = view === 'latihan';
  const subject = subjects.find((item) => item.id === category);
  const results = catalog.flatMap((entry) => {
    const { course, keywords, questions, modules } = entry;
    if ((savedOnly && !saved[course.id]) || (practice && !questions.length) || (subject && !subject.courses.includes(course))) return [];
    const matches = term && !practice && !savedOnly ? modules.filter((m) => m.title.toLowerCase().includes(term)) : [];
    return [{ ...entry, matches, courseMatch: keywords.includes(term) }];
  });
  const filtered = results.filter(({ course, modules }) => {
    if (filter === 'all') return true;
    const count = curriculumDone(course, done);
    const started = count > 0 || modules.some((m) => m.id === recent[course.id]?.mid);
    const status = count === modules.length ? 'done' : started ? 'started' : 'new';
    return status === filter;
  });
  const savedLessons = savedOnly ? Object.keys(saved).reverse().flatMap((key) => {
    const [cid, mid] = key.split('.');
    const hit = mid && findModule(cid, mid);
    return hit && `${hit.curriculum.short} ${hit.module.title}`.toLowerCase().includes(term) ? [hit] : [];
  }) : [];
  const Heading = view === 'home' ? 'h2' : 'h1';
  const visible = filtered.filter(({ courseMatch }) => courseMatch);
  const lessons = filtered.flatMap(({ course, matches }) => matches.map((lesson) => ({ course, lesson })));
  const placeholder = savedOnly ? 'Cari di tersimpan' : 'Cari kurikulum';
  const empty = savedOnly && !term;

  return (
    <div className="page page-home">
      {view === 'home' && <Overview />}
      <div className="library-toolbar">
        <div className="library-heading"><Heading>{titles[view]}</Heading></div>
        <label className="library-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label={placeholder} placeholder={savedOnly || practice ? placeholder : 'Cari kurikulum atau modul'} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="view-toggle" role="group" aria-label="Tampilan kurikulum">
          <button type="button" aria-label="Tampilan kartu" title="Tampilan kartu" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={17} /></button>
          <button type="button" aria-label="Tampilan daftar" title="Tampilan daftar" aria-pressed={list} onClick={() => setList(true)}><List size={19} /></button>
        </div>
      </div>
      {practice && <p className="library-intro">Pilih kurikulum untuk berlatih dengan kartu soal atau kuis pilihan ganda.</p>}
      {!savedOnly && <div className="category-filters" role="group" aria-label="Bidang kurikulum">
        {categories.map((item) => <button type="button" key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label}</button>)}
      </div>}
      {!savedOnly && !practice && (
        <div className="library-filters" role="group" aria-label="Filter kurikulum">
          {filters.map((f) => (
            <button type="button" key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}{f.id === 'all' && <span aria-hidden="true">{results.filter((r) => r.courseMatch).length}</span>}
            </button>
          ))}
        </div>
      )}
      {lessons.length > 0 && <LessonResults key={`${category}/${filter}/${term}`} lessons={lessons} />}
      {savedLessons.length > 0 && <section className="saved-modules">
        <h2>Modul tersimpan</h2>
        {savedLessons.map(({ curriculum, module }) => <SavedModule key={moduleKey(curriculum.id, module.id)} course={curriculum} lesson={module} />)}
      </section>}
      {visible.length === 0 && !lessons.length && !savedLessons.length && (
        <div className="library-empty">
          <h3>{empty ? 'Belum ada materi tersimpan' : term ? 'Tidak ada hasil yang cocok' : 'Belum ada kurikulum di sini'}</h3>
          <p>{empty ? 'Pilih ikon penanda di kurikulum atau modul untuk membacanya lagi di sini.' : term ? 'Coba kata kunci lain.' : 'Pilih filter lain untuk melihat materi yang tersedia.'}</p>
          {empty ? <a href={href.library('kurikulum')}>Jelajahi kurikulum</a>
            : <button type="button" className="btn-ghost" onClick={() => { setFilter('all'); setQuery(''); setCategory('all'); }}>Hapus filter</button>}
        </div>
      )}
      {visible.length > 0 && <>
        {savedOnly && <h2>Kurikulum tersimpan</h2>}
        <div className={`c-grid${list ? ' is-list' : ''}`}>
          {subjects.map(({ id, label, courses }) => {
            const entries = visible.filter(({ course }) => courses.includes(course));
            return entries.length > 0 && <section key={id} className="catalog-section" aria-label={label}>
              <div className="subject-heading"><h2>{label}</h2><span>{entries.length} kurikulum</span></div>
              {entries.map((entry) => <CourseCard key={entry.course.id} entry={entry} practice={practice} />)}
            </section>;
          })}
        </div>
      </>}
      <footer className="library-footer"><span>Backend Playbook</span><p>Tempat untuk belajar, berlatih, dan bertumbuh.</p><span>Progres tersimpan di perangkat ini</span></footer>
    </div>
  );
}
