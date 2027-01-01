# Backend Playbook

Aplikasi playbook belajar (React + TypeScript + Vite). Semua materi dikelompokkan **per bahasa/bidang**,
dan tiap dokumen sumber menjadi **track** (submodul) di dalam kurikulumnya.

| Kurikulum | Track | Sumber |
|---|---|---|
| **Dasar Keuangan** | 8 bab dan 16 soal dalam bahasa Indonesia dan Inggris. Buka `#finance` untuk membandingkan 86 halaman, mencari teks dalam kedua bahasa, atau membuka halaman PDF asli. | [Basics of Finance](Basic_of_finance.pdf), Corvinus University of Budapest (2018) |
| **Jalur Belajar** | Mulai di Sini · Fondasi Pemrograman & Ilmu Komputer · Jalur Utama 12 Bulan · Jalur per Tujuan | Rekomendasi tulisan tangan yang menautkan modul di semua kurikulum |
| **Git & Shell** | Git · Shell & Terminal | Pro Git, dokumentasi git-scm.com, GNU Bash Manual, GitHub Docs |
| **Web & Keamanan** | Internet & HTTP · Keamanan Aplikasi | MDN, OWASP Top 10:2025 & Cheat Sheet Series, RFC HTTP, web.dev |
| **Java & Spring Boot** | Java Fundamentals · Java Inti: Bahasa & Platform · Java Functional & Lambda · Java Modern (17–25) · Struktur Data (+ Big-O, Heap, Trie, Union-Find) · Strategi Algoritma (+ graf, binary search, bit manipulation) · Soal Struktur Data · Soal Algoritma · Coding Interview (Program Creek, 120 soal) · Greedy (6 track: Konsep & Graf, Penjadwalan, Koin/Knapsack/Huffman, Array & Angka, String, Sistem Operasi) · Design Patterns · Spring Boot: Inti · Data & Persistence (+ JPA mendalam, Elasticsearch) · Lanjutan & Produksi (+ Testcontainers, Resilience4j, cache, messaging, GraalVM) · Spring AI (5 modul) · Proyek & Studi Kasus · Karier & Sertifikasi | Java Algorithm Mastery (HTML), Materi-Java-SpringBoot, SpringBoot_Panduan_Lengkap, Struktur_Data_Java_Interview, Algoritma_Java, Design_Patterns_Java, Greedy_Algo.pdf (145 artikel), 100 Lambda Code Snippets.pdf, Java Functional Interfaces.pdf, Data Structure.pdf (tulisan tangan), Spring Dependency Injection.pdf, Coding Interview in Java.pdf, 60 days Java.pdf, Exploring the Java Ecosystem.pdf, Multithreading in Java.pdf (5 modul pelengkap), Elastic Search + Spring Boot.pdf (5 modul), Spring AI – Complete Study Notes.pdf (5 modul) |
| **Go** | Dasar (+ rune & time) · Concurrency (+ pola concurrency) · Idiom & Arsitektur (+ reflection, cobra) · Web API & DB (+ pgx, sqlc & goose, WebSocket/SSE) · Testing & Produksi (+ fuzzing, benchmark, govulncheck, GC tuning) · gRPC & GraphQL · Message Queue · Proyek Pencatat Keuangan · Proyek E-Commerce · Karier | Belajar_GoLang_Pemula_ke_Mahir, Golang_Masterclass_Lengkap, 05_GraphQL, Backend_Go_PencatatKeuangan_API |
| **JavaScript & TypeScript** | HTML & CSS Dasar · JavaScript Dasar · JavaScript Lanjutan · TypeScript Dasar · React: Fondasi · Hooks, State & Performa · Ekosistem & Produksi (+ TanStack Query, React Hook Form) · Proyek React · React: Notes for Professionals · React Native · TypeScript Lanjutan · TypeScript Tingkat Mahir · Next.js: Fondasi · Next.js: Data & Full Stack · Next.js: Produksi & Proyek · Vue & Nuxt · Angular · Node.js: Inti Runtime (+ realtime, BullMQ, upload) · Node.js: Express · Node.js: NestJS · Roadmap Senior Web (12 Bulan) | Belajar-React-TypeScript-Lengkap, React_Panduan_Konsolidasi, React_Masterclass, Proyek_React v1 & v2, ReactNative_PencatatKeuangan_Mobile, 01_TypeScript_Penuh, dokumentasi resmi Next.js App Router, Angular, Express 1 & 2, Nest 1 & 2, 01-Web-Fase1…4, Lazy Loading React.pdf, React JS.pdf (GoalKicker), MDN, web.dev, TypeScript Handbook |
| **Python** | Python Dasar · Python Inti · Python Praktik · Python Mahir · Python untuk Data · Kontrak API · FastAPI · Django | FastAPI 1 & 2, Django 1 & 2, dokumentasi resmi Python, pytest, Python Packaging User Guide, uv |
| **Rust** | Rust Dasar · Rust Inti · Rust Lanjutan · Rust untuk Backend · Rust Proyek & Ekosistem | Modul_Rust_Pemula_hingga_Mahir, The Rust Programming Language, Rust by Example, dokumentasi std/Tokio/Axum/SQLx |
| **C & C++** | C Dasar · C++ Modern · C++ untuk Competitive Programming | cppreference.com, C++ Core Guidelines, dokumentasi GCC/Clang/CMake |
| **Kotlin** | Kotlin Dasar · Kotlin Lanjutan · Kotlin untuk Backend (+ Ktor, Exposed) · Android: Jetpack Compose (+ arsitektur, Room, Hilt) · Kotlin Multiplatform | Dokumentasi resmi Kotlin, kotlinx.coroutines, Spring, Android Developers |
| **C# & .NET** | C# Dasar · C# Modern · ASP.NET Core · Arsitektur & Performa · Produksi | Dokumentasi resmi Microsoft Learn (.NET 10 LTS, C# 14) |
| **PHP & Laravel** | PHP Dasar · Laravel Dasar · Laravel Lanjutan · Proyek | php.net, dokumentasi Laravel, Pest |
| **Mobile: Flutter & Cross-Platform** | Fondasi (+ Dart 3, async Dart) · Membangun Aplikasi (+ Pigeon, go_router, Firebase) · Menuju Produksi (+ aksesibilitas, lokalisasi, flavors & CI/CD) · Roadmap Senior Mobile (12 Bulan) | Flutter-Panduan-Lengkap, 02-Mobile-Fase1…4 |
| **Swift & iOS** | Swift Dasar · Swift Concurrency · SwiftUI | swift.org, Apple Developer Documentation |
| **Database & SQL** | Konsep Database · SQL: Pemula sampai Mahir · SQL Master Practice: 180 Soal Teruji · SQL Notes (Referensi Cepat) · NoSQL & Database Modern | SQL-Pemula-sampai-Mahir, Panduan_Belajar_Database_SQL_NoSQL, SQL Notes.pdf, SQL Master Practice Book |
| **Distributed System** | Roadmap 12 Bulan · System Design dalam 12 Baris (+ Lab Flash Sale & latihan insiden) · Arsitektur & Performa Sistem (+ 14 Microservices Design Patterns) · Distributed System dengan Spring Boot | 04-SysDesign-Fase1…4, Panduan-Arsitektur-dan-Performa-Sistem, E-Book Arsitektur & Performa Sistem Enterprise.pdf (bagian baru), Microservices Design Pattern.pdf, Panduan_Distributed_System_Spring_Boot |
| **Low Level Design** | Peta Roadmap · Low-Level & Systems Programming · Database Internals & Search · Concurrency & Distributed Lanjutan · Green & Sustainable Computing | 00-Roadmap-Teknis-Lanjutan-Overview, 05-LowLevel-Fase1…4, 06-DBInternals-Fase1…4, 00-Roadmap-ConcDist-Green-Overview, 07-ConcDist-Fase1…4, 08-GreenComputing-Fase1…4 |
| **Cloud & DevOps** | AWS untuk Java Developer · Docker · Kubernetes · Platform Engineering & SRE | AWS Roadmap (HTML), Docker-Kubernetes + Modul DevOps V2.pdf (bagian baru), Panduan_Backend_Platform_Engineering |
| **Software Testing & QA** | Fondasi (+ FSD vs TSD) · Praktik · Automation · API Testing & TDD · Lanjutan & Snippet | Software_Testing_Lengkap, API Testing.pdf, End to End API Testing.pdf, TDD.pdf, FSD dan TSD.pdf |
| **LLM** | Peta Belajar (termasuk program Hacktiv8) · AI Engineer: Roadmap 8 Tahap · Fase 0 · Fase 1 · RAG: Panduan Lengkap · RAG Interview: 300 Soal · AI Engineer: Fondasi · Pola Agent AI · LangChain & LangGraph · Observability & Produksi · Fase 2–3 · Vertex AI di Google Cloud (Python & Spring AI) · Fase 4 · Proyek Akhir Terpadu · Referensi: Cheatsheet ML, DL & AI | 03-DataAI-Roadmap-Komprehensif, 03-DataAI-Fase1…4, Belajar_Hacktiv8, Retrieval Augmented Generation.pdf, RAG Interview Handbook (300 soal), All Cheatsheet ML DL AI (Stanford & MIT).pdf, dokumentasi resmi Google Cloud, Google Gen AI SDK & ADK |
| **Interview Prep** | Cara Menjawab · Tes HackerRank DANA: SDE Lead (Backend) · Java, Spring Boot & AWS · Go · Python & AI Engineer · TypeScript & Node.js · Kotlin & C#/.NET · React & Spring Boot Advanced · Apache Kafka (Java) · System Design Interview | Interview Prep (HTML), 50_Soal_Advanced_React_SpringBoot, Apache Kafka.pdf, dokumentasi resmi tiap bahasa |
| **English Learning** | Mulai di Sini (peta CEFR) · Vocabulary (4 track) · Vocabulary Lanjutan · Grammar Dasar · Struktur Kalimat · Adjectives & Numbers · Pengucapan & Listening · 16 Tenses · Grammar Menengah · English Profesional · Grammar & Strategi TOEFL · IELTS (5 track) · IELTS Vocabulary Booster | English_Vocabulary_and_Phrasal_Verbs_v3, English_Komprehensif v2 (dua file identik), Panduan_Master_IELTS.pdf, Ringkasan_IELTS_Vocabulary_Booster.pdf, Materi 1-4 (Parts of Speech, Phrase/Clause/Sentence, Sentence Structure, Superlative & Ordinal) |

Kurikulum hasil konversi dokumen juga punya track **Arsip Sumber** (lihat di bawah).

## Jalur Belajar dan bahasa baru

Kurikulum **Jalur Belajar** tampil paling atas dan menjadi *langkah pertama* di beranda. Isinya prinsip memilih bahasa
(satu bahasa utama sampai produksi, lalu satu pendamping), cara belajar (aturan 70/30, satu proyek Pencatat Keuangan
yang dibangun ulang di tiap bahasa, jadwal mingguan), jalur utama 12 bulan (Java backend → TypeScript & frontend →
Python & AI → produksi & interview) dengan checklist kriteria lulus tiap fase, serta sepuluh rute per tujuan karier
(Go, TypeScript, mobile, AI, Rust, Kotlin, .NET, PHP/Laravel, C/C++, iOS). Track **Fondasi Pemrograman & Ilmu Komputer**
(logika, cara komputer menjalankan program, sistem operasi, jaringan, Clean Code, SOLID) disiapkan untuk pemula absolut. Semua langkah menautkan langsung ke modul terkait.

