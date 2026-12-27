import { learning } from '../data';
import type { Curriculum } from '../types';
import { href } from './router';
import { moduleKey, usePlaybook } from './store';

/** Satu tujuan yang sama untuk tombol di beranda, katalog, dan ringkasan kurikulum. */
export function useStudyTarget(course: Curriculum) {
  const done = usePlaybook((s) => s.done);
  const place = usePlaybook((s) => s.recent[course.id]);
  const lessons = learning(course);
  const index = lessons.findIndex((m) => m.id === place?.mid);
  const previous = lessons[index];
  const pending = (m: typeof lessons[number]) => !done[moduleKey(course.id, m.id)];
  const next = previous && pending(previous) ? previous
    : lessons.slice(index + 1).find(pending) ?? lessons.find(pending);
  const lesson = next ?? lessons[0];
  const link = place?.section && lesson === previous && pending(lesson)
    ? href.section(course.id, lesson.id, place.section)
    : href.module(course.id, lesson.id);
  return { lesson, link, started: !!previous, complete: !next };
}
