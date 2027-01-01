import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Search } from 'lucide-react';
import pdf from '../../Basic_of_finance.pdf?url';
import { financeChapterAt, financeChapters, financePageCount } from '../data/finance';
import { book, pageNumbers, searchBook, type BookLanguage } from '../data/finance/book';
import { focusContent, goTo, href } from '../lib/router';
import { setState, usePlaybook } from '../lib/store';
import { Blocks } from './Blocks';
import './FinanceReader.css';

const figures = import.meta.glob<string>('../assets/finance/*.webp', { eager: true, query: '?url', import: 'default' });
const pageLink = (page: number) => href.section('finance', financeChapterAt(page).id, 'page-' + page);
const setLanguage = (language: BookLanguage) => setState((s) => ({ ...s, financeLanguage: language }));

function useReadingPage(mid: string, focusId?: string) {
  const saved = usePlaybook((s) => s.financePages?.[mid]);
  const requested = Number(focusId?.match(/^page-(\d+)$/)?.[1]);
  const valid = (n?: number): n is number => !!n && Number.isInteger(n) && n > 0 && n <= financePageCount && financeChapterAt(n).id === mid;
  return valid(requested) ? requested : valid(saved) ? saved : financeChapters.find((ch) => ch.id === mid)?.start ?? 1;
}

export function FinanceLanguage() {
  const language = usePlaybook((s) => s.financeLanguage);
  return <div className="finance-language" role="group" aria-label="Bahasa materi / Reading language">
    <button type="button" lang="id" aria-pressed={language === 'id'} onClick={() => setLanguage('id')}>Bahasa Indonesia</button>
    <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
  </div>;
}

export function FinanceEntry({ mid }: { mid?: string }) {
  const en = usePlaybook((s) => s.financeLanguage === 'en');
  const page = useReadingPage(mid ?? '');
  const title = mid ? (en ? 'Read full chapter' : 'Baca bab lengkap') : (en ? 'Read from the cover' : 'Baca dari sampul');
  return <div className="finance-entry">
    <FinanceLanguage />
    <a href={pageLink(page)} onClick={() => { if (location.hash === pageLink(page)) focusContent('page-' + page); }}>
      <BookOpen size={16} aria-hidden="true" />{title} · {en ? 'p.' : 'hlm.'} {page}
    </a>
  </div>;
}

// Standalone builds need a blob URL. Reuse it across chapters until the document unloads.
let source = pdf;
function originalPdf() {
  if (source.startsWith('data:')) {
    const bytes = Uint8Array.from(atob(source.slice(source.indexOf(',') + 1)), (ch) => ch.charCodeAt(0));
    source = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  }
  return source;
}

function SourceLink({ page, en }: { page: number; en: boolean }) {
  const [url] = useState(originalPdf);
  return <a className="finance-source" target="_blank" rel="noopener noreferrer" href={url + '#page=' + page}>
    {en ? 'Original PDF' : 'PDF asli'} <ExternalLink size={14} aria-hidden="true" />
  </a>;
}

function BookSearch({ language }: { language: BookLanguage }) {
  const [query, setQuery] = useState('');
  const en = language === 'en';
  const results = searchBook(query, language);
  const label = en ? 'Search all 86 pages in both languages' : 'Cari di 86 halaman dalam kedua bahasa';
  return <div className="finance-search">
    <label><Search size={16} aria-hidden="true" /><input type="search" placeholder={en ? 'Search both languages' : 'Cari di kedua bahasa'} aria-label={label} value={query}
      onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }} /></label>
    {query.trim() && <div className="finance-results">
      <p role="status">{en ? `Matching pages · ${results.length}` : `Halaman yang cocok · ${results.length}`}</p>
      {results.map((r) => <a key={r.page} lang={r.language} href={pageLink(r.page)} onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (r.language !== language) setLanguage(r.language);
        setQuery('');
        if (location.hash === pageLink(r.page)) requestAnimationFrame(() => focusContent('page-' + r.page));
      }}>
        <strong>{r.language.toUpperCase()} · {r.page}</strong>
        <span>{r.before}<mark>{r.term}</mark>{r.after}</span>
      </a>)}
    </div>}
  </div>;
}