| Kurikulum / track | Pelajaran | File |
|---|---|---|
| Jalur Belajar | 7 modul rekomendasi | `roadmap.ts` |
| Fondasi Pemrograman & Ilmu Komputer | Logika pemrograman, cara komputer bekerja, sistem operasi, jaringan, Clean Code & refactoring, SOLID lintas bahasa | `cs-foundations.ts` |
| Git & Shell | Git: konsep dasar, branch/merge/rebase, remote & kolaborasi, undo & recovery, lanjutan · Shell: terminal, pipe & olah teks, scripting, proses/jaringan/SSH, otomasi proyek | `dev-tools.ts` |
| JavaScript Dasar · TypeScript Dasar | Variabel & tipe, fungsi & closure, objek/prototype/class, array, async, modul & DOM · Setup & tipe dasar, union & narrowing, fungsi & generic, utility types & migrasi | `js-core.ts` |
| Rust Lanjutan | Closure & iterator, smart pointer, concurrency, testing & Cargo, macro & lifetime lanjutan | `rust-advanced.ts` |
| Python Praktik | pytest mendalam, packaging dengan pyproject & uv, proyek CLI otomasi | `python-practice.ts` |
| Kotlin | 17 modul: dasar, null safety, lambda, sealed, koleksi, coroutines, Flow, DSL & interop Java, Spring Boot, testing, Ktor, Exposed, Jetpack Compose, arsitektur Android, Room, Hilt, Kotlin Multiplatform | `kotlin.ts` |
| C# & .NET | 19 modul: dasar, OOP & record, LINQ, fitur modern, async, generic & DI, Minimal API, EF Core, auth & middleware, background service, SignalR, caching & rate limiting, Dapper, Clean Architecture, performa, gRPC, xUnit, Docker, proyek akhir | `csharp.ts` |
| PHP & Laravel | 14 modul: sintaks, array & fungsi, OOP, Composer & PSR, PHP 8.x, PDO, routing & Blade, Eloquent, validasi & resource, Sanctum, queue & event, Pest, deployment, proyek Financial Tracker | `php.ts` |
| C & C++ | 13 modul: setup & build, kontrol & array, pointer, memori dinamis, multi-file & Makefile, RAII, STL, smart pointer & move, template & concepts, concurrency, tooling, template CP, pola soal klasik | `cpp.ts` |
| Swift & iOS | 12 modul: sintaks & optional, koleksi, closure, struct/class/enum, protocol & generic, error & ARC, async/await, actor & Sendable, SwiftUI, state & navigasi, networking & SwiftData, testing & rilis | `swift.ts` |
| HTML & CSS Dasar | Struktur & semantik, form & aksesibilitas, cascade & box model, Flexbox & Grid, responsif modern, proyek halaman profil | `html-css.ts` |
| Web & Keamanan | Internet & HTTP: cara kerja internet, HTTP, desain REST API, CORS · Keamanan: OWASP Top 10:2025, injection, XSS & CSRF, autentikasi, otorisasi, secret & supply chain, checklist produksi | `web-security.ts` |
| Interview Prep | Strategi & behavioral (STAR); 61 soal Go, Python & AI Engineer, TypeScript & Node.js, Kotlin & C#/.NET | `interview-languages.ts` |
| Interview Prep | System design: kerangka 45 menit & estimasi, URL shortener, rate limiter, chat, news feed, sistem pembayaran, 15 soal trade-off | `system-design-interview.ts` |
| Interview Prep | Tes HackerRank DANA (SDE Lead Backend): format & strategi waktu, cheat sheet + 113 soal untuk 4 section pilihan ganda, coding bertahap, REST API, konteks pembayaran, modul Lead (code review, Spring & project API, desain tertulis), simulasi 120 menit, rencana belajar | `hackerrank-dana*.ts` |

Highlighter mendukung Kotlin dan Swift. Jalur Belajar menautkan materi-materi ini ke fase dan rute yang sesuai. Versi yang disebut di materi diperiksa pada **30 Oktober 2026** (tambahan 2 November 2026 diperiksa pada tanggal itu).

## Fondasi English Learning

Empat handout grammar ditambahkan sebelum **16 Tenses** dan **Grammar TOEFL**:

| Submodul | Pelajaran | Sumber |
|---|---|---|
| Grammar Dasar | Noun, Pronoun & Verb; Adjectives & Adverbs; Prepositions, Conjunctions & Determiners | Materi 1: Parts of Speech |
| Struktur Kalimat | Phrase, Clause & Sentence Structure | Materi 2 dan 3, digabung agar tidak berulang |
| Adjectives & Numbers | Superlative Adjectives & Ordinal Numbers | Materi 4 |

Lima pelajaran memiliki checklist dan soal pemahaman. Koreksi contoh/istilah sumber diberi catatan;
14 halaman asli beserta teks lengkap tetap tersedia pada empat entri **Arsip Sumber** dan tidak dihitung dalam progres.
ID materi lama tetap sama. Materi tambahan disimpan dalam `src/data/english-foundations.ts`, terpisah dari `gen/`.
Untuk memperbarui gambar halaman dan teks sumber, jalankan
`python tools/import-english-foundations.py C:/Users/nama/Downloads` (memerlukan pdfplumber, pypdfium2, dan Pillow).

### Pelajaran keterampilan English (4 November 2026)

Enam belas pelajaran tulisan tangan melengkapi daftar kosakata dengan keterampilan dari pemula sampai mahir:

| Submodul | Pelajaran | File |
|---|---|---|
| Mulai di Sini | Peta Belajar CEFR A1–C2, urutan modul per level, padanan IELTS/TOEFL (termasuk skala TOEFL iBT 1–6) | `english-roadmap.ts` |
| Grammar Dasar | Questions: Yes/No, WH-, subject questions, question tags, indirect questions | `english-starter.ts` |
| Pengucapan & Listening | Pronunciation Dasar (IPA); Word Stress, ending -s/-ed & istilah IT; Connected Speech & Listening | `english-starter.ts` |
| Grammar Menengah | Modal Verbs; Modal Perfect; Used to, Wish & Causative; Linking Words & Cohesion | `english-grammar-mid.ts` |
| English Profesional | Email & Chat; Technical Writing (commit, PR, bug report, README, design doc); Code Review & Feedback | `english-pro-writing.ts` |
| English Profesional | Meeting & Stand-up; Presentasi & Demo; Diplomatic English; Interview Developer (STAR) | `english-pro-speaking.ts` |

## Jalur belajar Next.js

Di kurikulum **JavaScript & TypeScript**, setelah TypeScript Lanjutan, tersedia **12 modul** dalam tiga track:

- **Next.js: Fondasi** — setup, App Router/layout/dynamic route, Server & Client Components, navigasi/streaming/error.
- **Next.js: Data & Full Stack** — fetching & Cache Components, Server Actions/form/validasi, Route Handlers/BFF, database/autentikasi/otorisasi.
- **Next.js: Produksi & Proyek** — metadata/SEO/performa, testing Playwright, deployment, proyek akhir Learning Tracker.

Materi berbahasa Indonesia dilengkapi contoh kode, estimasi durasi, checklist latihan yang tersimpan, dan empat soal evaluasi.
Acuan: **Next.js 16.4 App Router**, dokumentasi resmi diperiksa pada **11 Oktober 2026**.
Setiap modul menautkan referensi resmi; contoh integrasi database/auth menjelaskan adapter yang harus disiapkan.
Buat aplikasi latihan di folder terpisah. Materi baru disimpan di [`src/data/nextjs.ts`](src/data/nextjs.ts),
digabung melalui `src/data/index.ts`, sehingga konversi ulang `gen/*.json` tidak menghapusnya.
Bab pengantar Next.js dari dokumen React tetap tersedia dengan tautan ke jalur praktik ini.

## Jalur AI Engineer

Di kurikulum **LLM**, setelah *RAG: Panduan Lengkap*, tersedia **11 modul** praktik dalam tiga track:

- **AI Engineer: Fondasi**: peta stack, Python modern (uv, Pydantic, async), Claude API (streaming, structured output, tool calling manual).
- **AI Engineer: LangChain & LangGraph**: `create_agent` LangChain v1, StateGraph, memory/checkpointer + `interrupt()`, supervisor multi-agent dan streaming.
- **AI Engineer: Observability & Produksi**: Langfuse (tracing, prompt management), dataset + experiment, full stack FastAPI SSE + Next.js, proyek akhir Support Agent.

Acuan: LangChain/LangGraph v1, Langfuse Python SDK v3, Anthropic Python SDK; dokumentasi diperiksa pada **29 Oktober 2026**.
Materi ada di [`src/data/ai-engineer.ts`](src/data/ai-engineer.ts).

### Pola Agent AI (5 November 2026)

Track **Pola Agent AI** (7 modul) berada di antara *AI Engineer: Fondasi* dan *LangChain & LangGraph*: pola agent tanpa framework sebelum memakai LangGraph.

| Modul | Isi |
|---|---|
| Peta Pola Agent | Workflow vs agent, agent loop, lima pola workflow, kapan butuh agent |
| Tool Calling | Desain tool, loop produksi (parallel call, `is_error`, `strict`, batas langkah), `tool_choice`, Tool Runner, server tool, keamanan |
| Planning | ReAct vs plan-and-execute, rencana terstruktur, verifikasi per langkah, revisi terbatas |
| Memory | Working context vs durable memory, riwayat append-only, compaction, SQLite FTS5, memory tool, privasi |
| Multi-Agent | Orchestrator-workers, kontrak tugas, spesialis paralel dengan web search/code execution, isolasi kegagalan, review |
| Human Approval | Kebijakan risiko per tool dan argumen, preview, setuju/edit/tolak, approval asinkron, idempotensi, audit |
| Evaluasi Agent | Outcome + langkah + biaya, LLM-as-judge, pass@k vs pass^k, gerbang CI |

Kode Python ditulis untuk Anthropic Python SDK 2.5.0 (model `claude-opus-5-5`). Seluruh kode diuji dengan klien palsu yang memvalidasi struktur request (pasangan `tool_use`/`tool_result`, skema strict), jadi tidak ada panggilan API berbayar.
Materi ada di [`src/data/ai-agent-patterns.ts`](src/data/ai-agent-patterns.ts).

## System Design dalam 12 Baris

Di kurikulum **Distributed System**, setelah *Roadmap 12 Bulan*, track **System Design dalam 12 Baris** (6 modul) memetakan dua belas gejala ke solusi standarnya beserta harganya. Track ini dikembangkan dari ringkasan "System Design in 12 lines" (Saumya Awasthi).

| Modul | Baris yang dibahas |
|---|---|
| Peta Gejala → Solusi | Ke-12 baris, bukti yang dicari, urutan penerapan, cara memakai di interview |
| Baca Cepat | Query lambat → index · Baca lambat → cache · DB berat di baca → read replica |
| Beban Tulis | Lonjakan tulis → queue · DB berat di tulis → sharding (partisi, shard key, consistent hashing) |
| Traffic Besar | Load balancer · rate limiting (token bucket) · object storage + CDN |
| Gagal dengan Anggun | Retry + backoff + jitter · circuit breaker (Resilience4j) · idempotency key |
| Observability | Logs terstruktur, metrik RED/USE + histogram, tracing OpenTelemetry, alert berbasis SLO |

Bagaimana kodenya diuji:

- **Java** (cache-aside anti-stampede, read-your-writes, write buffer, consistent hashing, token bucket, retry, circuit breaker, idempotensi): dikompilasi dan diuji dengan JDK 17.
- **SQL**: dijalankan di PostgreSQL 17.
- **Konfigurasi nginx**: divalidasi dengan `nginx -t`.
- **Presigned upload S3**: diuji secara offline dengan boto3.

Materi ada di [`src/data/system-design-patterns.ts`](src/data/system-design-patterns.ts).

### Lab Flash Sale & latihan diagnosis (13 November 2026)

Tiga modul praktik menutup track ini:

| Modul | Isi | File |
|---|---|---|
| Lab Flash Sale: 12 Baris dalam Satu Sistem | Proyek Docker Compose (nginx, 2× Spring Boot 4.1, PostgreSQL primary + replica, Redis, RabbitMQ, Prometheus, Jaeger) yang memasang 10 dari 12 baris, enam percobaan dengan output nyata, dan 11 jebakan yang ditemukan saat membangunnya | `system-design-lab.ts`, folder [`labs/flash-sale`](labs/flash-sale) |
| Uji Beban, Chaos & Diagnosis | k6 (browse, lonjakan checkout, bot), diagnosis run yang gagal dengan log/metrik/trace, biaya sampling trace, chaos payment gateway | `system-design-lab.ts` |
| Latihan Diagnosis: 15 Insiden | 12 insiden satu baris + 3 insiden gabungan; gejala dan bukti dulu, jawaban dibuka setelahnya | `system-design-drills.ts` |

Semua kode lab dijalankan di Docker Desktop. Kode di modul identik dengan file di `labs/flash-sale`.
Saat lab dijalankan, ditemukan dua snippet modul lama yang salah, dan keduanya sudah diperbaiki:
- `upstream order_service` di nginx: Tomcat menolak Host yang mengandung underscore dengan 400.
- `fallbackMethod` di `@CircuitBreaker`: retry tidak pernah berjalan.

### AI Engineer: Roadmap 8 Tahap (16 November 2026)

Track baru di kurikulum LLM, tepat setelah *Peta Belajar*. Isinya 11 modul yang mengikuti delapan tahap:
fondasi, LLM basics, API & prompting, context engineering, embeddings & RAG, MCP & agents, evals & observability, serta security & production.
Setiap tahap punya proyek bertema perbankan (data fiktif) di [`labs/ai-engineer`](labs/ai-engineer):

| Tahap | Proyek |
|---|---|
| 1 | Kurs referensi ECB → SQLite (Decimal, upsert idempoten, retry) |
| 2 | Token, simulasi temperature/top-p, banding 3 model dengan penilaian buta |
| 3 | Triase keluhan lewat Claude, OpenAI, dan Gemini; ekstraksi email ke JSON (zero/few-shot, CoT) |
| 4 | Memori nasabah, ringkasan, seleksi riwayat sesuai anggaran token, prompt caching |
| 5 | Bot SOP: Chroma + BM25 + RRF, sitasi `search_result`, hit@k terukur |
| 6 | MCP server layanan bank, agen dengan persetujuan manusia, MCP connector |
| 7 | Eval tiga lapis, Cohen's kappa, gerbang regresi, dashboard HTML, log biaya |
| 8 | OWASP LLM Top 10, pertahanan berlapis, red team 20 serangan (ASR sebelum/sesudah) |

