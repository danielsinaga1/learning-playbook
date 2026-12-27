import { useSyncExternalStore } from 'react';

/**
 * Routing berbasis hash, hanya memakai karakter aman (huruf, angka, titik, minus)
 * sehingga link langsung tetap bekerja di file lokal maupun saat di-hosting.
 *   ""               → beranda
 *   "#kurikulum", "#latihan", "#tersimpan" → daftar kurikulum, pilihan latihan, dan materi tersimpan
 *   "#aws"           → ringkasan kurikulum
 *   "#aws.fondasi"   → modul
 *   "#latihan.java"                    → latihan semua soal kurikulum
 *   "#latihan.java.<modul>|track-<slug>" → latihan satu modul / satu track
 *   ".../kuis", ".../kartu", ".../q-<id>" → mode kuis, mode flashcard, atau flashcard di soal tertentu
 */
export type PracticeMode = 'kuis' | 'kartu';
export type LibraryView = 'kurikulum' | 'latihan' | 'tersimpan';

export type Route =
  | { name: 'home' }
  | { name: 'library'; view: LibraryView }
  | { name: 'curriculum'; cid: string }
  | { name: 'module'; cid: string; mid: string; focusId?: string }
  | { name: 'practice'; cid: string; scope: string; mode?: PracticeMode; focusId?: string };

const PRACTICE = 'latihan';

export function parseRoute(hash: string): Route {
  let h: string;
  try { h = decodeURIComponent(hash.replace(/^#/, '')); }
  catch { h = hash.replace(/^#/, ''); }
  if (!h) return { name: 'home' };
  const [target, focusId] = h.split('/');
  if (target === 'kurikulum' || target === 'latihan' || target === 'tersimpan') {
    return { name: 'library', view: target };
  }
  if (target.startsWith(`${PRACTICE}.`)) {
    const [, cid = '', ...rest] = target.split('.');
    const scope = rest.join('.');
    const mode = focusId === 'kuis' || focusId === 'kartu' ? focusId : undefined;
    const q = focusId?.startsWith('q-') ? focusId.slice(2) : undefined;
    return { name: 'practice', cid, scope, ...(mode ? { mode } : {}), ...(q ? { focusId: q, mode: 'kartu' as const } : {}) };
  }
  const dot = target.indexOf('.');
  const cid = dot < 0 ? target : target.slice(0, dot);
  const mid = dot < 0 ? '' : target.slice(dot + 1);
  if (mid) return { name: 'module', cid, mid, ...(focusId ? { focusId } : {}) };
  return { name: 'curriculum', cid };
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return parseRoute(hash);
}

export function navigate(target: string, focusId?: string) {
  const focus = focusId ? (focusId.startsWith('section-') || focusId.startsWith('q-') ? focusId : `q-${focusId}`) : undefined;
  const next = target ? `#${target}${focus ? `/${focus}` : ''}` : '';
  if (window.location.hash === next) {
    // Sudah di halaman yang sama: langsung minta fokus tanpa ganti route.
    if (focus) focusContent(focus);
    return;
  }
  window.location.hash = next;
}

/** Pindah ke hash lengkap (mis. hasil `href.practice`). */
export function goTo(target: string) {
  if (window.location.hash === target) return;
  window.location.hash = target;
}

export function focusContent(id: string) {
  if (id.startsWith('q-')) {
    window.dispatchEvent(new CustomEvent('playbook:focus', { detail: id.slice(2) }));
  } else {
    const element = document.getElementById(id);
    element?.scrollIntoView({ block: 'start' });
    element?.focus({ preventScroll: true });
  }
}

export const href = {
  home: () => '#',
  library: (view: LibraryView) => `#${view}`,
  curriculum: (cid: string) => `#${cid}`,
  module: (cid: string, mid: string) => `#${cid}.${mid}`,
  section: (cid: string, mid: string, id: string) => `#${cid}.${mid}/${id}`,
  practice: (cid: string, scope = '', extra?: PracticeMode | `q-${string}`) =>
    `#${PRACTICE}.${cid}${scope ? `.${scope}` : ''}${extra ? `/${extra}` : ''}`,
};
