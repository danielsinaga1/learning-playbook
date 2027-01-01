import { curricula, groupByTrack } from '../data';
import type { Curriculum } from '../types';

// Urutan bidang dipakai bersama oleh katalog, latihan, dan navigasi.
const fields = [
  { id: 'foundation', label: 'Fondasi', ids: ['jalur', 'tools', 'web'] },
  { id: 'language', label: 'Bahasa & backend', ids: ['java', 'go', 'python', 'rust', 'cpp', 'csharp', 'php'] },
  { id: 'apps', label: 'Web & mobile', ids: ['js', 'kotlin', 'flutter', 'swift'] },
  { id: 'systems', label: 'Sistem & infrastruktur', ids: ['sql', 'distributed', 'lld', 'devops', 'testing', 'llm'] },
  { id: 'career', label: 'Karier & komunikasi', ids: ['interview', 'english'] },
  { id: 'finance', label: 'Ekonomi & keuangan', ids: ['finance'] },
];

// Kurikulum baru tetap bisa ditemukan sebelum bidangnya ditentukan.
const unassigned = curricula.filter((c) => !fields.some((field) => field.ids.includes(c.id)));
export const subjects = fields.map(({ id, label, ids }) => ({
  id, label, courses: curricula.filter((c) => ids.includes(c.id)),
}));
if (unassigned.length) subjects.push({ id: 'other', label: 'Lainnya', courses: unassigned });

// Nama track pembuka tiap tahap. Sisipan modul tidak mengubah batas atau nomor track.
const starts: Record<string, Record<string, string>> = {
  english: {
    'Mulai di Sini': 'Orientasi & kosakata',
    'Grammar Dasar': 'Dasar tata bahasa',
    'Pengucapan & Listening': 'Pelafalan & pemahaman lisan',
    '16 Tenses': 'Tata bahasa lanjutan',
    'English Profesional': 'Komunikasi profesional',
    'Grammar TOEFL': 'Persiapan TOEFL',
    'IELTS: Kenali Ujian': 'Persiapan IELTS',
  },
  java: {
    'Java Fundamentals': 'Dasar bahasa Java',
    'Struktur Data': 'Struktur data & algoritma',
    'Greedy: Konsep, Graf & MST': 'Latihan algoritma greedy',
    'Design Patterns': 'Desain aplikasi & Spring',
    'Proyek & Studi Kasus': 'Proyek & karier',
  },
  go: {
    'Dasar Bahasa Go': 'Dasar bahasa & arsitektur',
    'Web API & Database': 'Layanan backend',
    'Proyek: API Pencatat Keuangan': 'Proyek & karier',
  },
  python: {
    'Python Dasar': 'Bahasa & pengolahan data',
    'Kontrak API': 'Pengembangan API',
  },
  js: {
    'HTML & CSS Dasar': 'Dasar pengembangan web',
    'React: Fondasi': 'React & React Native',
    'TypeScript Lanjutan': 'TypeScript lanjutan',
    'Next.js: Fondasi': 'Framework web',
    'Node.js: Inti Runtime': 'Backend & karier',
  },
  llm: {
    'Peta Belajar': 'Orientasi & fondasi',
    'Fase 1 · LLM Engineering': 'LLM & pencarian dokumen',
    'AI Engineer: Fondasi': 'Agen AI & produksi',
    'Fase 2 · Fine-tuning & Evaluasi': 'Evaluasi, operasi & data',
    'Proyek Akhir Terpadu': 'Proyek & referensi',
  },
  interview: {
    'Cara Menjawab': 'Strategi & simulasi tes',
    'Java, Spring Boot & AWS': 'Bahasa & framework',
    'Apache Kafka (Java)': 'Messaging & desain sistem',
  },
};

export function studyTracks(course: Curriculum) {
  let phase = '';
  return groupByTrack(course).map((group, position) => {
    const archive = group.modules.every(({ module }) => module.archive);
    phase = archive ? 'Dokumen sumber' : starts[course.id]?.[group.title] ?? phase;
    return { ...group, position, phase, archive };
  });
}

// Ringkasan singkat khusus katalog. Uraian lengkap tersedia di halaman kurikulum.
export const descriptions: Record<string, string> = {
  jalur: 'Pilih bahasa utama dan susun rencana belajar sesuai tujuan kariermu.',
  tools: 'Kuasai Git, kolaborasi tim, dan perintah terminal untuk pekerjaan sehari-hari.',
  web: 'Pelajari cara kerja internet, HTTP, dan cara mengamankan aplikasi web.',
  java: 'Dari dasar Java dan algoritma hingga membangun API dengan Spring Boot.',
  go: 'Bangun layanan dengan Go, dari goroutine dan REST API hingga gRPC.',
  js: 'Pelajari JavaScript dan TypeScript untuk React, Next.js, dan Node.js.',
  python: 'Mulai dari sintaks Python, lalu buat dan uji API dengan FastAPI dan Django.',
  rust: 'Pahami ownership, lifetime, dan cara membuat layanan asinkron dengan Rust.',
  cpp: 'Kenali pointer, alokasi memori, dan struktur data dalam C dan C++ modern.',
  kotlin: 'Pelajari null safety, coroutines, dan pengembangan backend serta Android.',
  csharp: 'Gunakan C#, LINQ, ASP.NET Core, dan EF Core untuk membangun aplikasi.',
  php: 'Kuasai dasar PHP modern dan buat aplikasi lengkap dengan Laravel.',
  flutter: 'Bangun aplikasi lintas platform dengan Dart dan Flutter hingga siap rilis.',
  swift: 'Pelajari Swift, concurrency, dan pembuatan aplikasi iOS dengan SwiftUI.',
  sql: 'Latih kueri SQL, perancangan skema, transaksi, dan optimasi database.',
  distributed: 'Rancang sistem terdistribusi dan pelajari cara menjaga keandalannya.',
  lld: 'Dalami sistem operasi, memori, konkurensi, dan cara kerja database.',
  devops: 'Pelajari AWS, Docker, Kubernetes, dan cara mengelola layanan di produksi.',
  testing: 'Buat skenario pengujian, uji API, dan otomatiskan pengujian di CI/CD.',
  llm: 'Bangun aplikasi AI dengan LLM, pencarian dokumen, dan agen.',
  interview: 'Latih cara menjawab pertanyaan teknis, pemrograman, dan desain sistem.',
  english: 'Perkaya kosakata, pahami tata bahasa, dan siapkan diri untuk TOEFL dan IELTS.',
};
