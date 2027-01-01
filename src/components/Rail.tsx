import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bookmark, ChartNoAxesColumn, ClipboardList, GraduationCap, LayoutGrid, X } from 'lucide-react';
import { CourseIcon } from './CourseTools';
import { curricula, findCurriculum, findModule, groupByTrack, learning, resolveCid } from '../data';
import { href, type Route } from '../lib/router';
import { exportProgress, importProgress, resetProgress, usePlaybook } from '../lib/store';
import { curriculumDone } from '../lib/stats';
import { subjects } from '../lib/learning-map';

const TOTAL = curricula.reduce((n, c) => n + learning(c).length, 0);
const GROUPS = Object.fromEntries(curricula.map((c) => [c.id, groupByTrack(c)]));
const menu = [
  { id: 'home', label: 'Beranda', icon: LayoutGrid },
  { id: 'kurikulum', label: 'Kurikulum', icon: BookOpen },
  { id: 'latihan', label: 'Latihan soal', icon: ClipboardList },
  { id: 'tersimpan', label: 'Tersimpan', icon: Bookmark },
] as const;

export function Rail({ route, onNavigate, inactive }: { route: Route; onNavigate: () => void; inactive?: boolean }) {
  const done = usePlaybook((s) => s.done);
  const language = usePlaybook((s) => s.financeLanguage);
  const saved = usePlaybook((s) => Object.keys(s.bookmarks).length);
  const hasProgress = usePlaybook((s) => !!s.last || !!Object.keys(s.qa).length || !!Object.keys(s.checks).length || !!Object.keys(s.quizRuns).length);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const [openC, setOpenC] = useState<Record<string, boolean>>({});
  const [openT, setOpenT] = useState<Record<string, boolean>>({});
  const scroller = useRef<HTMLDivElement>(null);
  const doneTotal = curricula.reduce((n, c) => n + curriculumDone(c, done), 0);

  const activeC = 'cid' in route ? resolveCid(route.cid) ?? '' : '';
  const current = route.name === 'library' ? route.view : route.name === 'practice' ? 'latihan' : route.name;
  const activeM = route.name === 'module'
    ? (findModule(route.cid, route.mid)?.module.id ?? route.mid)
    : route.name === 'practice' && route.scope ? (findModule(route.cid, route.scope)?.module.id ?? '') : '';
  const activeTrack =
    activeM && findModule(activeC, activeM, language)?.module.track;

  // Saat pindah halaman, buka kurikulum/track aktif dan pastikan item aktif terlihat.
  // Pindah kurikulum: tutup yang lain (akordeon) supaya sidebar tetap ringkas.
  useEffect(() => {
    setOpenC(activeC ? { [activeC]: true } : {});
    if (!activeC) scroller.current?.scrollTo(0, 0);
  }, [activeC]);

  useEffect(() => {
    if (activeC && activeTrack) setOpenT((o) => ({ ...o, [`${activeC}/${activeTrack}`]: true }));
    const t = window.setTimeout(() => {
      scroller.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [activeC, activeM, activeTrack]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `playbook-progres-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Cadangan progres diunduh.');
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    try {
      const n = importProgress(await file.text());
      setNotice(`Dipulihkan: ${n.done} modul, ${n.qa} soal, ${n.checks} checklist.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Gagal membaca file.');
    }
  };

  return (
    <nav className="rail" id="playbook-navigation" aria-label="Navigasi playbook" inert={inactive}>
      <button type="button" className="rail-close icon-btn" aria-label="Tutup menu navigasi" onClick={onNavigate}><X size={18} /></button>
      <a className="brand" href={href.home()} onClick={onNavigate}>
        <span className="brand-symbol"><GraduationCap size={23} aria-hidden="true" /></span>
        <span className="brand-name">Playbook<span>LEARNING WORKSPACE</span></span>
      </a>

      <div className="rail-workspace-label">WORKSPACE</div>
      <div className="rail-menu">
        {menu.map(({ id, label, icon: Icon }) => (
          <a key={id} href={id === 'home' ? href.home() : href.library(id)} onClick={onNavigate}
            aria-current={current === id ? 'page' : undefined}>
            <Icon size={19} aria-hidden="true" /> {label}
            {id === 'tersimpan' && saved > 0 && <span>{saved}</span>}
          </a>
        ))}
      </div>
      <div className="rail-label">Daftar kurikulum</div>
      <div className="rail-scroll" ref={scroller}>
        {subjects.map((subject) => <div className="rail-subject" key={subject.id}>
          <div className="rail-subject-title">{subject.label}</div>
          {subject.courses.map((course) => {
          const c = course.id === 'finance' ? findCurriculum(course.id, language)! : course;
          const expanded = openC[c.id] ?? false;
          const groups = c === course ? GROUPS[c.id] : groupByTrack(c);
          const multi = groups.length > 1;
          const isHere = activeC === c.id && !activeM;
          return (
            <section key={c.id} className={`rail-c hue-${c.hue} ${expanded ? 'is-open' : ''}`}>
              <div className={`rail-c-head ${isHere ? 'is-active' : ''}`}>
                <a
                  href={href.curriculum(c.id)}
                  onClick={() => {
                    setOpenC((o) => ({ ...o, [c.id]: true }));
                    onNavigate();
                  }}
                  aria-current={isHere ? 'page' : undefined}
                >
                  <CourseIcon course={c} />
                  <span className="rail-c-title">{c.short}</span>
                </a>
                <button
                  type="button"
                  className="disclose"
                  aria-expanded={expanded}
                  aria-label={`${expanded ? 'Tutup' : 'Buka'} daftar modul ${c.short}`}
                  onClick={() => setOpenC((o) => ({ ...o, [c.id]: !expanded }))}
                >
                  <span className="chev" aria-hidden="true" />
                </button>
              </div>

              {expanded &&
                groups.map((g) => {
                  const key = `${c.id}/${g.title}`;
                  const tOpen = !multi || (openT[key] ?? false);
                  const tDone = g.modules.filter(({ module: m }) => done[`${c.id}.${m.id}`]).length;
                  const isArch = g.modules.every(({ module: m }) => m.archive);
                  return (
                    <div key={key} className="rail-t">
                      {multi && (
                        <button
                          type="button"
                          className="rail-t-head"
                          aria-expanded={tOpen}
                          onClick={() => setOpenT((o) => ({ ...o, [key]: !tOpen }))}
                        >
                          <span className="chev" aria-hidden="true" />
                          <span className="rail-t-title">{g.title}</span>
                          <span className="rail-t-count tnum">
                            {isArch ? g.modules.length : `${tDone}/${g.modules.length}`}
                          </span>
                        </button>
                      )}
                      {tOpen && (
                        <ol className="rail-m">
                          {g.modules.map(({ module: m }) => {
                            const isActive = activeC === c.id && activeM === m.id;
                            const isDone = !!done[`${c.id}.${m.id}`];
                            return (
                              <li key={m.id}>
                                <a
                                  href={href.module(c.id, m.id)}
                                  className={`${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                                  aria-current={isActive ? 'page' : undefined}
                                  onClick={onNavigate}
                                >
                                  <span className="rail-m-code tnum">{m.code}</span>
                                  <span className="rail-m-title">{m.title}</span>
                                  {!m.archive && <span className="tick" aria-label={isDone ? 'selesai' : undefined} />}
                                </a>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </div>
                  );
                })}
            </section>
          );
          })}
        </div>)}
      </div>

      <div className="rail-foot">
        <div className="rail-progress-row">
          <ChartNoAxesColumn size={18} aria-hidden="true" />
          Progres belajar
          <strong>{(100 * doneTotal / TOTAL).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</strong>
        </div>
        <div className="bar" role="progressbar" aria-label="Progres seluruh materi" aria-valuenow={doneTotal} aria-valuemin={0} aria-valuemax={TOTAL}>
          <span style={{ width: `${(doneTotal / TOTAL) * 100}%` }} />
        </div>
        <p className="rail-foot-note">{doneTotal} dari {TOTAL.toLocaleString('id-ID')} modul selesai</p>
        {confirming ? (
          <div className="confirm">
            <span>Hapus semua progres?</span>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                resetProgress();
                setConfirming(false);
              }}
            >
              Ya, reset
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
              Batal
            </button>
          </div>
        ) : (
          <div className="rail-foot-actions">
            <button type="button" className="btn-link" onClick={download}>
              Ekspor
            </button>
            <button type="button" className="btn-link" onClick={() => fileInput.current?.click()}>
              Impor
            </button>
            <button type="button" className="btn-link" onClick={() => setConfirming(true)} disabled={!doneTotal && !hasProgress}>
              Reset progres
            </button>
          </div>
        )}
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Pilih file cadangan progres"
          onChange={(e) => {
            void restore(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <p className="rail-foot-notice" role="status">{notice}</p>
      </div>
    </nav>
  );
}
