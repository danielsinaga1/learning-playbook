import { useContext, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Block, BadgeTone, Cell, CodeLang, QAItem, Tone, VocabItem } from '../types';
import { Inline } from '../lib/inline';
import { highlight } from '../lib/highlight';
import { toggleCheck, usePlaybook } from '../lib/store';
import { href } from '../lib/router';
import { CurriculumCtx, ModuleCtx } from './context';


export function Blocks({ blocks, anchorPrefix }: { blocks: Block[]; anchorPrefix?: string }) {
  return (
    <div className="blocks">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} anchorId={anchorPrefix && b.type === 'h' ? `${anchorPrefix}-${i}` : undefined} />
      ))}
    </div>
  );
}

function BlockView({ block: b, anchorId }: { block: Block; anchorId?: string }) {
  switch (b.type) {
    case 'h':
      return b.level === 4 ? <h4 id={anchorId} tabIndex={anchorId ? -1 : undefined} className="b-h4"><Inline text={b.text} /></h4> : <h3 id={anchorId} tabIndex={anchorId ? -1 : undefined} className="b-h"><Inline text={b.text} /></h3>;
    case 'p':
      return (
        <p className="b-p">
          <Inline text={b.text} />
        </p>
      );
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag className="b-list">
          {b.items.map((it, i) => (
            <li key={i}>
              <Inline text={it} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'callout':
      return <Callout tone={b.tone} title={b.title} text={b.text} />;
    case 'code':
      return <CodeBlock code={b.code} lang={b.lang} title={b.title} />;
    case 'skills':
      return (
        <dl className="b-skills">
          {b.items.map((s) => (
            <div key={s.name} className="skill">
              <dt>{s.name}</dt>
              <dd>
                <Inline text={s.desc} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case 'cards':
      return (
        <div className={`b-cards n${Math.min(b.items.length, 3)}`}>
          {b.items.map((c) => (
            <div key={c.title} className="cardcell">
              {c.label && <span className="eyebrow">{c.label}</span>}
              <strong>{c.title}</strong>
              <p>
                <Inline text={c.text} />
              </p>
            </div>
          ))}
        </div>
      );
    case 'table':
      return (
        <div className="b-table">
          <table>
            {b.head.length > 0 && (
              <thead>
                <tr>
                  {b.head.map((h, i) => (
                    <th key={i}>
                      <Inline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      <CellView cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'steps':
      return (
        <ol className="b-steps">
          {b.items.map((s, i) => (
            <li key={i} className="step">
              <span className="step-n" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step-body">
                <h4>{s.title}</h4>
                {s.text && (
                  <p>
                    <Inline text={s.text} />
                  </p>
                )}
                {s.blocks && <Blocks blocks={s.blocks} />}
              </div>
            </li>
          ))}
        </ol>
      );
    case 'tags':
      return (
        <div className="b-tags">
          {b.items.map((t) => (
            <Badge key={t.label} tone={t.tone ?? 'neutral'}>
              {t.label}
            </Badge>
          ))}
        </div>
      );
    case 'tabs':
      return <Tabs tabs={b.tabs} />;
    case 'qa':
      return <PracticeCard items={b.items} />;
    case 'vocab':
      return <Vocab items={b.items} />;
    case 'checklist':
      return <Checklist id={b.id} items={b.items} />;
    case 'details':
      return <Details summary={b.summary} blocks={b.blocks} />;
    case 'image':
      return <ImageBlock src={b.src} alt={b.alt} caption={b.caption} />;
  }
}

function ImageBlock({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const cid = useContext(CurriculumCtx);
  const en = usePlaybook((s) => cid === 'finance' && s.financeLanguage === 'en');
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  return <figure className="figure">
    <button type="button" className="figure-open" aria-label={en ? `Enlarge image · ${alt}` : `Perbesar gambar: ${alt}`} onClick={() => setOpen(true)}>
      <img src={src} alt={alt} loading="lazy" />
      <span className="figure-zoom" aria-hidden="true">⤢ {en ? 'Enlarge' : 'Perbesar'}</span>
    </button>
    {caption && <figcaption><Inline text={caption} /></figcaption>}
    <dialog ref={dialog} className="image-dialog" aria-label={alt} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      {open && <><div className="image-dialog-head"><span>{alt}</span><button type="button" className="icon-btn" aria-label={en ? 'Close image' : 'Tutup gambar'} onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button></div><div className="image-dialog-body"><img src={src} alt={alt} /></div><a className="image-download" href={src} download>{en ? 'Download image' : 'Unduh gambar'} ↓</a></>}
    </dialog>
  </figure>;
}

function Checklist({ id, items }: { id: string; items: string[] }) {
  const cid = useContext(CurriculumCtx);
  const checks = usePlaybook((s) => s.checks);
  const key = (i: number) => `${cid}.${id}.${i}`;
  const n = items.filter((_, i) => checks[key(i)]).length;
  return (
    <section className="checklist">
      <div className="checklist-head">
        <div className="bar" aria-hidden="true">
          <span style={{ width: `${(n / items.length) * 100}%` }} />
        </div>
        <span className="checklist-n tnum">
          {n}/{items.length} tercapai
        </span>
      </div>
      <ul>
        {items.map((it, i) => {
          const on = !!checks[key(i)];
          return (
            <li key={i} className={on ? 'is-on' : ''}>
              <label>
                <input type="checkbox" id={`chk-${id}-${i}`} checked={on} onChange={() => toggleCheck(key(i))} />
                <span className="box" aria-hidden="true" />
                <span className="txt">
                  <Inline text={it} />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CellView({ cell }: { cell: Cell }) {
  if (typeof cell === 'string') return <Inline text={cell} />;
  return <Badge tone={cell.badge}>{cell.text}</Badge>;
}

export function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

const TONE_LABEL: Record<Tone, string> = {
  info: 'Catatan',
  tip: 'Tips',
  warn: 'Perhatian',
  success: 'Bagus',
};

function Callout({ tone, title, text }: { tone: Tone; title?: string; text: string }) {
  // Baris berawalan "• " dikelompokkan menjadi daftar.
  const parts: (string | string[])[] = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('• ')) {
      const last = parts[parts.length - 1];
      if (Array.isArray(last)) last.push(line.slice(2));
      else parts.push([line.slice(2)]);
    } else if (line.trim()) {
      parts.push(line);
    }
  }
  return (
    <aside className={`callout callout-${tone}`}>
      <span className="callout-k">{title ?? TONE_LABEL[tone]}</span>
      {parts.map((p, i) =>
        Array.isArray(p) ? (
          <ul key={i}>
            {p.map((li, j) => (
              <li key={j}>
                <Inline text={li} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline text={p} />
          </p>
        ),
      )}
    </aside>
  );
}

const LANG_LABEL: Record<CodeLang, string> = {
  java: 'Java',
  go: 'Go',
  ts: 'TypeScript',
  js: 'JavaScript',
  python: 'Python',
  dart: 'Dart',
  bash: 'Shell',
  docker: 'Dockerfile',
  yaml: 'YAML',
  json: 'JSON',
  sql: 'SQL',
  graphql: 'GraphQL',
  proto: 'Protobuf',
  rust: 'Rust',
  hcl: 'Terraform',
  html: 'HTML',
  css: 'CSS',
  properties: 'Properties',
  xml: 'XML',
  cpp: 'C++',
  c: 'C',
  csharp: 'C#',
  php: 'PHP',
  kotlin: 'Kotlin',
  swift: 'Swift',
  text: 'Teks',
};

export function CodeBlock({ code, lang, title }: { code: string; lang: CodeLang; title?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <figure className="code">
      <figcaption>
        <span className="code-title">{title ?? LANG_LABEL[lang]}</span>
        <span className="code-meta">
          {title && <span className="code-lang">{LANG_LABEL[lang]}</span>}
          <button type="button" className="code-copy" onClick={copy} aria-live="polite">
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </span>
      </figcaption>
      <pre>
        <code>{highlight(code, lang)}</code>
      </pre>
    </figure>
  );
}

/** Bagian lipat: isinya baru dirender (dan gambarnya dimuat) saat dibuka. */
function Details({ summary, blocks }: { summary: string; blocks: Block[] }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="b-details" onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>
        <Inline text={summary} />
      </summary>
      {open && (
        <div className="b-details-body">
          <Blocks blocks={blocks} />
        </div>
      )}
    </details>
  );
}

function Tabs({ tabs }: { tabs: { label: string; blocks: Block[] }[] }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  return (
    <div className="b-tabs">
      <div className="tablist" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            id={`${uid}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${uid}-p${i}`}
            className="tab"
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} role="tabpanel" id={`${uid}-p${i}`} aria-labelledby={`${uid}-t${i}`} hidden={i !== active}>
          {i === active && <Blocks blocks={t.blocks} />}
        </div>
      ))}
    </div>
  );
}

/* ───────────── Soal → halaman latihan ───────────── */

/**
 * Soal tidak lagi ditampilkan di halaman materi. Setiap blok Q&A diganti kartu ringkas
 * yang membuka halaman latihan (flashcard, dan kuis berskor bila soalnya pilihan ganda).
 */
function PracticeCard({ items }: { items: QAItem[] }) {
  const cid = useContext(CurriculumCtx);
  const en = usePlaybook((s) => cid === 'finance' && s.financeLanguage === 'en');
  const mid = useContext(ModuleCtx);
  const qa = usePlaybook((s) => s.qa);
  const quiz = usePlaybook((s) => s.quiz);
  if (!items.length) return null;
  const key = (id: string) => `${cid}.${id}`;
  const known = items.filter((q) => qa[key(q.id)] === 'known').length;
  const review = items.filter((q) => qa[key(q.id)] === 'review').length;
  const mcq = items.filter((q) => q.mcq);
  const answered = mcq.filter((q) => quiz[key(q.id)]);
  const right = answered.filter((q) => quiz[key(q.id)]!.ok).length;
  const pct = (n: number) => `${(n / items.length) * 100}%`;
  return (
    <section className="practice-card" aria-label={en ? `${items.length} practice questions` : `Latihan ${items.length} soal`}>
      <div className="pc-top">
        <span className="pc-icon" aria-hidden="true">?</span>
        <div className="pc-text">
          <strong>{en ? `${items.length} practice questions · ${mcq.length} multiple choice` : <>{items.length} soal latihan{mcq.length ? ` · ${mcq.length} pilihan ganda` : ''}</>}</strong>
          {en ? <span>
            {known} known · {review} to review · {items.length - known - review} unrated · {answered.length ? `${right}/${answered.length} correct` : 'quiz not started'}
          </span> : <span>
            {known} paham · {review} ulangi · {items.length - known - review} belum dinilai
            {mcq.length ? ` · kuis: ${answered.length ? `${right}/${answered.length} benar` : 'belum dikerjakan'}` : ''}
          </span>}
        </div>
      </div>
      <div className="qa-meter" aria-hidden="true">
        <span className="seg seg-known" style={{ width: pct(known) }} />
        <span className="seg seg-review" style={{ width: pct(review) }} />
      </div>
      <div className="pc-actions">
        {mcq.length > 0 && <a className="btn-primary" href={href.practice(cid, mid, 'kuis')}>{en ? 'Take quiz' : 'Kerjakan kuis'}</a>}
        <a className={mcq.length ? 'btn-ghost' : 'btn-primary'} href={href.practice(cid, mid, `q-${items[0].id}`)}>{en ? 'Open flashcards' : 'Buka flashcard'}</a>
      </div>
    </section>
  );
}

/* ───────────── Kosakata / mode hafalan ───────────── */

function Vocab({ items }: { items: VocabItem[] }) {
  const [quiz, setQuiz] = useState(false);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const uid = useId();

  const toggleQuiz = () => {
    setQuiz((q) => !q);
    setShown({});
  };

  return (
    <section className={`vocab ${quiz ? 'is-quiz' : ''}`}>
      <div className="vocab-bar">
        <span className="vocab-n">{items.length} kata &amp; frasa</span>
        <label className="switch" htmlFor={`${uid}-quiz`}>
          <input id={`${uid}-quiz`} type="checkbox" checked={quiz} onChange={toggleQuiz} />
          <span className="switch-track" aria-hidden="true" />
          Mode hafalan
        </label>
      </div>
      <ul className="vocab-list">
        {items.map((v, i) => {
          const open = !quiz || shown[i];
          return (
            <li key={i} className={open ? 'is-shown' : ''}>
              <button
                type="button"
                className="vocab-row"
                onClick={() => quiz && setShown((s) => ({ ...s, [i]: !s[i] }))}
                aria-expanded={quiz ? !!shown[i] : undefined}
                tabIndex={quiz ? 0 : -1}
              >
                <span className="vocab-term">{v.term}</span>
                <span className="vocab-meaning">
                  {open ? v.meaning : 'Ketuk untuk melihat arti'}
                  {open && v.synonyms && <span className="vocab-syn">≈ {v.synonyms}</span>}
                </span>
                {v.example && <span className="vocab-ex">{open ? v.example : ''}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
