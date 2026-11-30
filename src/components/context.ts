import { createContext } from 'react';

/** Kurikulum aktif, dipakai komponen latihan dan checklist untuk menyimpan status. */
export const CurriculumCtx = createContext<string>('');
/** Modul aktif (kosong di luar halaman modul), dipakai kartu latihan untuk menautkan cakupan yang tepat. */
export const ModuleCtx = createContext<string>('');
