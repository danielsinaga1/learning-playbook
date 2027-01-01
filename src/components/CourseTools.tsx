import {
  Landmark,
  Blocks, Bookmark, Bot, Boxes, Braces, Cloud, CodeXml, Coffee, Cog, Database,
  Feather, FileCode2, GitBranch, Globe, Languages, Layers, MessagesSquare, Network,
  Route, ShieldCheck, Smartphone, Terminal, Wind, type LucideIcon,
} from 'lucide-react';
import { moduleKey, toggleBookmark, usePlaybook } from '../lib/store';
import type { Curriculum, Module } from '../types';

const icons: Record<string, LucideIcon> = {
  finance: Landmark,
  jalur: Route, tools: GitBranch, web: ShieldCheck, java: Coffee, go: Wind,
  js: Braces, python: Terminal, rust: Cog, cpp: CodeXml, kotlin: Blocks,
  csharp: Boxes, php: FileCode2, flutter: Smartphone, swift: Feather,
  sql: Database, distributed: Network, lld: Layers, devops: Cloud, testing: ShieldCheck,
  llm: Bot, interview: MessagesSquare, english: Languages,
};

export function CourseIcon({ course }: { course: Curriculum }) {
  const Icon = icons[course.id] ?? Globe;
  return <span className={`course-icon hue-${course.hue} course-${course.id}`} aria-hidden="true"><Icon /></span>;
}

export function BookmarkButton({ course, lesson }: { course: Curriculum; lesson?: Module }) {
  const key = lesson ? moduleKey(course.id, lesson.id) : course.id;
  const saved = usePlaybook((s) => !!s.bookmarks[key]);
  const label = course.language === 'en'
    ? `${saved ? 'Remove bookmark for' : 'Bookmark'} ${lesson?.title ?? course.short}`
    : `${saved ? 'Hapus dari tersimpan' : 'Simpan'} ${lesson ? 'modul' : 'kurikulum'} ${lesson?.title ?? course.short}`;
  return (
    <button type="button" className="bookmark-btn" title={label} aria-label={label}
      aria-pressed={saved} onClick={() => toggleBookmark(key)}>
      <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}