Kualitas kode lab:
- Ada 63 test pytest dan semuanya lulus tanpa API key. Test memakai SDK asli, dan jaringan diganti `httpx2.MockTransport`.
- 27 blok kode di modul identik dengan file lab.
- Angka yang ditampilkan berasal dari run nyata: kurs Frankfurter dan hit@k retrieval. Tidak ada angka kualitas model yang dikarang.

Materi ada di [`src/data/ai-engineer-roadmap.ts`](src/data/ai-engineer-roadmap.ts).

### Review materi Java (19 November 2026)

Masukan yang ditinjau: infografik ConcurrentHashMap, carousel Strategy Pattern, cheat sheet anotasi Spring, dan carousel "5 Java APIs".
Lima modul baru disisipkan tepat setelah modul terkait:

| Modul | Track | Isi |
|---|---|---|
| ConcurrentHashMap Mendalam | Java Inti | Cara kerja Java 8+, operasi atomik, iterator, demo race condition dengan angka nyata, 14 soal interview |
| 5 API Backend yang Sering Disalahpakai | Java Modern | CompletableFuture, ExecutorService, Stream, Files, HttpClient: jebakan di contoh populer dan versi Java 21 |
| Strategy Pattern di Produksi | Design Patterns | Review contoh diskon ber-`double`, BigDecimal, registry, enum strategy (bunga flat vs menurun), injeksi Spring |
| Cheat Sheet Anotasi Spring Boot 4.1 | Spring Boot: Inti | Anotasi modern per kategori dan koreksi cheat sheet lama (dihapus, pindah paket, deprecated, salah tulis) |
| Lab Anotasi Spring Boot 4.1 | Spring Boot: Inti | Aplikasi rekening: security per method, API versioning, event after-commit, HTTP interface + retry + cache, virtual thread |

Kode ada di [`labs/java-backend`](labs/java-backend):
- `jdk-api` punya 45 test di JDK 21.
- `spring-anotasi` punya 50 test di Spring Boot 4.1.2.
- 49 blok kode di modul identik dengan file lab.
- Status "dihapus", "pindah paket", dan "deprecated" diperiksa langsung terhadap classpath oleh `AnotasiBoot4Test`.

Perbaikan materi lama:
- 62 literal string Java berkutip tunggal di 20 blok kode soal interview Spring diganti kutip ganda. Sebelumnya kode itu tidak bisa dikompilasi.
- `@MockBean` di "Spring Dasar" dan soal SB-20 diganti `@MockitoBean`.
- Contoh `supplyAsync` tanpa executor di "Java Intermediate" diperbaiki.
- `ShippingStrategy` di "Behavioral Patterns" memakai `BigDecimal` untuk ongkos dan berat. Contohnya dikompilasi dan dijalankan, dan output di komentar adalah hasil run.
- Contoh virtual thread tidak lagi mengirim 10.000 request ke `httpbin.org`. Sekarang memakai server lokal, `connectTimeout`, dan timeout per request, dan diuji di jshell.

Materi ada di [`src/data/java-backend-review.ts`](src/data/java-backend-review.ts).

Klaim bahwa `@Cacheable(sync = true)` mencegah stampede juga diperjelas, karena RedisCache bawaan tidak mengunci per key.

### Persiapan Senior AI Native Software Engineer (1 Desember 2026)

