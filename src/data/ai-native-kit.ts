import type { Block, Module, QAItem, Track } from '../types';
import { heading, paragraph } from './lesson-kit';

/** Track persiapan interview "Senior AI Native Software Engineer" di kurikulum Interview (kode AN1 … AN8). */
export const TRACK_AIN = 'Senior AI Native Software Engineer';
export const aiNativeSource = 'Persiapan interview Senior AI Native Software Engineer: labs/ai-native (Node.js 25.9.0, PGlite 0.6.1 = PostgreSQL 19.0, Python 3.12, LangChain 1.5.2, LangGraph 1.2.24, Claude Code 2.1.316), diuji 1 Desember 2026';

export const aiNativeTracks: Track[] = [
  {
    title: TRACK_AIN,
    summary: 'Untuk JD senior engineer yang mengirim software produksi dengan AI coding agent: alur kerja Claude Code dengan guardrail teruji, sikap skeptis terhadap output agent (review PR agent, mutation testing), SaaS multi-tenant dengan RLS PostgreSQL, SPA + API di cloud (Vue, .NET, AWS), domain risk & HSE, solutioning, dan simulasi interview berbahasa Inggris.',
  },
];

export type ModulAin = Omit<Module, 'code'>;

export const list = (items: string[], ordered = false): Block => (ordered ? { type: 'list', items, ordered: true } : { type: 'list', items });
export const steps = (items: { title: string; text?: string; blocks?: Block[] }[]): Block => ({ type: 'steps', items });
export const details = (summary: string, blocks: Block[]): Block => ({ type: 'details', summary, blocks });

/** Soal dengan jawaban satu atau beberapa blok (string = paragraf). */
export const soal = (id: string, q: string, ...a: (string | Block)[]): QAItem => ({ id, q, a: a.map((x) => (typeof x === 'string' ? paragraph(x) : x)) });
export const cekPemahaman = (...items: QAItem[]): Block[] => [heading('Cek pemahaman — jawab sebelum membuka solusi'), { type: 'qa', items }];
