import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpen, Bookmark, ClipboardList, LayoutGrid, Menu, Monitor, Moon, PanelLeft, Search, Sun } from 'lucide-react';
import { findCurriculum, findModule } from './data';
import { href, useRoute } from './lib/router';
import { setTheme, usePlaybook, type ThemePref } from './lib/store';
import { Rail } from './components/Rail';
import { SearchDialog } from './components/SearchDialog';
import { CurriculumView, ModuleView } from './components/Views';
import { Library } from './components/Library';
import { PracticeView } from './components/Practice';
import { practiceScope } from './lib/practice';

const THEME_NEXT: Record<ThemePref, ThemePref> = { system: 'light', light: 'dark', dark: 'system' };
const THEME_LABEL: Record<ThemePref, string> = { system: 'Tema: sistem', light: 'Tema: terang', dark: 'Tema: gelap' };
const LIBRARY_TITLE = { kurikulum: 'Kurikulum', latihan: 'Latihan soal', tersimpan: 'Tersimpan' };

export default function App() {
  const route = useRoute();
  const language = usePlaybook((s) => s.financeLanguage);
  const theme = usePlaybook((s) => s.theme);
  const focusMode = usePlaybook((s) => s.focusMode);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 960px)').matches);

  // Terapkan preferensi tema ke <html data-theme>. Mode "sistem" tidak menyentuh atribut
  // kecuali kita sendiri yang sebelumnya memasangnya (agar tidak menimpa tema host).
  const themeApplied = useRef(false);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme !== 'system') {
      root.setAttribute('data-theme', theme);
      themeApplied.current = true;
    } else if (themeApplied.current) {
      root.removeAttribute('data-theme');
      themeApplied.current = false;
    }
  }, [theme]);

  // Pintasan keyboard: Ctrl/⌘+K atau "/" untuk mencari.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setDrawer(false);
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Tombol Kembali mengganti halaman; laci dan dialog pencarian tidak boleh tertinggal menutupinya.
  useEffect(() => {
    const closeOverlays = () => { setDrawer(false); setSearchOpen(false); };
    window.addEventListener('hashchange', closeOverlays);
    return () => window.removeEventListener('hashchange', closeOverlays);
  }, []);

  // Link lama (#algo…, #aws…) diarahkan ke kurikulum gabungan yang baru.
  useEffect(() => {
    if (route.name === 'home' || route.name === 'library') return;
    // Soal sudah pindah ke halaman latihan: #kurikulum.modul/q-ID → #latihan.kurikulum.modul/q-ID.
    if (route.name === 'module' && route.focusId?.startsWith('q-')) {
      const hit = findModule(route.cid, route.mid);
      if (hit) {
        history.replaceState(null, '', href.practice(hit.curriculum.id, hit.module.id, route.focusId as `q-${string}`));
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        return;
      }
    }
    if (route.name === 'practice') {
      const c = findCurriculum(route.cid);
      if (c && c.id !== route.cid) {
        history.replaceState(null, '', href.practice(c.id, route.scope, route.focusId ? `q-${route.focusId}` : route.mode));
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
      return;
    }
    const c = findCurriculum(route.cid);
    const hit = route.name === 'module' ? findModule(route.cid, route.mid) : undefined;
    if (c && (c.id !== route.cid || (route.name === 'module' && hit && hit.module.id !== route.mid))) {
      const next = route.name === 'module' && hit
        ? `${href.module(c.id, hit.module.id)}${route.focusId ? `/${route.focusId}` : ''}`
        : route.name === 'module' ? href.module(c.id, route.mid) : href.curriculum(c.id);
      history.replaceState(null, '', next);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  }, [route]);

  useEffect(() => {
    if (!drawer && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [drawer, searchOpen]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 960px)');
    const update = () => { setMobile(media.matches); if (!media.matches) setDrawer(false); };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const nav = document.getElementById('playbook-navigation');
    nav?.querySelector<HTMLElement>('a, button')?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const controls = [...(nav?.querySelectorAll<HTMLElement>('a, button:not(:disabled)') ?? [])];
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', trapFocus);
    return () => { window.removeEventListener('keydown', trapFocus); previous?.focus({ preventScroll: true }); };
  }, [drawer]);

  // Judul tab browser mengikuti halaman aktif.
  useEffect(() => {
    let t = 'Backend Playbook';
    if (route.name === 'library') t = `${LIBRARY_TITLE[route.view]} · Backend Playbook`;
    if (route.name === 'curriculum') t = `${findCurriculum(route.cid, language)?.short ?? 'Kurikulum'} · Backend Playbook`;
    if (route.name === 'module') t = `${findModule(route.cid, route.mid, language)?.module.title ?? 'Modul'} · Backend Playbook`;
    if (route.name === 'practice') {
      const c = findCurriculum(route.cid, language);
      t = `${c?.language === 'en' ? 'Practice' : 'Latihan'} · ${(c && practiceScope(c, route.scope)?.label) ?? 'Soal'} · Backend Playbook`;
    }
    document.title = t;
  }, [route, language]);

  const crumbs = breadcrumbs(route, language);
  const ThemeIcon = { system: Monitor, light: Sun, dark: Moon }[theme] ?? Monitor;
  const sidebarHidden = !mobile && collapsed;

  return (
    <div className={`app ${drawer ? 'drawer-open' : ''} ${sidebarHidden ? 'is-collapsed' : ''} ${focusMode && route.name === 'module' ? 'is-focus' : ''}`}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Langsung ke materi</a>
      <Rail route={route} onNavigate={() => setDrawer(false)} inactive={searchOpen || (mobile && !drawer) || sidebarHidden || (focusMode && route.name === 'module')} />
      <div className="drawer-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />

      <div className="main" inert={drawer || searchOpen}>
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label={(mobile ? drawer : !collapsed) ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobile ? drawer : !collapsed} aria-controls="playbook-navigation"
            onClick={() => mobile ? setDrawer(!drawer) : setCollapsed(!collapsed)}>
            {mobile ? <Menu size={21} /> : <PanelLeft size={19} />}
          </button>
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) =>
              c.href && i < crumbs.length - 1 ? (
                <a key={i} href={c.href}>
                  {c.label}
                </a>
              ) : (
                <span key={i} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
                  {c.label}
                </span>
              ),
            )}
          </nav>
          <button type="button" className="search-btn" aria-label="Cari materi" onClick={() => setSearchOpen(true)}>
            <Search size={17} aria-hidden="true" />
            <span className="search-btn-label">Cari materi atau soal...</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            type="button"
            className="icon-btn theme-btn"
            onClick={() => setTheme(THEME_NEXT[theme])}
            aria-label={`${THEME_LABEL[theme]}. Klik untuk ganti.`}
            title={THEME_LABEL[theme]}
          >
            <ThemeIcon size={19} aria-hidden="true" />
          </button>
          <div className="profile"><span aria-hidden="true">D</span><div>Daniel<small>Personal workspace</small></div></div>
        </header>

        <main className="content" id="main" tabIndex={-1}>
          {route.name === 'home' && <Library key="home" view="home" />}
          {route.name === 'library' && <Library key={route.view} view={route.view} />}
          {route.name === 'curriculum' && <CurriculumView key={route.cid} cid={route.cid} />}
          {route.name === 'module' && <ModuleView key={`${route.cid}.${route.mid}`} cid={route.cid} mid={route.mid} focusId={route.focusId} />}
          {route.name === 'practice' && <PracticeView key={`${route.cid}:${route.scope}:${route.mode ?? ''}`} cid={route.cid} scope={route.scope} mode={route.mode} focusId={route.focusId} />}
        </main>
        <nav className="mobile-tabs" aria-label="Navigasi cepat">
          {[
            { id: 'home', label: 'Beranda', icon: LayoutGrid, link: href.home() },
            { id: 'kurikulum', label: 'Kurikulum', icon: BookOpen, link: href.library('kurikulum') },
            { id: 'latihan', label: 'Latihan', icon: ClipboardList, link: href.library('latihan') },
            { id: 'tersimpan', label: 'Tersimpan', icon: Bookmark, link: href.library('tersimpan') },
          ].map(({ id, label, icon: Icon, link }) => {
            const active = route.name === 'home' ? 'home' : route.name === 'library' ? route.view : route.name === 'practice' ? 'latihan' : 'kurikulum';
            return <a key={id} href={link} aria-current={active === id ? 'page' : undefined}><Icon size={20} aria-hidden="true" /><span>{label}</span></a>;
          })}
        </nav>
      </div>

      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </div>
  );
}

function breadcrumbs(route: ReturnType<typeof useRoute>, language: 'id' | 'en') {
  const out: { label: string; href?: string }[] = [{ label: 'Beranda', href: href.home() }];
  if (route.name === 'home') return out;
  if (route.name === 'library') return [...out, { label: LIBRARY_TITLE[route.view] }];
  const c = findCurriculum(route.cid, language);
  if (c) out.push({ label: c.short, href: href.curriculum(c.id) });
  if (route.name === 'module') {
    const m = findModule(route.cid, route.mid, language);
    if (m) out.push({ label: `${m.module.code} · ${m.module.title}` });
  }
  if (route.name === 'practice' && c) {
    const scope = practiceScope(c, route.scope);
    out.push({ label: c.language === 'en' ? 'Practice' : 'Latihan soal', href: href.practice(c.id) });
    if (scope && scope.kind !== 'all') out.push({ label: scope.label });
  }
  return out;
}