Masukan: JD "Senior AI Native Software Engineer". Isinya: 6+ tahun mengirim software produksi dengan AI coding agent;
presisi dan skeptis terhadap output agent; SPA + API cloud dan SaaS multi-tenant dengan test sebagai bagian fitur;
agency dalam solutioning. Nice-to-have: Claude Code, .NET, Vue, PostgreSQL, AWS, dan sektor risk/HSE/resources.
Materi yang sudah ada (RAG, pola agent, LangChain/LangGraph dasar, C#/.NET, Vue, keamanan web) tidak ditulis ulang
dan hanya ditautkan. Track baru berada di Interview Prep, tepat setelah "Cara Menjawab"; contoh lisannya berbahasa
Inggris karena JD-nya berbahasa Inggris.

| Modul | Isi |
|---|---|
| AN1 Peta JD & Rencana H-1 | Requirement → sinyal yang diuji → bukti yang dibawa, peta materi baru vs lama, rencana 7 jam, pitch 60 detik, pertanyaan balik |
| AN2 Claude Code di Produksi | Loop plan → test → implement → verify → review, CLAUDE.md dan rules, permission dan mode, dua hook teruji, subagent, skill, `claude -p`, GitHub Actions, worktree, metrik dampak |
| AN3 Presisi & Skeptis | Brief untuk agent, katalog kegagalan agent, PR agent yang hijau tetapi bocor (5 temuan teruji), mutation testing (suite lemah 1/10 vs kuat 10/10), kapan menulis sendiri |
| AN4 Multi-Tenant & RLS | Silo/bridge/pool, isolasi berlapis, RLS yang benar, lima jebakan RLS yang terbukti, filter tenant EF Core 10, test lintas tenant |
| AN5 SPA + API di Cloud | Arsitektur AWS, Fargate vs Lambda, auth SPA, API dengan 9 test, klien SPA yang aman saat ganti tenant, strategi test, peta Java/Spring → .NET |
| AN6 Domain Risk & HSE | Istilah inti, matriks risiko, LTIFR/TRIFR/TRIR, hierarki kontrol, critical control (ICMM), fitur yang lazim, AI yang aman di aplikasi keselamatan |
| AN7 Solutioning | Kerangka 5 langkah, dua contoh lengkap, catatan keputusan 10 baris, memperbaiki proses, 3 templat STAR |
| AN8 Simulasi | 20 pertanyaan dengan jawaban contoh berbahasa Inggris, narasi live coding dengan agent, system design HSE SaaS dengan triase AI |
| LLM: Tool Calling Mendalam (LangChain v1 & LangGraph) | ToolRuntime untuk tenant, skema yang dilihat model, ToolNode dan error, ToolError/ToolRetry/ToolCallLimit/HumanInTheLoop middleware, interrupt & resume, model tiruan untuk test |

Verifikasi di [`labs/ai-native`](labs/ai-native):
- `saas-hse`: 40 test di Node.js 25 dengan PGlite 0.6.1 (PostgreSQL 19), mencakup RLS, API, hook Claude Code, klien SPA,
  review PR agent, dan mutation testing.
- `langgraph-tools`: 25 test di LangChain 1.5.2 dan LangGraph 1.2.24, memakai model tiruan sehingga tanpa API key.
- 29 blok kode di modul identik dengan file lab.
- 65 soal baru (AIN-01 sampai AIN-58, LGT-01 sampai LGT-07) punya pilihan ganda.
- Fakta Claude Code dicek ke dokumentasi resmi dan `claude --help` versi 2.1.316.

Temuan saat lab:
- **RLS:**
  - Foreign key biasa menembus RLS dan menjadi oracle keberadaan data tenant lain.
  - View milik superuser menembus RLS.
  - `SET` tingkat sesi bocor ke request berikutnya di koneksi pool.
  - Setelah `SET LOCAL` selesai, `current_setting` bernilai string kosong, sehingga cast ke `uuid` error.
- **LangGraph/LangChain:**
  - `ToolNode` bawaan hanya menangani argumen tidak valid.
  - Handler custom menghapus penanganan bawaan itu.
  - `ToolRetryMiddleware` bawaan mengulang semua exception.
- **Mutation testing:** runner yang dipanggil dari dalam `node --test` selalu "hijau" karena `NODE_TEST_CONTEXT` diwarisi
  proses anak.

Belum diverifikasi: potongan C# (EF Core named query filter) di AN4 berasal dari dokumentasi dan tidak dikompilasi,
karena SDK .NET tidak terpasang di mesin uji.

Materi ada di [`src/data/ai-native-senior.ts`](src/data/ai-native-senior.ts),
[`src/data/ai-native-senior-2.ts`](src/data/ai-native-senior-2.ts), [`src/data/ai-native-kit.ts`](src/data/ai-native-kit.ts),
dan [`src/data/ai-langgraph-tools.ts`](src/data/ai-langgraph-tools.ts).

### Pelengkap roadmap Java Backend (1 Desember 2026)

Masukan: carousel "Java Backend Roadmap" (19 topik, 224 butir). Setiap butir dipetakan ke materi yang sudah ada, dan
butir yang sudah dibahas tidak ditulis ulang. Yang sudah tercakup dan dibiarkan: JDBC & SQL, Design Patterns (SOLID,
DRY/KISS/YAGNI, GoF, DI), Security & Delivery (OWASP, autentikasi, hashing password, testing, Maven/Gradle, Git, Linux,
Docker, CI/CD, cloud), DSA & System Design, Generics, internal HashMap, CompletableFuture/ExecutorService, virtual
thread dan structured concurrency, HTTP/REST/TLS/DNS, serta records, sealed, dan pattern matching.

Enam belas modul baru disisipkan tepat setelah modul yang paling dekat topiknya:

| Modul | Track | Isi |
|---|---|---|
| Java Dasar yang Sering Menjebak | Java Fundamentals | Rentang dan overflow, promosi dan casting, scope/final/var, autoboxing, presedensi operator, package & import |
| switch, Label, Overloading, Varargs, Array & Format | Java Fundamentals | Switch statement vs expression, label, fase pemilihan overload, pass-by-value, `Arrays`, format Rupiah dan Locale |
| OOP Lanjutan | Java Inti | Urutan inisialisasi, method overridable di konstruktor, static, access modifier, aturan override, nested class |
| Desain Objek | Java Inti | Shallow vs deep copy, class immutable (`Uang`), record yang immutable dangkal, enum kaya, EnumMap/EnumSet |
| Exception Lanjutan | Java Inti | Aturan finally, multi-catch, precise rethrow, chaining, membaca stack trace, helpful NPE, OmitStackTraceInFastThrow |
| Collections Lanjutan | Java Inti | Iterator/ListIterator, NavigableMap untuk tarif berjenjang, jebakan TreeSet, perlakuan null |
| I/O Lanjutan | Java Inti | Byte vs karakter, charset dan mojibake, flush, ByteBuffer/FileChannel, serialisasi dan ObjectInputFilter |
| Regex & java.time | Java Inti | Regex, ReDoS, Clock dan cut-off WIB, tiga zona Indonesia, plusMonths, Period vs Duration, pola format |
| Thread Dasar | Java Inti | start vs run, enam status, protokol interrupt, daemon, wait/notify, producer-consumer, jstack deadlock |
| Concurrency Lanjutan | Java Inti | ReadWriteLock, StampedLock, Fork/Join, CyclicBarrier, Phaser, Semaphore sebagai bulkhead |
| JVM Lanjutan | Java Inti | Load-link-init, error inisialisasi, class loader dan isolasi, stack per thread, PrintCompilation, reference types, Cleaner |
| Anotasi, Refleksi, Proxy & MethodHandle | Java Inti | Retensi, enkapsulasi kuat, Method.invoke, dynamic proxy, MethodHandle/VarHandle, annotation processor |
| Java Module System | Java Inti | module-info, exports vs opens, ServiceLoader, classpath vs module path, jdeps, jlink (29 MB vs JDK 323 MB) |
| Jaringan di Java | Java Inti | Framing TCP, kode balasan ISO 8583, timeout, server blocking virtual thread, server NIO Selector, backlog, cache DNS |
| Enkripsi Data di Java | Java Inti | AES-GCM dengan AAD, IV unik, bukti bahaya ECB/IV ulang/`Random`, perbandingan waktu-konstan, manajemen kunci |
| Lambda & Stream Lanjutan | Java Functional & Lambda | Effectively final, jenis method reference, aliran elemen, `count()` melewati `peek`, collector, parallel stream |

Kode ada di [`labs/java-backend`](labs/java-backend):
- `roadmap` punya 160 test di JDK 21.
- `jpms` dibangun, dijalankan, dan di-jlink oleh `bangun.sh`.
- 77 blok kode di modul identik dengan file lab, dan output yang dikutip (stack trace, jstack, PrintCompilation,
  ClassCastException, bangun.sh) berasal dari run nyata.
- 71 soal baru (JR-01 sampai JR-71) punya pilihan ganda.

Beberapa temuan saat lab ikut menjadi materi:
- Setelah OmitStackTraceInFastThrow aktif untuk satu method, pesan helpful NPE method itu juga hilang.
- Filter deserialisasi untuk `ArrayList` harus mengizinkan `java.lang.Object`.
- Server NIO tanpa backlog eksplisit menolak koneksi saat 100 klien datang serentak.
- `%.2f` dari 2,675 menghasilkan 2,68 di Java.
- Deoptimization `unstable_if` terlihat di contoh JIT.

Belum dikerjakan: fitur Java 22–25 (ScopedValue final, Stream Gatherers, unnamed variable, flexible constructor bodies,
compact source file, module import). Bagian ini menunggu JDK 25 untuk verifikasi.

Materi ada di [`src/data/java-roadmap-bahasa.ts`](src/data/java-roadmap-bahasa.ts) dan
[`src/data/java-roadmap-platform.ts`](src/data/java-roadmap-platform.ts).

### SQL Master Practice: 180 soal teruji dan pendalaman teori (9 dan 23 Desember 2026)

Masukan: e-book "180 SQL Problems + Solutions" / "SQL Master Practice Book" (halaman 01–19; halaman 20 tidak ada di gambar
yang tersedia). Setiap halamannya berisi bagian konsep dan bagian latihan, dan keduanya diolah dengan cara berbeda:

- **Latihan** (170 soal) menjadi track tersendiri, tepat setelah "SQL: Pemula sampai Mahir", sejak 9 Desember. Pada
  23 Desember track ini ditambah *Peta Buku & Daftar Koreksi* dan *Practice 20: Integrasi Perbankan*, yaitu 10 soal buatan
  playbook ini.
- **Konsep** digabung ke modul teori yang sudah ada, karena topiknya sama. Hanya enam topik yang belum punya tempat
  menjadi modul baru.

| Modul latihan | Soal | Isi |
|---|---|---|
| Peta Buku & Daftar Koreksi | – | Halaman buku ke modul, cara memeriksa jawaban sendiri, 42 koreksi terhadap buku beserta buktinya |
| Practice 1–2: Dasar, Filter & Agregasi | 18 | Filter, NULL, CASE, GROUP BY/HAVING, agregasi bersyarat, data seri dan yatim |
| Practice 3–4: JOIN, Subquery & Set Operation | 17 | Semua jenis JOIN, subquery terkorelasi, EXISTS, set operation, jebakan NOT IN dengan NULL |
| Practice 5–6: Window Function & SQL Analitik | 16 | Ranking, top-N per grup, LAG/LEAD, jebakan frame LAST_VALUE, MoM/YoY, login berturut-turut |
| Practice 7: Soal Interview SQL Dunia Nyata | 9 | Gaji tertinggi ke-N, gaps & islands, transaksi duplikat, retensi, terlaris per kategori |
| Practice 8–10: Performa, Index & Execution Plan | 25 | EXPLAIN/ANALYZE, covering, partial, dan index gabungan, skip scan, selectivity, estimasi kardinalitas |
| Practice 11–12: Optimasi Query | 17 | Algoritma join, join elimination, IN vs EXISTS, SARGable, index ekspresi, predicate pushdown, agregasi |
| Practice 13–14: Database Besar & Produksi | 18 | Partition pruning, keyset pagination, materialized view, COPY, deadlock, SKIP LOCKED, N+1, alur debug |
| Practice 15: Desain Database & FD | 10 | Anomali dibuktikan dengan SQL, closure, aksioma Armstrong, minimal cover |
| Practice 16–17: Kunci Kandidat, 1NF–3NF | 20 | Kunci kandidat, partial dan transitive dependency, normalisasi tiga kasus sampai 3NF |
| Practice 18–19: BCNF, 4NF & 5NF | 20 | Dekomposisi BCNF, preservasi dependensi, chase, MVD dan JD dengan bukti SQL tanpa baris palsu |
| Practice 20: Integrasi Perbankan | 10 | Rekening koran, rekonsiliasi, angsuran anuitas, debit beruntun, rekening dormant, kurs as-of, saldo rata-rata harian, retensi, transfer yang aman diulang, laporan subtotal |

| Modul teori | Perubahan 23 Desember |
|---|---|
| Functional Dependency & Kunci Kandidat *(baru)* | Closure, kunci kandidat, minimal cover, menguji FD dengan SQL |
| BCNF, 4NF & 5NF *(baru)* | Lossless, uji chase, menjaga dependensi, MVD, join dependency |
| EXPLAIN & Biaya Query *(baru)* | Membaca rencana, menghitung biaya sendiri, statistik basi, `work_mem`, padanan MySQL dan SQL Server |
| Optimasi JOIN & Query *(baru)* | Tiga algoritma JOIN, kondisi yang bisa memakai index, penulisan ulang yang diam-diam mengubah hasil |
| Database Besar *(baru)* | Partisi, pruning, arsip, BRIN, cache, sharding dan pemindahan datanya |
| Performa di Produksi *(baru)* | `pg_stat_statements`, ukuran pool, N+1, batas waktu, migrasi tanpa menahan aplikasi, replika baca |
| 16 modul lama, dari DDL sampai Transaksi | Contoh teruji untuk konsep yang belum ada, kuis, dan perbaikan kode atau pernyataan yang keliru |
| Transaksi & Konkurensi | Rekaman dua sesi PostgreSQL 17.7: lost update, write skew, deadlock, antrean, idempotency |
| Lampiran A, B, dan D | Pola siap pakai, perbedaan dialek yang mengubah hasil, tabel kode error PostgreSQL |
| SQL Notes (Referensi Cepat) | Pernyataan keliru diperbaiki di tempat, misalnya FULL JOIN tiruan yang menggandakan baris |

Verifikasi di [`labs/sql-practice`](labs/sql-practice) (Node.js 22.18+, PGlite 0.6.1 = PostgreSQL 19.0, tanpa Docker):
- 149 soal SQL/YAML berupa berkas `soal/pXX/NN.sql`. Hasilnya dibekukan di `soal/hasil.json`; dua di antaranya hanya dicek
  bisa jalan karena keluarannya bergantung pada kondisi server. 31 soal teori (closure, kunci, bentuk normal, chase)
  dihitung oleh `src/normalisasi.ts`.
- 98 contoh konsep di `konsep/`, termasuk contoh yang memang harus gagal beserta kode error-nya.
- 15 skenario dua sesi di `dua-sesi/`, dijalankan di cluster PostgreSQL sementara. Butuh PostgreSQL yang terpasang; tanpa
  itu tesnya dilewati.
- Soal performa memakai dataset 570 ribu baris yang dibuat deterministik, dengan statistik sampel penuh, sehingga
  rencana EXPLAIN di modul sama di setiap run.
- `npm run coba -- 7.2 jawaban.sql` membandingkan jawaban sendiri dengan solusinya.
- 67 test di `npm test`. 253 blok kode di modul identik dengan file lab, dan 106 soal kuis (SQP-01 sampai SQP-46,
  SQK-01 sampai SQK-60) punya pilihan ganda.

Koreksi terhadap buku ditulis sebagai callout di modulnya dan dirangkum di *Peta Buku & Daftar Koreksi*. Yang terpenting:
- Beberapa "optimasi" di buku mengubah hasil: `UPPER(name) = 'AMIT'` menjadi `name = 'Amit'`, membuang INNER JOIN yang
  kolomnya tidak dipakai, dan `salary > 54545` sebagai ganti `salary * 1.1 > 60000`.
- `ROWS BETWEEN 2 PRECEDING` menghitung tiga baris, bukan tiga hari.
- Di PostgreSQL, IN dan EXISTS menghasilkan rencana yang sama, begitu juga DISTINCT dan GROUP BY.
- Contoh "Minimal Candidate Keys": untuk A → B, B → C, AC → D, kuncinya {A}, bukan {A, C}.
- `CREATE CLUSTERED INDEX`, DMV, `type = ALL`, dan sintaks partisi di buku adalah milik MySQL atau SQL Server. Query cache
  MySQL sudah dihapus sejak 8.0.

Perilaku PostgreSQL 18/19 yang terlihat di rencana lab dan ikut dijelaskan: skip scan, penghapusan LEFT JOIN, outer join
reduction, OR menjadi `= ANY`, NOT IN menjadi anti join hanya bila kolomnya NOT NULL, eager aggregation, dan Memoize.

Pengayaan modul lama tidak mengubah `gen/sql.json`: `perkaya()` di
[`src/data/sql-pendalaman-kit.ts`](src/data/sql-pendalaman-kit.ts) menyisipkan blok setelah judul tertentu atau mengganti teks
lama, dan build gagal bila judul atau teksnya sudah berubah. Isinya ada di
[`sql-pendalaman.ts`](src/data/sql-pendalaman.ts) dan [`sql-pendalaman-2.ts`](src/data/sql-pendalaman-2.ts); modul baru di
[`sql-normalisasi.ts`](src/data/sql-normalisasi.ts) dan [`sql-lanjutan.ts`](src/data/sql-lanjutan.ts); track latihan di
[`sql-practice.ts`](src/data/sql-practice.ts), [`sql-practice-2.ts`](src/data/sql-practice-2.ts),
[`sql-practice-3.ts`](src/data/sql-practice-3.ts), dan [`sql-practice-kit.ts`](src/data/sql-practice-kit.ts).
SQL dan hasilnya diekspor dari lab ke `src/data/sql-practice-soal.json` dan `src/data/sql-konsep.json` dengan
`npm run ekspor` di folder lab.

### Thread pool di sistem pembayaran (9 Desember 2026)

Masukan: carousel "Java Threads: Fintech Edition" (18 slide). Slide 1–8, 13–14, dan 17 (process vs thread, siklus hidup,
synchronized, wait/notify, Future dasar, Fork/Join) sudah dibahas di Thread Dasar, Concurrency Klasik, Concurrency
Lanjutan, dan 5 API Backend, jadi hanya ditautkan. Sisanya menjadi satu modul baru di Java Inti, tepat setelah
"Concurrency Klasik":

| Modul | Isi |
|---|---|
| Thread Pool di Sistem Pembayaran | Tujuh parameter ThreadPoolExecutor, alur core → antrean → max → tolak (8 callback), empat kebijakan penolakan, jebakan `Executors` bawaan, rumus ukuran pool dengan batas memori, thread yang menjalankan `thenApply`/`thenApplyAsync`, ScheduledExecutorService, sleep vs wait |

Kode ada di paket `pool` di `labs/java-backend/roadmap`. Paket ini punya 23 test, jadi `roadmap` kini punya 183 test
di JDK 21. 8 blok kode di modul identik dengan file lab, dan 8 soal baru (JR-72 sampai JR-79) punya pilihan ganda.

Koreksi terhadap slide:
- `thenApply` tidak dijamin berjalan "di thread yang sama". Yang dijamin hanyalah ia dijalankan oleh thread yang
  menyelesaikan tahap sebelumnya atau oleh pemanggil.
- "5 MB stack per thread" adalah asumsi slide. Nilai bawaan `-Xss` adalah 1 MB di Linux x64 dan macOS.
- `synchronized` hanya menjaga saldo di dalam satu JVM. Bila aplikasi berjalan di beberapa instance, konsistensi saldo
  dijaga oleh database.

Materi ada di [`src/data/java-thread-pool.ts`](src/data/java-thread-pool.ts).

### Multithreading in Java: lima modul teruji (10 Desember 2026)

Masukan: buku "Multithreading in Java" (Pranoy Das, edisi pertama 2026, 11 bab, 272 halaman, contoh diuji penulisnya
di JDK 25). Dasar sebagian besar bab sudah ada di Thread Dasar, Concurrency Klasik, Concurrency Lanjutan,
ConcurrentHashMap, Thread Pool, 5 API Backend, dan Virtual Threads, jadi hanya ditautkan lewat tabel peta 11 bab di
modul pertama. Celahnya menjadi lima modul baru di Java Inti, disisipkan berantai setelah "Concurrency Lanjutan"
mengikuti urutan bab:

| Modul | Bab | Isi |
|---|---|---|
| Java Memory Model Terukur | 4 | Lost update dan cek-lalu-bertindak yang dipaksa terjadi dengan latch, volatile vs synchronized vs atomic yang diukur, loop yang tidak pernah melihat flag karena JIT, uji lakmus reordering (r1 = r2 = 0) |
| Monitor & synchronized dari Dalam | 5 | Kunci objek vs kunci kelas, kunci baru per panggilan, kunci terbelah, bytecode `monitorenter` vs `ACC_SYNCHRONIZED` dari javap, biased locking di JDK 11/17/21, pinning virtual thread |
| wait/notify & Lock Eksplisit Mendalam | 3, 6, 7 | notify vs notifyAll vs Condition, nested monitor lockout, interrupt vs antrean monitor, `lockInterruptibly`, upgrade dan downgrade ReadWriteLock, batas 65.535 read lock, StampedLock, Semaphore, gerbang di atas AQS |
| CAS, Atomic & ABA | 8, 9 | `compareAndSet` memakai `==`, atomic bukan berarti aman, loop CAS, `updateAndGet` yang dipanggil ulang, field updater, ABA pada Treiber stack dan perbaikannya dengan stempel versi |
| Thread, Executor & Konteks di Produksi | 1–3, 10, 11 | Fakta thread JDK 21, execute vs submit, invokeAll vs invokeAny, pembatalan CompletableFuture, common pool di mesin 2 CPU, ThreadLocal di pool dan pembawa konteks ala MDC |

Kode ada di paket `memori`, `monitor`, `kunci`, `atomik`, dan `konteks` di `labs/java-backend/roadmap`. Kelima paket
punya 51 test (ditambah helper `UjiThread`), jadi `roadmap` kini punya 234 test di JDK 21. 28 blok kode di modul
identik dengan file lab, dan 27 soal baru (JR-80 sampai JR-106) punya pilihan ganda.

Hasil di JDK 21 yang berbeda dari buku:
- ID thread `main` bernilai 1, bukan 3.
- `synchronized` masih mem-pin virtual thread. Dengan satu carrier, empat tugas yang tidur 100 ms di dalam monitor
  butuh sekitar 430 ms, sedangkan dengan ReentrantLock sekitar 104 ms. JEP 491 menghapus pinning ini di JDK 24; lab
  tidak mengujinya.
- Flag `-Djdk.tracePinnedThreads` mengubah hasil yang diukurnya: JVM menambah carrier kedua, sehingga waktunya menjadi
  246–508 ms. Karena itu pengukuran waktu dan jejak pinning diuji terpisah.
- Biased locking aktif bawaan di JDK 11, memberi peringatan deprecated di JDK 17, dan flag-nya ditolak di JDK 21.
- `setDaemon` hanya melempar `IllegalThreadStateException` selama thread masih hidup. Setelah thread selesai,
  pemanggilan itu tidak melempar.
- Frekuensi reordering bergantung CPU. Di mesin uji (x86-64, 12 core), r1 = r2 = 0 muncul 25.468–88.431 kali per
  200.000 putaran, dan 0 kali dengan volatile.
- Di mesin 2 CPU, paralelisme common pool hanya 1, sehingga `supplyAsync` membuat thread baru (bukan daemon) untuk
  setiap tugas.

Perbaikan lain: test `daemonDitentukanSebelumStart` di paket `thread` kadang gagal karena thread sudah selesai sebelum
`setDaemon` dipanggil. Thread kini ditahan hidup sampai pemeriksaan selesai.

Materi ada di [`src/data/java-multithreading.ts`](src/data/java-multithreading.ts).

### Elasticsearch + Spring Boot: lima modul teruji (15 Desember 2026)

Masukan: catatan "Elastic Search + Spring Boot: Interview Revision Notes" (Prathamesh Karatkar, Desember 2026, 39 halaman,
14 bagian dan 34 soal skenario; Elasticsearch 9.5.7, Spring Boot 4.2.0, Spring Data Elasticsearch 6.2.0, Java 21).
Contoh pencarian produk diganti pencarian mutasi rekening dan saran merchant Bank Nusantara (data fiktif). Hasilnya lima
modul baru di akhir track "Spring Boot: Data & Persistence", berurutan setelah "JPA Mendalam":

| Modul | Bagian catatan | Isi |
|---|---|---|
| Konsep, Koneksi HTTPS & Mapping Index | 1–4 | Peran Elasticsearch di samping database, koneksi HTTPS dengan CA dan password dari environment (TLS gagal, 401, placeholder yang tidak terbaca), text vs keyword, jebakan mapping dinamis, nominal `long`, normalizer, analyzer bahasa Indonesia |
| Query DSL, Skor BM25 & Pencarian Dinamis | 5–7 | match vs term, bool must/filter/should/must_not, range "bulan Oktober" versi WIB, skor BM25 yang dihitung ulang, derived query dan `@Query`, filter opsional dengan NativeQuery, bukti injeksi JSON |
| Penyimpanan, Near-Real-Time & Migrasi | 8 | Kapan dokumen terlihat oleh search, save vs update parsial, loader data contoh, `_reindex` dan alias, status yellow di cluster satu node, alur debugging saat pencarian kosong |
| Pagination, Sorting & Kontrak API | 9 | Pageable berbasis nol, bentuk JSON `PagedModel`, sort dengan allowlist dan tiebreaker, batas 10.000 hasil, `search_after` |
| Fuzzy, Autocomplete & Sinkronisasi | 10–11 | fuzziness AUTO per panjang kata, `prefix_length`, `search_as_you_type`, `bool_prefix`, sinkronisasi index saran lewat event idempoten |

Bagian 12–14 (perbedaan kunci, jawaban interview, 34 soal skenario) menjadi soal ES-01 sampai ES-34 di kelima modul.

Verifikasi di [`labs/elasticsearch-spring`](labs/elasticsearch-spring) (Spring Boot 4.2.0, Elasticsearch 9.5.7 sungguhan
lewat Testcontainers, OpenJDK 21.0.2):
- 58 test di 10 kelas: koneksi aman, mapping, Query DSL, pencarian dinamis, penyimpanan, cluster, pagination, controller,
  fuzzy, dan autocomplete.
- README lab menjelaskan cara menjalankan aplikasi dengan Elasticsearch di Docker dan mencoba endpoint dengan curl. Contoh
  hasil di README diambil dari run sungguhan.
- 26 blok kode di modul identik dengan file lab, dan 34 soal baru (ES-01 sampai ES-34) punya pilihan ganda.

Koreksi terhadap catatan (ditulis sebagai callout di modul):
- Placeholder `${ELASTIC_PASSWORD}` yang tidak terbaca tidak menjadi kosong. Spring Boot mengirim teks placeholder itu
  sebagai password, jadi hasilnya tetap 401.
- Dokumen yang disimpan lewat repository langsung terlihat oleh search, karena `SimpleElasticsearchRepository` memanggil
  refresh setelah save bila RefreshPolicy tidak diatur. Near-real-time tetap berlaku untuk `ElasticsearchOperations` dan
  bulk.
- Tabel JSON Page di bagian 9.4 adalah serialisasi `PageImpl` apa adanya, yang di Boot 4.2 memicu peringatan. Lab
  mengembalikan `PagedModel`.

Temuan saat verifikasi:
- Test yang membuat `SpringApplication` sendiri tidak memakai timeout dari test lain, sehingga memakai nilai bawaan Boot
  (connect 1 detik) dan sesekali gagal saat mesin sibuk. Timeout kini diset eksplisit.
- curl di Windows (Schannel) menolak CA lokal Elasticsearch dengan `CERT_TRUST_REVOCATION_STATUS_UNKNOWN`. README lab
  memakai `--cacert` bersama `--ssl-no-revoke`; rantai sertifikat tetap diverifikasi, hanya pemeriksaan pencabutan yang
  dilewati.

Materi ada di [`src/data/spring-elasticsearch.ts`](src/data/spring-elasticsearch.ts).

### RAG Interview Handbook: 300 soal dalam delapan modul (15 Desember 2026)

Masukan: "RAG Interview Handbook: 300 Interview Questions & Answers" (Vishnu Vardhan, 16 halaman, 15 bagian). Banyak soal
berulang (RAG vs fine-tuning di Q4 dan Q290, RRF di Q132 dan Q147, Q100 dan Q120 identik), jadi soal kembar digabung
dan semua jawaban ditulis ulang. Hasilnya track baru **RAG Interview: 300 Soal** di kurikulum LLM, tepat setelah
"RAG: Panduan Lengkap". Materi RAG yang sudah ada (RAG: Panduan Lengkap, Vector Database, evaluasi dengan Ragas &
DeepEval, guardrails, AI Engineer tahap 5, 7, dan 8) ditautkan, bukan ditulis ulang.

| Modul | Soal handbook | Isi |
|---|---|---|
| Fondasi RAG, Token, Context Window & Embedding | Q1–Q40 | RAG dalam satu kalimat, RAG vs fine-tuning, token dan context window, embedding dan dimensinya, memilih model embedding |
| Vector Database, Similarity Search & Filter Metadata | Q41–Q60 | Cosine vs dot product vs Euclidean, index flat/HNSW/IVF/PQ, top-k, filter sebelum vs sesudah pencarian |
| Document Loading, Ingestion & Chunking | Q61–Q100 | Loader, PDF dan OCR, metadata, hak akses sejak ingestion, ingestion inkremental, chunking tetap/rekursif/semantik/struktur, overlap dan biayanya |
| Retrieval, BM25 & Hybrid Search | Q101–Q140 | Dense vs sparse, BM25 dan komponennya, RRF vs jumlah berbobot, bi-encoder vs cross-encoder, multi-stage, parent-child, self-query |
| Reranking, MMR & Optimasi Konteks | Q141–Q160 | Reranker, ambang skor per model, MMR, kompresi konteks, urutan potongan ("lost in the middle"), anggaran token |
| Arsitektur, Pola Lanjutan & Transformasi Kueri | Q161–Q220 | Naive vs advanced vs agentic, prompt RAG, Self-RAG, Corrective RAG, Graph RAG, multi-hop, routing, rewriting, HyDE, ekspansi |
| Evaluasi & Metrik RAG | Q221–Q240 | Precision/Recall/Hit@K, MRR, nDCG, context precision versi Ragas, faithfulness, benchmark, evaluasi manusia, pipeline eval |
| Optimasi, Keamanan & Skenario Produksi | Q241–Q300 | Latensi, biaya, cache, skala, monitoring, OWASP Top 10 for LLM 2025, prompt injection, data sensitif, multi-tenant, 20 skenario desain |

Verifikasi di [`labs/rag-interview`](labs/rag-interview) (Python 3.12, hanya pustaka standar dan pytest, tanpa API key):
- 27 test: similaritas dan filter metadata, chunking dengan overlap, BM25 tiga gaya (Elasticsearch, Lucene 8+, rumus
  handbook), RRF dan jumlah berbobot, MMR dan urutan konteks, transformasi kueri, metrik evaluasi, gerbang relevansi, dan
  cache semantik.
- Untuk korpus yang sama, skor BM25 gaya Elasticsearch di lab cocok dengan skor Elasticsearch 9.5.7 sungguhan yang diuji
  di `labs/elasticsearch-spring` (`QueryDslTest`).
- 18 blok kode di modul identik dengan file lab, dan 133 soal baru (RAG-001 sampai RAG-133) punya pilihan ganda.

Koreksi terhadap handbook (ditulis sebagai callout di modul):
- RAG dan fine-tuning sama-sama bisa berhalusinasi, dan biaya RAG tidak selalu lebih rendah (Q4, Q290).
- Llama 3 (8B dan 70B) punya context window 8K; "70K" tertukar dengan ukuran model 70B. Llama 3.1 menjadi 128K (Q25, Q155).
- text-embedding-3-small berdimensi 1536 dan text-embedding-3-large 3072, dan keduanya bisa dipendekkan (Q29).
- Cosine 0 berarti ortogonal. Skor teks yang tidak berhubungan sering tetap positif, jadi ambang harus dikalibrasi per
  model (Q35, Q46).
- Angka ukuran chunk di Q90, Q244, dan Q100/Q120 saling bertentangan; batas yang menentukan adalah input model embedding.
- Rumus BM25 di Q104 kehilangan `b` di depan DL/avgDL.
- MMR bukan metode penggabungan hasil (Q127), dan namanya Maximal, bukan Maximum, Marginal Relevance (Q108).
- "Knowledge distillation" di Q153 seharusnya ekstraksi atau ringkasan terstruktur.
- Nama makalahnya Corrective RAG, bukan "corrected RAG" (Q182). Self-RAG asli melatih model khusus (Q181).
- Ragas adalah framework metrik, bukan benchmark (Q231).
- Menyaring konten hasil retrieval saja tidak cukup untuk menahan prompt injection (Q262).

Materi ada di [`src/data/rag-interview.ts`](src/data/rag-interview.ts).

### Spring AI: lima modul teruji (25 Desember 2026)

Masukan: catatan "Spring AI – Complete Study Notes: Concepts, Code, Interview Prep" (Govinda Ekbote, 27 halaman,
13 bagian, 30 soal interview). Contoh bot toko online diganti asisten nasabah Bank Nusantara (data fiktif). Hasilnya
track baru **Spring AI** di kurikulum Java & Spring Boot, setelah "Spring Boot: Lanjutan & Produksi".

Cek duplikat: dari 1.301 modul sebelumnya, tidak ada yang membahas API Spring AI. Konsep umumnya (token, embedding, RAG,
chunking, prompt injection, MCP, evaluasi) sudah ada di kurikulum LLM, jadi hanya ditautkan lewat tabel di modul pertama.

| Modul | Bagian catatan | Isi |
|---|---|---|
| ChatClient, Prompt & Streaming | 1–5, 6.1–6.5, 6.10, 7–10 | Starter dan nama properti, system prompt bawaan, opsi mana yang menang, kurung kurawal di template, streaming SSE sampai ke browser, timeout dan retry |
| Structured Output & Tool Calling | 6.6, 6.8 | Jawaban menjadi record Java, field opsional di mode strict, biaya `validateSchema`, identitas dari `ToolContext`, batas panggilan tool, transfer yang menunggu persetujuan |
| Advisor & Sesi Percakapan | 4.3, 6.7 | Urutan advisor, audit tanpa isi percakapan, Session API sebagai pengganti `ChatMemory`, id percakapan sebagai hak akses, sesi di database |
| RAG dengan Hak Akses | 6.9, 6.11 | Memuat dan memotong dokumen, hak akses sebelum pencarian, dua advisor RAG, `topK` dan ambang, biaya setiap komponen modular |
| MCP, Produksi & Migrasi | 6.12, 11, 13 | Server MCP yang terkunci, tool yang terbit tanpa disadari, metrik token, menguji tanpa memanggil model, pindah dari 1.x, cheat sheet yang dikoreksi |

Bagian 12 (30 soal interview) dipetakan satu per satu di modul kelima: ke soal SAI-01 sampai SAI-40, atau ke modul LLM
yang sudah membahasnya.

Verifikasi di [`labs/spring-ai`](labs/spring-ai) (Spring AI 2.1.1, Spring Boot 4.2.1, OpenJDK 21.0.2):
- 72 test Java di 10 kelas dan 4 test Node. Model diganti server HTTP lokal, jadi yang diperiksa adalah request yang
  benar-benar dikirim Spring AI dan reaksinya terhadap setiap balasan.
- Semua endpoint dicoba dengan curl terhadap server yang meniru OpenAI, tanpa API key. Perintah dan hasilnya ada di README
  lab.
- 39 blok kode di modul cocok dengan file lab, dan 40 soal baru punya pilihan ganda.

Koreksi terhadap catatan (ditulis di modul):
- Contoh 6.3 gagal dikompilasi di 2.1.1: `defaultOptions` menerima builder, jadi `.build()` harus dihapus. `maxTokens` juga
  perlu diganti `maxCompletionTokens` untuk model OpenAI saat ini.
- `spring.ai.retry.*` (bagian 11.4, soal 26, cheat sheet) tidak berpengaruh ke OpenAI. Yang berlaku
  `spring.ai.openai.max-retries`.
- `ChatMemory` usang sejak 2.1.0 dan diganti Session API. `spring.ai.openai.chat.options.*` dan `spring-boot-starter-web`
  juga usang, dan artefak `spring-ai-advisors-vector-store` sudah berganti nama.
- Loop tool dikendalikan `ToolCallingAdvisor`, bukan `ChatModel` seperti di gambar 4.2.
- Pertanyaan yang dikirim lewat `GET ?q=...` (6.2, 6.5) tersimpan di URL, dan jawaban `String` di 6.2 dirender browser
  sebagai HTML.
- `orderStatus` (6.8) tidak memeriksa pemilik data. `userId` dari parameter URL (6.11) membuka riwayat orang lain.
- Perintah "Never reveal internal policies marked CONFIDENTIAL" di system prompt (6.11) bukan kontrol akses. Dokumen
  harus disaring sebelum sampai ke model.
- Bean `ToolCallbackProvider` (6.12) menerbitkan semua tool ke klien MCP dan melewati konfirmasi.
- `Document` tanpa id mendapat UUID acak, jadi pemuatan ulang terjadwal (bagian 10) dengan kode 6.9 menggandakan isi indeks.
- RAG tidak menjamin jawaban hanya berasal dari dokumen.

Temuan saat verifikasi:
- `TokenTextSplitter` menganggap titik di `Rp200.000` sebagai akhir kalimat, sehingga angka tarif bisa terbelah.
- `SimpleVectorStore` yang dibuat sendiri tidak mengirim metrik sampai `observationRegistry(...)` dipasang.
- `EventSource` di browser mengirim ulang pertanyaan setiap kali jawaban selesai. Modul memakai `fetch`.

Belum dibuktikan: tidak ada panggilan ke OpenAI sungguhan, jadi mutu jawaban, kecepatan, dan tagihan tidak diuji. Ambang
kemiripan 0,3 di lab harus diukur ulang dengan model embedding yang dipakai.

Materi ada di [`src/data/spring-ai.ts`](src/data/spring-ai.ts).

### Vertex AI dengan Python dan Spring AI: enam modul teruji (25 Desember 2026)

Rancangan sendiri dari dokumentasi resmi Google Cloud, Google Gen AI SDK, Agent Development Kit (ADK), dan Spring AI.
Hasilnya track baru **Vertex AI di Google Cloud (Python & Spring AI)** di kurikulum LLM, setelah "Fase 3 · MLOps &
Automation". Satu contoh bank dipakai dari awal sampai akhir: Python mengolah dokumen dan melatih model, Spring AI
menjalankan aplikasinya.

| Modul | Bahasa | Isi |
|---|---|---|
| Peta Layanan, Akses & Biaya | gcloud | Nama yang berganti pada 2026, Vertex AI vs Gemini Developer API, kredensial tanpa file kunci, lokasi model dan residensi data, biaya token dan mesin |
| Gemini dengan Python | Python | Paket yang masih dipakai, timeout dan ulangan, jawaban yang diblokir atau terpotong, keluaran terstruktur, function calling yang memeriksa pemilik rekening |
| Gemini dengan Spring AI | Java | Starter yang benar, model bawaan yang sudah pensiun, API key yang mengalahkan project, ulangan milik SDK, batas waktu, token berpikir |
| RAG Lintas Bahasa | Python & Java | Satu tabel pgvector yang diisi Python dan dibaca Spring AI, memilih model embedding, batas HNSW, saringan akses, mengganti model tanpa mematikan aplikasi |
| Model Fraud Sendiri | Python & Java | Melatih model dengan scikit-learn, akurasi yang menipu, memilih ambang, kontrak container, endpoint, canary, dan Spring yang tidak menganggap endpoint mati sebagai transaksi aman |
| Agen dengan ADK & Siap Produksi | Python | Agen yang menunggu persetujuan nasabah, tempat menjalankan agen, izin per aplikasi, tanggal pensiun model, log tanpa data nasabah, perintah pembersihan |

Verifikasi di [`labs/vertex-ai`](labs/vertex-ai) (Python 3.14.4, google-genai 3.12.0, google-adk 2.17.1, scikit-learn
1.10.0, Spring AI 2.1.1, Spring Boot 4.2.1):
- 95 test terhadap server tiruan: 43 di `python`, 11 di `fraud`, 15 di `agen`, dan 26 di `spring`.
- `uji-lintas-bahasa.mjs` menjalankan 3 test pgvector di Python dan 4 test integrasi Spring tanpa Docker. Python
  mengisi indeks dan menguji pgvector di tabel sementara. Spring membaca indeks asli dan menilai transaksi lewat
  server model fraud.
- 36 blok kode di modul cocok dengan file lab, dan 45 soal baru (VAI-01 sampai VAI-45) punya pilihan ganda.

Temuan yang dibahas di modul:
- Starter Google GenAI di Spring AI 2.1.1 memakai `gemini-2.5-flash` bila model tidak diisi, padahal model itu sudah
  dipensiunkan 20 Oktober 2026. `spring.ai.retry.*` tidak berlaku, dan tidak ada batas waktu.
- `google-genai` 3.12.0 tidak punya batas waktu dan tidak mengulang 429 sampai keduanya diatur. Setelah ulangan diatur,
  SDK Python juga mengulang permintaan yang habis waktu, sedangkan SDK Java tidak.
- Jawaban yang diblokir datang tanpa error: `None` di Python, `null` di Spring AI.
- `google-cloud-aiplatform` 2.13.0 menolak `google-genai` versi 3, jadi keduanya butuh lingkungan terpisah.
- Vektor bawaan `gemini-embedding-001` berdimensi 3.072, sedangkan indeks HNSW di pgvector berhenti di 2.000.
- ADK 2.17.1 menjalankan tool dua kali bila dua persetujuan datang bersamaan. Sistem inti tetap harus menolak yang kedua.
- Model sendiri ditagih selama terpasang di endpoint, walaupun tidak ada permintaan.

Belum dibuktikan: tidak ada panggilan ke Google Cloud, image Docker belum pernah dibangun, dan `deploy.py` serta perintah
`gcloud` yang butuh proyek belum pernah dijalankan. Harga, lokasi, dan tanggal pensiun model dibaca dari dokumentasi Google
pada 25 Desember 2026.

Folder `labs/` kini dikecualikan dari pengawasan Vite di `vite.config.ts`. Lab ini membawa puluhan ribu file dependensi,
dan memuat data untuk `npm run audit:mcq` sempat memakan 165 detik. Setelah dikecualikan, 9 detik.

Materi ada di [`src/data/vertex-ai.ts`](src/data/vertex-ai.ts).

### Tes HackerRank DANA: SDE Lead (Backend) (27 & 30 November 2026)

Dokumen persiapan tes online (PDF 22 halaman: 20 pilihan ganda dalam 4 section + 2 soal coding bertahap, 120 menit)
dijadikan track tersendiri di Interview Prep, tepat setelah "Cara Menjawab". Track ini khusus tahap tes online dan
dipisahkan dari track interview lain (live coding, system design, behavioral) yang ditautkan sebagai tahap berikutnya.
Materi tidak resmi; semua data contoh fiktif.

Pada 30 November 2026 track disesuaikan untuk posisi yang dilamar, **Software Development Engineer Lead (Backend)**:
judul track diganti dan empat modul level Lead ditambahkan (HR2, HR11–HR13), berdasarkan lowongan Lead/Senior backend
DANA dan tipe soal HackerRank untuk kandidat senior (Code Review, project back-end, subjektif/diagram).

| Modul | Isi |
|---|---|
| HR1 Format, Skor & Strategi Waktu | Pembagian waktu per section, skor per test case, Phase 1 → 2, lingkungan eksekusi HackerRank per bahasa (terverifikasi), beda tahap tes vs interview |
| HR2 Posisi SDE Lead | Ekspektasi Lead dari lowongan DANA, tipe soal senior di HackerRank dan cara skornya, pembagian waktu per skenario, 4 soal |
| HR3–HR6 Section 1–4 | Cheat sheet yang diperluas + 22/23/23/45 soal pilihan ganda berpembahasan (CS, API & Network, Data, Programming 4 bahasa) |
| HR7 Strategi & 16 Template | Batas n → kompleksitas, I/O cepat, kesalahan yang menggagalkan test, template pola Java 8+ |
| HR8 Wallet Phase 1 → 2 | Solusi PDF diuji ulang, keputusan desain idempotency, temuan performa (TOP sort-ulang 18–26× lebih lambat) dan versi cepat, versi Python |
| HR9 REST API | Format jsonmock (diperiksa langsung), template Java/Python, soal latihan nominal string, jebakan encoding |
| HR10 Konteks DANA | Idempotency `partnerReferenceNo` dan `4045418 Inconsistent Request`, ledger double-entry, pembayaran JDBC idempotent, signature SNAP dari SDK resmi |
| HR11 Code Review | Cara menulis komentar yang dinilai, latihan PR transfer saldo (Spring + JdbcTemplate) dengan rubrik 11 temuan yang masing-masing dibuktikan test, versi perbaikan, 6 soal |
| HR12 Spring & Project API | Lima perilaku `@Transactional` yang terbukti, soal project Wallet API gaya HackerRank dengan 14 hidden test, 7 soal |
| HR13 Desain Tertulis & Situasional | Kerangka 8 bagian, contoh jawaban transfer P2P (estimasi, saga lintas shard, rekonsiliasi), soal situasional kepemimpinan, 5 soal |
| HR14 Simulasi Paket B | 20 soal baru + soal coding settlement & refund (Phase 1/2) dengan kasus uji dan kunci, plus blok tambahan Lead |
| HR15 Rencana & checklist | Rencana 2 hari / 1 minggu, checklist tambahan Lead, dan checklist hari-H yang tersimpan |

Verifikasi di [`labs/hackerrank-dana`](labs/hackerrank-dana):
- `java/`: 72 test (H2 untuk SQL, isolation level, locking, dan pembayaran idempotent; server tiruan untuk REST; kompilasi `--release 8` untuk semua solusi editor HackerRank).
- `python/`: 14 test dengan kasus golden yang sama.
- `tebak-output/`: 50 snippet Java, Go, Python, Node.js dijalankan; kunci soal diambil dari output nyata (49 cocok, 1 race condition hanya dicetak).
- `spring/`: 31 test di Spring Boot 4.1.2 (Spring Framework 7.0.10) + H2: 11 temuan code review dibuktikan pada kode PR dan versi perbaikannya (termasuk 400 transfer paralel tanpa deadlock), 6 test perilaku `@Transactional`, 14 hidden test project Wallet API.
- 95 blok kode di modul identik dengan file lab; 182 soal pilihan ganda. Opsi pilihan ganda diacak secara deterministik (kecuali soal asli PDF) supaya kunci tidak menumpuk di satu huruf.

Temuan saat verifikasi: solusi wallet di PDF benar secara fungsional, tetapi `TOP` yang mengurutkan ulang setiap
panggilan butuh 14,5–27 detik untuk input berat `TOP` (versi `TreeSet` 0,8–1 detik); di Node.js, urutan `nextTick` vs Promise
berbeda antara CommonJS dan ES module; di Spring Framework 7, `HttpStatus.UNPROCESSABLE_ENTITY` sudah deprecated dan diganti
`UNPROCESSABLE_CONTENT`. Klaim tentang DANA dicocokkan dengan SDK `dana-id/dana-java` dan `dana-id/uat-script`.

Materi ada di [`src/data/hackerrank-dana.ts`](src/data/hackerrank-dana.ts) dan file `hackerrank-dana-*.ts`.

## Pelajaran tambahan per bahasa

Topik yang belum tercakup dokumen sumber ditulis tangan dan digabung lewat `src/data/index.ts` (helper `insertTracks`):

| Kurikulum | Pelajaran baru | File |
|---|---|---|
| Java & Spring Boot | Records, Sealed & Pattern Matching · Virtual Threads & Structured Concurrency · Spring Boot: Testcontainers & Resilience4j | `java-modern.ts` |
| Go | Database Type-Safe: pgx, sqlc & goose · Fuzzing, Benchmark & govulncheck | `go-modern.ts` |
| JavaScript & TypeScript | Event Loop & Async · Streams, Worker Threads & fitur bawaan Node · Drizzle ORM | `node-core.ts` |
| Python | Fondasi & Koleksi · OOP, dataclass & Protocol · Generator, Decorator & Context Manager · Typing & Tooling (uv, Ruff, mypy, pytest) · asyncio | `python-core.ts` |
| Rust | Ownership & Borrowing · Struct, Enum & Pattern Matching · Option/Result & Error Handling · Trait & Generic · REST API Tokio + Axum + SQLx | `rust-core.ts` |
| Flutter | Dart 3: Records, Patterns & Sealed · Integrasi Native dengan Pigeon · Aksesibilitas · Async Dart (Future, Stream, Isolate) · go_router lanjutan · Firebase · Lokalisasi · Flavors & CI/CD | `dart-modern.ts` |
| Java & Spring Boot | Java Inti: OOP, String & Exception, Collections & Generics, Maven/Gradle + JUnit, NIO.2 & JDBC, Concurrency & JMM, JVM & GC · Spring: JPA mendalam, Cache/Scheduling/OpenAPI, messaging andal, GraalVM Native | `java-core.ts` |
| Java (Struktur Data & Algoritma) | Big-O (pembuka track Struktur Data), Heap & Priority Queue, Trie, Union-Find, algoritma graf & topological sort, binary search sebagai pola, bit manipulation | `dsa-extra.ts` |
| Java & Spring Boot | Pelengkap roadmap Java Backend: 16 modul dasar bahasa sampai JVM, refleksi, JPMS, jaringan, dan kriptografi (lihat bagian di atas) | `java-roadmap-bahasa.ts`, `java-roadmap-platform.ts` |
| Java & Spring Boot | Thread Pool di Sistem Pembayaran · Multithreading in Java: JMM terukur, monitor & synchronized, wait/notify & lock eksplisit, CAS & ABA, executor & konteks thread (lihat bagian di atas) | `java-thread-pool.ts`, `java-multithreading.ts` |
| Java & Spring Boot | Elasticsearch + Spring Boot: koneksi HTTPS & mapping, Query DSL & pencarian dinamis, penyimpanan & migrasi index, pagination & kontrak API, fuzzy & autocomplete (lihat bagian di atas) | `spring-elasticsearch.ts` |
| Java & Spring Boot | Spring AI: ChatClient & streaming, structured output & tool, advisor & sesi, RAG dengan hak akses, MCP & migrasi dari 1.x (lihat bagian di atas) | `spring-ai.ts` |
| LLM | Tool Calling Mendalam: LangChain v1 & LangGraph (ToolRuntime, ToolNode, middleware error/retry/limit/approval, test dengan model tiruan) | `ai-langgraph-tools.ts` |
| LLM | RAG Interview: 300 soal handbook dalam 8 modul, dari fondasi sampai produksi & keamanan (lihat bagian di atas) | `rag-interview.ts` |
| LLM | Vertex AI di Google Cloud: akses & biaya, Gemini dengan Python dan Spring AI, RAG lintas bahasa, model fraud sendiri, agen ADK (lihat bagian di atas) | `vertex-ai.ts` |
| Go | String/rune & time, pola concurrency, reflection & struct tag, CLI dengan cobra, WebSocket & SSE, runtime & GC tuning | `go-extra.ts` |
| JavaScript & TypeScript | JavaScript Lanjutan: error & debugging, regex & Intl, iterator/generator/Proxy, DOM & Web API, tooling, proyek vanilla JS · TypeScript Tingkat Mahir: conditional types & infer, mapped & template literal types, declaration files, decorators & API client type-safe | `js-advanced.ts` |
| JavaScript & TypeScript | TanStack Query mendalam, React Hook Form + Zod, Node realtime, BullMQ & Redis, upload & object storage · Vue & Nuxt: Vue 3 dasar, komponen, Pinia & Router, Nuxt, proyek Pencatat Keuangan | `js-ecosystem.ts` |
| Python | Python Dasar (5 modul untuk pemula) · Python Mahir: data model & metaprogramming, performa & paralelisme, Python untuk soal algoritma · Python untuk Data: NumPy, pandas, SQLAlchemy 2.0 & Alembic | `python-foundations.ts` |
| Rust | String & module system, async mendalam, unsafe & FFI, Axum siap produksi, proyek CLI clap, performa & benchmark, WebAssembly | `rust-projects.ts` |

Setiap pelajaran berisi contoh kode, checklist latihan, dan tautan referensi resmi; sebagian dilengkapi soal pemahaman.
Blok dibuat dengan helper bersama di `src/data/lesson-kit.ts`.

## Aturan anti-duplikasi

- Topik yang muncul di dua dokumen hanya ditampilkan sekali di jalur belajar, dari versi yang paling lengkap.
  Contoh Go: bab dasar & REST/DB dari *Pemula ke Mahir*; gRPC, message queue, idiom, dan performa dari *Masterclass*.
- Soal yang sama di dua tempat ditampilkan sekali (mis. Two Sum, Valid Parentheses, Group Anagrams, Merge Sort, Binary Search).
- Soal interview advanced yang topiknya sudah ada di Interview Prep (exception handler, N+1, JWT, microservices) digabung
  sebagai "Pendalaman" di jawaban yang sudah ada.
- Kontrak API Financial Tracker hanya ditampilkan sekali per kurikulum.
- Kosakata yang sama di beberapa dokumen English hanya ditampilkan sekali di jalur belajar.
- Dokumen yang merupakan versi baru dari dokumen lama (E-Book Arsitektur Enterprise, Modul DevOps V2) tidak dibuat modul baru:
  hanya bagian yang belum ada di versi lama yang ditambahkan ke modul topik yang sama, dengan judul *Pembaruan …*.
- 23 soal *Coding Interview in Java* yang juga ada di track soal Java tetap ditampilkan (solusinya berbeda) dan diberi
  tautan ke modul lamanya.
- Buku yang berisi konsep dan latihan (SQL Master Practice) dipisah: latihannya menjadi track soal tersendiri, sedangkan
  konsepnya memperkaya modul teori yang sudah ada. Modul baru hanya untuk topik yang belum punya tempat.
- Buku konsep yang sebagian besar babnya sudah tercakup (Multithreading in Java) tidak dijadikan track sendiri. Modul
  pertamanya memuat peta bab ke modul lama, dan hanya celahnya yang ditulis sebagai modul baru.
- Catatan tentang sebuah pustaka yang konsepnya sudah ada (Spring AI) hanya menambah bagian khas pustakanya. Konsep umumnya
  ditautkan ke modul lama lewat tabel di modul pertama.

## Arsip Sumber: tidak ada isi yang hilang

Dokumen asli boleh dihapus: semua isinya ada di aplikasi. Bagian yang tidak masuk jalur belajar (duplikat, pengantar,
daftar isi, versi ringkas roadmap Web/Mobile, kalimat HTML yang ditulis ulang) disimpan di track **Arsip Sumber**,
satu modul per dokumen. Tiap modul arsip dibuka dengan **Peta bab**: daftar bab dokumen asli beserta tautan ke modul
tempat bab itu sekarang berada. Modul arsip tidak dihitung dalam progres.

Cakupan diperiksa otomatis dengan `tools/docx-import/audit.py` (membaca file asli dengan python-docx, pdftotext, lxml, dan OCR
tesseract untuk gambar di dalam PDF, lalu mencari setiap paragraf, sel tabel, dan baris kode di data aplikasi). Hasil terakhir:
108 file, 53.275 potongan teks, 99,98% ditemukan; sisanya baris OCR yang salah terbaca, satu baris kontak pribadi dari
screenshot profil yang sengaja tidak disalin, dan 2 baris rumus bersubskrip. Rincian per dokumen: [`tools/docx-import/LAPORAN_CAKUPAN.md`](tools/docx-import/LAPORAN_CAKUPAN.md).

PDF yang isinya gambar (slide kode, carousel, catatan tulisan tangan) disalin manual di `tools/docx-import/manual_sources.py`.
PDF teks biasa (e-book, handout, catatan) dikonversi dengan `text2blocks.py` berdasarkan font, ukuran, dan warna latar.
PDF yang padat diagram atau rumus (e-book RAG, cheatsheet Stanford/MIT) juga ditampilkan sebagai gambar halaman,
begitu pula ilustrasi graf di buku Greedy, screenshot di PDF API Testing, diagram Coding Interview, dan slide pola microservices.
Semua gambar ada di `public/media/` dan dimuat saat dibuka.

## Fitur

Navigasi per kurikulum → track → modul, tandai modul selesai, progres per kurikulum/track, halaman latihan soal,
checklist yang bisa dicentang, mode hafalan
kosakata, pencarian global (`Ctrl+K` / `/`, termasuk isi arsip), salin kode, highlight sintaks (Java, Go, TS/JS, Python,
Dart, Rust, SQL, YAML, Docker, Terraform, GraphQL, dll.), tema terang/gelap, tampilan mobile. Progres disimpan di
`localStorage` browser; tombol **Ekspor** / **Impor** di sidebar mengunduh dan memulihkan cadangan progres (modul selesai,
status latihan, skor kuis, checklist, materi tersimpan, posisi baca terakhir) sebagai file JSON. Impor menggabungkan cadangan
dengan progres yang ada, tanpa menghapus apa pun. **Reset progres** membiarkan materi tersimpan tetap ada.

Halaman materi memiliki daftar isi, penanda posisi membaca, ukuran teks Ringkas/Nyaman/Besar, mode fokus, serta pembesaran
gambar. Ukuran teks dan mode fokus ikut disimpan di browser. Tautan daftar isi dan hasil pencarian soal menyimpan bagian
tujuannya dalam URL, sehingga tetap bekerja saat dimuat ulang dan menggunakan tombol kembali/maju browser.

### Tampilan LMS: Learning Workspace (27 Desember 2026)

| Halaman | Alamat | Isi |
|---|---|---|
| **Beranda** | `#` | Tombol lanjut belajar, ringkasan progres pribadi, materi terakhir dibuka, statistik katalog, dan semua kurikulum |
| **Kurikulum** | `#kurikulum` | Filter bidang dan status (semua, sedang dipelajari, belum dimulai, selesai), pencarian, tampilan kartu atau daftar |
| **Latihan soal** | `#latihan` | Per kurikulum: jumlah soal, yang sudah dikerjakan, dan yang perlu diulang |
| **Tersimpan** | `#tersimpan` | Kurikulum dan modul yang ditandai dengan ikon penanda |

- Posisi baca diingat **per kurikulum**, sampai ke bagiannya. Setelah modul ditandai selesai, tombol lanjut mengarah ke modul
  berikutnya yang belum selesai. Beranda, kartu, dan halaman kurikulum memakai aturan yang sama (`useStudyTarget` di
  `src/lib/study.ts`). Halaman arsip tidak menggeser posisi baca.
- Katalog, menu samping dan latihan memakai lima bidang yang sama, yaitu **Fondasi**, **Bahasa & backend**,
  **Web & mobile**, **Sistem & infrastruktur**, serta **Karier & komunikasi**. Pencarian di katalog juga
  menampilkan tautan langsung ke judul modul yang sesuai dengan bidang dan status kurikulum pilihan.
- Ringkasan pribadi menghitung modul selesai, kurikulum aktif (belum tuntas), dan kurikulum tuntas dari progres perangkat.
  Riwayat menampilkan posisi terakhir per kurikulum, dengan kurikulum terakhir dibuka di urutan pertama.
- Halaman kurikulum membuka track terakhir yang dipelajari atau track pertama untuk pembaca baru.
  Pilih judul track untuk membuka atau menutupnya. **Buka semua** menampilkan seluruh track belajar tanpa membuka arsip.
  Peta belajar di desktop dan **Pilih track** di ponsel menuju bagian yang sama.
- Tujuh kurikulum panjang dibagi menjadi tahap di `src/lib/learning-map.ts`. Di **English Learning → Dasar tata bahasa**,
  buka **Grammar Dasar** untuk Parts of Speech, **Struktur Kalimat** untuk materi gabungan Phrase, Clause & Sentence
  Structure, kemudian **Adjectives & Numbers** untuk Superlative Adjectives & Ordinal Numbers.
- Navigasi hijau gelap, kartu materi, daftar isi, ukuran teks, mode fokus, dan tema gelap memakai gaya yang konsisten.
  Tata letak diperiksa pada lebar 320, 390, 768, 1024, dan 1440 piksel.
- Di dalam kurikulum, cari judul/ringkasan modul atau nama track, lalu filter **Selesai** atau **Belum selesai**.
  Hasil tetap memakai nomor modul dan track asli; arsip hanya disertakan pada status **Semua modul**.
- Di halaman baca, **Daftar pelajaran** menampilkan materi per track, dengan pencarian, pilihan track, penanda materi aktif dan status selesai.
  Di ponsel, navigasi bawah menyediakan akses langsung ke Beranda, Kurikulum, Latihan, dan Tersimpan; tersembunyi saat mode fokus.
- Sidebar bisa disembunyikan di layar lebar, dan menjadi laci di ponsel.
- Nama kode yang panjang di tabel patah di tempat wajar (`org.springframework` lalu `.boot`), tidak lagi di tengah kata.
- Font Plus Jakarta Sans dan ikon Lucide ikut dibundel, jadi aplikasi tidak lagi memanggil Google Fonts dan
  `playbook.html` tampil sama tanpa internet.

### Halaman latihan: flashcard & kuis berskor (30 November 2026)

Soal tidak lagi ditampilkan di halaman materi. Setiap blok soal di modul diganti kartu ringkas (jumlah soal, status
Paham/Ulangi, hasil kuis) yang membuka halaman latihan `#latihan.<kurikulum>[.<modul>|.track-<slug>]`:

- **Flashcard** untuk semua soal (2.067 per 25 Desember 2026): balik kartu (`Spasi`), pindah (`←`/`→`), nilai **Ulangi** (`1`) atau **Paham** (`2`),
  filter Semua/Belum dinilai/Ulangi/Paham, dan urutan acak.
- **Kuis pilihan ganda berskor** untuk semua soal (lihat bagian berikut): pilih sumber soal (semua, belum dijawab, salah terakhir),
  jumlah (10/20/semua), dan urutan. Jawaban langsung dinilai dengan pembahasan, ada timer, dan hasil akhir menampilkan skor,
  persentase, waktu rata-rata per soal, serta daftar soal yang salah. Jawaban benar otomatis ditandai Paham, salah ditandai
  Ulangi. Skor terakhir dan terbaik per cakupan tersimpan.
- Cakupan bisa satu modul, satu track, atau seluruh kurikulum; halaman kurikulum punya tautan latihan per kurikulum dan per track.
- Hasil pencarian soal dan tautan lama `#kurikulum.modul/q-ID` diarahkan ke kartu soal di halaman latihan.

### Pilihan ganda untuk semua kurikulum (1 Desember 2026)

Soal Q&A terbuka di 20 kurikulum lain kini punya opsi pilihan ganda, jadi kuis berskor tersedia di semua halaman latihan.

- Opsi disimpan per kurikulum di `src/data/mcq/<kurikulum>.json` dengan ID soal sebagai kunci. Bentuk array
  `[benar, pengecoh…]` diacak saat tampil; bentuk `{ "o": [...], "k": n }` menjaga urutan tetap (soal TOEFL yang sudah
  memuat huruf A–D sendiri). `withMcq()` di `src/data/mcq/index.ts` memasangnya ke soal, dan pembahasan tetap memakai
  jawaban asli soal. Soal DANA tetap ditulis di TypeScript lewat `pg()`, dengan `kunci` merujuk urutan opsi seperti ditulis.
- Pengecoh ditulis dari jawaban asli setiap soal (LLD dari pengetahuan domain) sebagai versi yang hampir benar dengan satu
  detail kunci yang diganti, bukan opsi yang jelas absurd. Pengecoh soal DANA juga ditulis ulang dengan cara yang sama.
- Tambah/ubah lewat `node tools/mcq-from-text.mjs <kurikulum> <file.txt>` (format `## ID`, `+ benar`, `- pengecoh`,
  opsional `= urut`).
- `npm run audit:mcq` memeriksa ID soal, 3–5 opsi unik yang tidak kosong, panjang maks. 260 karakter, tanpa label huruf,
  markup seimbang, serta bias panjang: per kurikulum jawaban benar menjadi opsi terpanjang di maks. 40% soal dan rata-rata
  panjangnya maks. 1,25× pengecoh; per soal jawaban benar tidak boleh lebih dari 1,6× pengecoh terpanjang (bila selisihnya
  ≥ 20 karakter). `--strict` mewajibkan semua soal punya opsi. Hasil saat ini: 13–37% dan 0,98–1,24× per kurikulum.
- Pengacakan opsi (`src/data/acak.ts`) memakai hash FNV-1a + mulberry32. Versi sebelumnya memakai bit rendah LCG yang
  membuat kunci menumpuk di A; sebaran kunci sekarang A 515 · B 499 · C 529 · D 524.

Catatan sumber per modul tidak lagi ditampilkan di bawah materi (sumber kurikulum tetap ada di halaman kurikulum). Di track
Tes HackerRank DANA, catatan meta (asal PDF, status lowongan, tanggal baca) dan daftar sumber di akhir modul dihapus.

URL biasa dalam materi sekarang bisa diklik, termasuk URL di dalam teks tebal/miring. URL dokumentasi yang berpindah
diarahkan ke alamat aktif melalui `src/lib/links.ts` dan `src/data/link-redirects.json`. Beberapa dokumen referensi lama
yang sudah dihapus diganti dengan sumber aktif tentang topik yang sama. Data asli hasil impor tetap tersimpan.

## Cara menjalankan

Paling cepat: ekstrak **`playbook.zip`**, lalu buka **`playbook.html`** dengan Chrome. Folder `media/` harus tetap
berada di sebelah `playbook.html` (berisi gambar halaman dan ilustrasi).

Mode development (butuh Node.js 20+):

```bash
npm install
npm run dev          # buka http://localhost:5173 di Chrome
```

Untuk membuka versi lokal di repo ini, klik **`playbook.html`**; gambar dibaca dari **`public/media/`**.
`npm run build:single` juga memperbarui file tersebut. Untuk dipindahkan ke komputer lain, salin seluruh isi
`dist-single/` lalu buka `index.html`; folder `media/` harus tetap di sebelahnya.

Build:

```bash
npm run build        # dist/ → untuk di-hosting
npm run build:single # dist-single/index.html + dist-single/media/ → bisa dibuka langsung tanpa server
```

Pemeriksaan:

```bash
npm run audit:links              # semua modul, tautan internal, gambar, dan renderer URL
npm run audit:links -- --external # tambah pemeriksaan HTTP referensi eksternal
npm run audit:mcq -- --strict    # wajibkan pilihan ganda untuk semua soal
npm test                         # alur membaca/navigasi di Chrome desktop dan ponsel
npm run test:standalone           # build dan periksa dua versi HTML tanpa internet
```

Pengujian browser membutuhkan Google Chrome. Pemeriksaan HTTP melaporkan situs yang membatasi akses otomatis
(mis. LinkedIn, Medium, dan halaman akun) terpisah dari tautan yang tidak ditemukan.

## Struktur

```
src/
  types.ts                Model: Curriculum → Module (dengan track) → Block
  data/
    index.ts              Menggabungkan semua kurikulum (urutan tampil, track, arsip, alias ID lama)
    gen/*.json            Kurikulum hasil konversi dokumen (jangan diedit manual; generate ulang)
    aws.ts, interview.ts, algorithms.ts, ai.ts   Kurikulum yang ditulis tangan (dari HTML & slide Hacktiv8)
    nextjs.ts             12 modul praktik Next.js App Router + track + referensi resmi
    ai-engineer.ts        11 modul jalur AI Engineer (LangChain, LangGraph, Langfuse)
    lesson-kit.ts         Helper blok untuk materi tulisan tangan
    java-modern.ts, go-modern.ts, node-core.ts, python-core.ts, rust-core.ts, dart-modern.ts   Pelajaran tambahan per bahasa
    js-core.ts, rust-advanced.ts, python-practice.ts   JS/TS Dasar, Rust Lanjutan, Python Praktik
    java-core.ts, dsa-extra.ts, go-extra.ts, js-advanced.ts, js-ecosystem.ts,
    python-foundations.ts, rust-projects.ts       Pelajaran tambahan pemula → mahir per bahasa (2 November 2026)
    cs-foundations.ts     Fondasi Pemrograman & Ilmu Komputer (track di Jalur Belajar)
    roadmap.ts, dev-tools.ts, web-security.ts, kotlin.ts, csharp.ts,
    php.ts, cpp.ts, swift.ts                       Kurikulum tulisan tangan: Jalur Belajar, Git & Shell, Web & Keamanan, Kotlin, C# & .NET, PHP & Laravel, C & C++, Swift & iOS
    html-css.ts, interview-languages.ts, system-design-interview.ts   HTML & CSS Dasar, interview per bahasa, system design interview
    hackerrank-dana.ts, hackerrank-dana-*.ts       Track Tes HackerRank DANA (kit soal, Section 1–4, coding, modul Lead, simulasi)
    sql-practice.ts, sql-practice-2.ts, sql-practice-3.ts, sql-practice-kit.ts   Track SQL Master Practice
    sql-pendalaman.ts, sql-pendalaman-2.ts, sql-pendalaman-kit.ts   Pengayaan dan koreksi modul teori di gen/sql.json
    sql-normalisasi.ts, sql-lanjutan.ts    Enam modul teori SQL baru
    sql-practice-soal.json, sql-konsep.json   Diekspor dari labs/sql-practice (jangan diedit manual)
    spring-ai.ts, vertex-ai.ts   Track Spring AI (Java) dan Vertex AI (LLM); blok kodenya sama dengan labs/spring-ai dan labs/vertex-ai
  assets/                 Logo, ilustrasi beranda (SVG), dan dua slide asli Belajar_Hacktiv8 (WebP)
  styles.css, reading.css, dashboard.css, lms.css   Dasar, halaman materi, katalog, dan tema Learning Workspace (urutan muat)
public/media/             Gambar halaman & ilustrasi (greedy/, rag/, stanford/, coding-interview/, reactjs/, sql-notes/,
                          api-testing-ci/, api-testing-bdd/, microservices-patterns/), dirujuk sebagai media/...
  components/             Blocks (renderer), Library (beranda, kurikulum, latihan, tersimpan), Views (kurikulum & modul),
                          Practice (flashcard & kuis), CourseTools (ikon & penanda), Rail (sidebar), SearchDialog
  lib/                    Router hash, store progres & skor kuis, tujuan belajar berikutnya (study.ts), kumpulan soal latihan,
                          highlighter, indeks pencarian
tools/docx-import/
  docx2blocks.py          .docx → bab & blok (heading, paragraf, list, tabel, kode, callout)
  pdf2blocks.py           .pdf → bab & blok (pdfplumber; tabel tanpa garis dibangun ulang dari posisi kata)
  html2blocks.py          .html → bab & blok (untuk arsip halaman HTML awal)
  greedy2blocks.py        Buku PDF LaTeX (GeeksforGeeks) → artikel, kode per bahasa (tab), ilustrasi
  canva2blocks.py         PDF desain bebas (e-book RAG) → teks per kolom + gambar tiap halaman
  sheets2blocks.py        Cheatsheet padat rumus → gambar tiap halaman + teks untuk pencarian
  text2blocks.py          PDF teks umum → bab & blok; peran baris dari font/ukuran/warna latar (kode, callout, tabel, soal, gambar)
  manual_sources.py       Transkripsi manual PDF berupa gambar (slide kode, catatan tulisan tangan)
  assemble.py             Menyusun bab menjadi kurikulum + aturan dedup + Arsip Sumber
  configs.json            Pengaturan per dokumen (level heading, bahasa kode default)
  convert_all.py          Menjalankan semuanya sekaligus
  audit.py, report.py     Audit cakupan independen + laporan per dokumen
  LAPORAN_CAKUPAN.md      Hasil audit terakhir
```

## Menambah dokumen baru

1. Taruh file di folder sumber (`.docx`/`.pdf` di root atau subfolder; versi ringkas di `alt/`, halaman HTML di `html/`).
   Untuk PDF, isi `"tool"` di `configs.json` (`text`, `greedy`, `canva`, `sheets`, `manual`) sesuai jenisnya.
2. Tambahkan entri di `tools/docx-import/configs.json` (nama file tanpa ekstensi, level heading yang memulai modul, bahasa kode).
3. Tambahkan modul/track di `tools/docx-import/assemble.py` (fungsi `M(...)` per bab, `tracked(...)` per track) dan
   daftarkan dokumennya di `DOC_CUR` supaya ikut diarsipkan.
4. Jalankan, lalu periksa cakupan:

```bash
pip install python-docx pdfplumber lxml pillow   # + poppler-utils & tesseract-ocr untuk PDF
python3 tools/docx-import/convert_all.py /path/ke/folder-sumber
python3 tools/docx-import/audit.py /path/ke/folder-sumber /path/ke/folder-sumber/en /path/ke/folder-sumber/alt /path/ke/folder-sumber/pdf2 /path/ke/folder-sumber/pdf3 /path/ke/folder-sumber/html/*.html > audit.json
python3 tools/docx-import/report.py audit.json > tools/docx-import/LAPORAN_CAKUPAN.md
npm run build:single
```

Tipe blok: `h`, `p`, `list`, `callout`, `code`, `skills`, `cards`, `table`, `steps`, `tags`, `tabs`, `qa`, `vocab`,
`checklist`, `image`, `details` (bagian lipat). Teks mendukung `**tebal**`, `*miring*`, `` `kode` ``, `[link](https://...)`, dan tautan internal
`[judul](#kurikulum.modul)`.