function BookPage({ page, language }: { page: number; language: BookLanguage }) {
  const lines = book[language][page].split('\n');
  let figure = 0;
  const content = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    if (line.startsWith('|')) {
      const head = line.slice(1).split('|');
      const rows = [];
      while (lines[i + 1]?.startsWith('|')) rows.push(lines[++i].slice(1).split('|'));
      content.push(<div key={i} className="b-table" tabIndex={0}>
        <table>
          <thead><tr>{head.map((cell, j) => <th scope="col" key={j}>{cell}</th>)}</tr></thead>
          <tbody>{rows.map((row, k) => <tr key={k}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>);
    } else if (/^#{1,2} /.test(line)) {
      const title = line.replace(/^#{1,2} /, '');
      const Heading = line.startsWith('# ') ? 'h4' : 'h5';
      const illustrated = page === 1 || /^## (?:FIGURE|Gambar) /.test(line);
      const suffix = (page === 59 || page === 81) && illustrated ? ['a', 'b'][figure++] : '';
      const src = illustrated && figures[`../assets/finance/${page}${suffix}.webp`];
      content.push(<Fragment key={i}>
        <Heading>{title}</Heading>
        {src && <Blocks blocks={[{ type: 'image', src, alt: title }]} />}
      </Fragment>);
    } else if (line.startsWith('! ')) {
      content.push(<aside key={i} className="finance-note">{line.slice(2)}</aside>);
    } else if (line.startsWith('= ')) {
      content.push(<p key={i} className="finance-formula">{line.slice(2)}</p>);
    } else if (page === 3 && / — \d+$/.test(line)) {
      const target = Number(line.split(' — ').at(-1));
      content.push(<a key={i} className="finance-toc-link" href={pageLink(target)}>{line}</a>);
    } else {
      content.push(<p key={i} className="b-p">{line}</p>);
    }
  }
  return <div className="finance-page" lang={language}>{content}</div>;
}

export function FinanceReader({ mid, focusId }: { mid: string; focusId?: string }) {
  const language = usePlaybook((s) => s.financeLanguage);
  const compare = usePlaybook((s) => !!s.financeCompare);
  const page = useReadingPage(mid, focusId);
  const en = language === 'en';
  const other = en ? 'id' : 'en';
  const title = en ? 'Page' : 'Halaman';
  const prev = en ? 'Previous page' : 'Halaman sebelumnya';
  const next = en ? 'Next page' : 'Halaman berikutnya';
  useEffect(() => {
    if (!focusId?.startsWith('page-')) return;
    setState((s) => s.financePages?.[mid] === page ? s : { ...s, financePages: { ...s.financePages, [mid]: page } });
  }, [focusId, mid, page]);

  return <section className="finance-reader" id={'page-' + page} tabIndex={-1} aria-label={`${title} ${page} / ${financePageCount}`}>
    <div className="finance-tools">
      <div className="finance-row">
        <FinanceLanguage />
        <label className="finance-compare"><input type="checkbox" checked={compare}
          onChange={() => setState((s) => ({ ...s, financeCompare: !s.financeCompare }))} />
          {en ? 'Show both languages' : 'Tampilkan dua bahasa'}
        </label>
      </div>
      <div className="finance-row">
        <div className="finance-nav">
          {page > 1 ? <a href={pageLink(page - 1)} aria-label={prev} title={prev}><ArrowLeft size={17} /></a> : <span />}
          <select aria-label={en ? 'Go to page' : 'Ke halaman'} value={page} onChange={(e) => goTo(pageLink(Number(e.target.value)))}>
            {pageNumbers.map((n) => <option key={n} value={n}>{title} {n} / {financePageCount}</option>)}
          </select>
          {page < financePageCount ? <a href={pageLink(page + 1)} aria-label={next} title={next}><ArrowRight size={17} /></a> : <span />}
        </div>
        <a className="finance-index" href={pageLink(3)} onClick={() => { if (location.hash === pageLink(3)) focusContent('page-3'); }}>
          {en ? 'Contents' : 'Daftar isi'}
        </a>
        <SourceLink page={page} en={en} />
      </div>
      <BookSearch key={page} language={language} />
    </div>
    <div className="finance-attribution">Basics of Finance · Corvinus University of Budapest · 2018</div>
    {compare && <h4 className="finance-version">{en ? 'English' : 'Bahasa Indonesia'} · {page}</h4>}
    <BookPage key={language + page} page={page} language={language} />
    {compare && <>
      <h4 className="finance-version" lang={other}>{en ? 'Bahasa Indonesia' : 'English'} · {page}</h4>
      <BookPage key={other + page} page={page} language={other} />
    </>}
    <nav className="finance-turn" aria-label={en ? 'Book navigation' : 'Navigasi buku'}>
      {page > 1 && <a href={pageLink(page - 1)} aria-label={prev}><ArrowLeft size={16} /> {title} {page - 1}</a>}
      {page < financePageCount && <a className="finance-next" href={pageLink(page + 1)} aria-label={next}>{title} {page + 1} <ArrowRight size={16} /></a>}
    </nav>
  </section>;
}
