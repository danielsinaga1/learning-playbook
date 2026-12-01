import type { Block, Track } from '../types';
import { callout, code, heading, paragraph, table } from './lesson-kit';
import { caraLatihan, hrDanaSource, KUNCI, type ModulHR, ol, pendalaman, pg, terverifikasi, TRACK_HR, ul } from './hackerrank-dana-kit';
import { hrApiModule, hrCsModule } from './hackerrank-dana-section12';
import { hrDataModule, hrProgrammingModule } from './hackerrank-dana-section34';
import { hrCodeReviewModule, hrDesainModule, hrLeadModule, hrSpringModule } from './hackerrank-dana-lead';

/*
 * Track "Tes HackerRank DANA: SDE Lead (Backend)": materi tes online (pilihan ganda + coding bertahap,
 * ditambah tipe soal senior: code review, project Spring Boot, desain tertulis), terpisah dari track
 * interview lain yang membahas live coding, system design, dan behavioral.
 * Semua kode diambil dari labs/hackerrank-dana dan diuji (Java 72 test, Python 14 test,
 * 50 snippet tebak output, Spring 31 test).
 */

export const hackerrankDanaSource = hrDanaSource;

export const hackerrankDanaTracks: Track[] = [
  {
    title: TRACK_HR,
    summary: 'Tes online 120 menit untuk posisi Software Development Engineer Lead (Backend): 20 pilihan ganda (CS, API & Network, Data, Programming) + 2 soal coding bertahap, plus tipe soal senior (code review, project Spring Boot, desain tertulis). Cheat sheet, 182 soal pilihan ganda berpembahasan, solusi coding teruji, simulasi penuh, dan rencana belajar.',
  },
];

const java = (judul: string, isi: string): Block => code(judul, isi, 'java');
const teks = (judul: string, isi: string): Block => code(judul, isi, 'text');

/** Satu baris tabel kunci simulasi; dipanggil setelah soal SIM dibuat, jadi KUNCI sudah terisi. */
const barisKunci = (label: string, mulai: number): string[] => [
  label,
  ...Array.from({ length: 5 }, (_, i) => KUNCI.get(`HRD-SIM-${String(mulai + i).padStart(2, '0')}`) ?? '?'),
];

/* ───────────── 1. Peta tes ───────────── */

const petaTes: ModulHR = {
  id: 'hr-dana-peta-tes',
  title: 'Tes HackerRank DANA: Format, Skor & Strategi Waktu',
  summary: 'Format 22 soal dalam 120 menit, pembagian waktu per section, cara skor dihitung, Phase 1 → Phase 2, lingkungan eksekusi HackerRank per bahasa, perbedaan tahap tes ini dengan interview berikutnya, dan peta belajar track ini.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '30 menit',
  level: 'Easy',
  blocks: [
    paragraph('Tes ini berisi **22 soal dalam 120 menit**: 20 pilihan ganda (4 section × 5 soal) dan 2 soal coding. Kuncinya: selesaikan pilihan ganda dalam **±30 menit** supaya **±80 menit** tersisa untuk coding, karena dua soal coding memakan porsi waktu dan skor terbesar.'),
    table(['No', 'Section', 'Jumlah', 'Target waktu', 'Fokus yang diuji', 'Modul di track ini'], [
      ['1', 'Computer Science Knowledge', '5 pilihan ganda', '7 menit', 'Struktur data, Big-O, OS, concurrency, distributed systems', '[Section 1](#interview.hr-dana-cs)'],
      ['2', 'API & Network', '5 pilihan ganda', '7 menit', 'HTTP, REST, auth, TCP/TLS/DNS, rate limiting', '[Section 2](#interview.hr-dana-api)'],
      ['3', 'Data', '5 pilihan ganda', '8 menit', 'SQL, index, transaksi & isolation level, cache, message queue', '[Section 3](#interview.hr-dana-data)'],
      ['4', 'Programming', '5 pilihan ganda', '8 menit', 'OOP/SOLID, design pattern, concurrency, membaca output kode', '[Section 4](#interview.hr-dana-programming)'],
      ['5', 'Phase 1 Coding', '1 soal coding', '35 menit', 'Solusi benar untuk kasus dasar, semua sample test lulus', '[Strategi](#interview.hr-dana-coding-strategi) · [Wallet](#interview.hr-dana-wallet) · [REST API](#interview.hr-dana-rest-api)'],
      ['6', 'Phase 2 Coding', '1 soal coding', '45 menit', 'Soal lanjutan: aturan tambahan, edge case, performa', '[Wallet](#interview.hr-dana-wallet) · [Simulasi](#interview.hr-dana-simulasi)'],
      ['–', 'Cadangan', '–', '10 menit', 'Cek ulang, submit, jaga-jaga koneksi', '[Checklist hari-H](#interview.hr-dana-rencana)'],
    ]),
    heading('Aturan main'),
    ul(
      '**Pilihan ganda: maksimal ±2 menit per soal.** Kalau ragu, coret jawaban yang jelas salah, pilih, lalu lanjut. Kalau instruksi tidak menyebut nilai minus, jangan biarkan ada soal kosong.',
      '**Navigasi section:** di sebagian tes HackerRank, section yang sudah di-submit tidak bisa dibuka lagi. Baca halaman instruksi sebelum mulai supaya tahu aturannya.',
      '**Skor coding dihitung per test case.** Kirim solusi yang benar dulu walau belum optimal (brute force), baru dioptimasi. Solusi bagus yang tidak sempat selesai bernilai nol.',
      '**Phase 1 → Phase 2:** formatnya bisa dua soal terpisah, atau Phase 2 melanjutkan kode Phase 1 dengan aturan baru. Tulis Phase 1 rapi dan modular supaya mudah diperluas (contoh lengkap di [Wallet Phase 1 → 2](#interview.hr-dana-wallet)).',
      '**Bahasa:** pakai bahasa terkuatmu. Stack utama backend DANA adalah Java, Spring, dan Spring Boot; Go, Node.js, dan Python juga tersedia di HackerRank.',
      '**Coba Sample Test dulu** (tombol di halaman awal tes) untuk mengecek editor, cara membaca input/output, dan bahasa yang dipilih.',
    ),
    heading('Lingkungan eksekusi HackerRank'),
    paragraph('Waktu CPU dihitung dari semua thread, dan ukuran kode maksimal 50 KB.'),
    table(['Bahasa', 'Versi', 'Batas waktu', 'Memori', 'Library penting untuk soal REST'], [
      ['Java 8 / 15', 'OpenJDK 8u472 / 15.0.2', '4 detik', '512 MB', 'Gson, JSON Simple, Apache HttpClient'],
      ['Java 17 / 21', 'OpenJDK 17.0.10 / 21.0.4', '4 detik', '2048 MB', 'Gson 2.13.1, JSON Simple, HttpClient, Guava'],
      ['Go', '1.26.4', '4 detik', '2048 MB', 'Hanya library standar (`encoding/json`, `net/http`)'],
      ['Python 3', '3.14.2', '10 detik', '512 MB', '`requests` 2.25.1'],
      ['JavaScript', 'Node.js 20.15.1', 'tidak dicantumkan', '512 MB', '`axios` 1.4.0, `node-fetch`'],
      ['C++', 'G++ 8.3 / 14.2', '2 detik', '512 MB', '—'],
    ]),
    callout('tip', 'Konsekuensinya', 'Python mendapat batas 10 detik karena memang lebih lambat, bukan karena lebih longgar: solusi O(n²) untuk n = 10⁵ tetap gagal di bahasa apa pun. Semua solusi Java di track ini juga dikompilasi dengan `--release 8`, jadi aman di versi Java mana pun yang kamu pilih.'),
    heading('Yang dibedakan: tahap tes ini vs tahap berikutnya'),
    paragraph('Track ini khusus **tes online** (pilihan ganda cepat + coding berbatas waktu). Tahap sesudahnya menguji hal lain, dan materinya sudah ada di track interview lain:'),
    table(['Tahap', 'Bentuk', 'Yang dinilai', 'Belajar di'], [
      ['Tes online HackerRank', '20 pilihan ganda + 2 coding, 120 menit, sendirian', 'Hafal konsep, membaca kode dengan cepat, solusi benar dalam batas waktu', 'Track ini'],
      ['User interview', 'Live coding + system design bersama engineer; untuk Lead juga kepemimpinan teknis', 'Cara berpikir, komunikasi, desain sistem, cara me-review dan memutuskan trade-off', '[Live coding: pola & template](#interview.hr-dana-coding-strategi), [System Design Interview](#interview.sd-kerangka-estimasi), [Design Sistem Pembayaran](#interview.sd-sistem-pembayaran), [Soal situasional Lead](#interview.hr-dana-desain-tertulis)'],
      ['Interview HR', 'Percakapan', 'Motivasi, pengalaman, kecocokan', '[Strategi & Behavioral](#interview.iv-strategi-behavioral)'],
    ]),
    paragraph('Alur rekrutmen yang biasa dilaporkan kandidat: (1) tes coding HackerRank, (2) user interview berisi live coding dan system design, dengan satu kandidat mendapat soal tanda kurung mirip Valid Parentheses, (3) interview HR, (4) offering. Topik yang disebut kandidat lain: struktur data, algoritma, OOP, design pattern, arsitektur sistem, SQL, dan message queue.'),
    heading('Peta belajar track ini'),
    {
      type: 'steps',
      items: [
        { title: 'Section 1–4: cheat sheet + 113 soal pilihan ganda', text: '[CS](#interview.hr-dana-cs) · [API & Network](#interview.hr-dana-api) · [Data](#interview.hr-dana-data) · [Programming](#interview.hr-dana-programming). Jawab dulu, baru buka pembahasan; tandai *Ulangi* untuk yang salah.' },
        { title: 'Coding: strategi dan template pola', text: '[Strategi & 16 template](#interview.hr-dana-coding-strategi): batas n, I/O cepat, pola yang paling sering keluar.' },
        { title: 'Coding bertahap: Wallet Phase 1 → 2', text: '[Solusi dasar yang diuji ulang](#interview.hr-dana-wallet), plus versi cepat untuk Phase 2 yang menuntut performa.' },
        { title: 'Coding REST API', text: '[Paginasi gaya jsonmock](#interview.hr-dana-rest-api) dengan template Java dan Python.' },
        { title: 'Konteks domain pembayaran', text: '[Idempotency, ledger, konsistensi saldo, signature SNAP](#interview.hr-dana-domain) — terverifikasi dari SDK resmi DANA.' },
        { title: 'Level Lead: tipe soal senior', text: '[Ekspektasi & pembagian waktu](#interview.hr-dana-lead) · [Code review PR transfer](#interview.hr-dana-code-review) · [Spring & project Wallet API](#interview.hr-dana-spring) · [Desain tertulis & situasional](#interview.hr-dana-desain-tertulis).' },
        { title: 'Simulasi penuh 120 menit', text: '[Paket B](#interview.hr-dana-simulasi): 20 soal baru + 2 coding dengan solusi dan kasus uji, plus blok tambahan untuk Lead.' },
        { title: 'Rencana & checklist', text: '[Rencana 2 hari / 1 minggu dan checklist hari-H](#interview.hr-dana-rencana).' },
      ],
    },
    callout('warn', 'Integritas', 'Ikuti aturan tes: tanpa bantuan orang lain atau AI kecuali diizinkan. Tergantung pengaturan perusahaan, fitur proctoring HackerRank dapat mencatat perpindahan tab, aktivitas copy-paste, dan foto webcam. Track ini untuk belajar **sebelum** tes, bukan untuk dibuka saat tes berlangsung.'),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-MAP-01', 'Kamu menghabiskan 55 menit di 20 soal pilihan ganda. Apa dampaknya?',
          ['Tidak ada, karena waktu pilihan ganda dan coding dihitung terpisah oleh platform', 'Waktu coding tinggal ±55 menit untuk dua soal, padahal porsi skor terbesar ada di coding', 'Skor pilihan ganda otomatis lebih tinggi karena jawaban yang dipikir lama selalu lebih akurat', 'Phase 2 bisa dilewati tanpa pengaruh karena skor akhir hanya diambil dari Phase 1 coding'], 'B',
          'Rencana waktunya ±30 menit pilihan ganda dan ±80 menit coding; setiap menit tambahan di pilihan ganda diambil dari coding.'),
        pg('HRD-MAP-02', 'Kamu ragu di satu soal pilihan ganda dan instruksi tidak menyebut nilai minus. Langkah terbaik?',
          ['Biarkan kosong agar tidak mengurangi persentase akurasi jawaban', 'Coret opsi yang jelas salah, pilih jawaban terbaik, lanjut', 'Habiskan waktu di soal itu sampai yakin, baru lanjut ke soal berikutnya', 'Tandai untuk dikunjungi lagi di akhir tanpa memilih jawaban apa pun'], 'B',
          'Tanpa nilai minus, menebak terarah selalu lebih baik daripada kosong; kembali di akhir hanya bila navigasi mengizinkan.'),
        pg('HRD-MAP-03', 'Lima menit sebelum batas Phase 1, solusi O(n²) kamu sudah lulus sample test, tetapi kamu yakin bisa membuatnya O(n log n). Langkah terbaik?',
          ['Langsung tulis ulang ke O(n log n) tanpa submit versi yang sudah lulus', 'Submit versi yang lulus sekarang, lalu optimasi bila waktu masih ada', 'Tunggu sampai waktu habis karena sistem otomatis menilai kode terakhir', 'Hapus solusi lama dan mulai dari awal agar kodenya lebih bersih dibaca'], 'B',
          'Skor dihitung per test case: versi yang sudah lulus sebagian test bernilai, versi yang belum selesai bernilai nol.'),
        pg('HRD-MAP-04', 'Bahasa mana yang sebaiknya dipakai untuk soal coding?',
          ['Python, karena batas waktunya 10 detik', 'Bahasa terkuatmu; perhatikan batas waktu dan library yang tersedia di bahasa itu', 'C++, karena paling cepat', 'Bahasa yang paling sering dipakai DANA, walau belum dikuasai'], 'B',
          'Kecepatan menulis kode yang benar lebih menentukan daripada kecepatan eksekusi bahasa.'),
      ],
    },
  ],
};

/* ───────────── 7. Coding: strategi & template ───────────── */

const codingStrategi: ModulHR = {
  id: 'hr-dana-coding-strategi',
  title: 'Coding: Strategi per Soal, Batas n, I/O Cepat & 16 Template Pola',
  summary: 'Langkah mengerjakan satu soal coding, menentukan target kompleksitas dari batas n, pola yang paling sering keluar beserta soal latihannya, dan 16 template Java teruji (hash map, sliding window, stack, heap, binary search, BFS, topological sort, DP, Union-Find, LRU cache, token bucket).',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '150 menit',
  level: 'Hard',
  blocks: [
    paragraph('Dua soal coding memakan porsi waktu terbesar, jadi latih dua jenis soal: **algoritma murni** dan **implementasi bergaya backend** (kelas dengan beberapa perintah, atau memanggil REST API). Kunci Phase 2: kode Phase 1 yang rapi bisa diperluas tanpa ditulis ulang.'),
    heading('Langkah per soal'),
    {
      type: 'steps',
      items: [
        { title: 'Baca soal dan constraints (±5 menit)', text: 'Tentukan target kompleksitas dari batas n (tabel di bawah). Catat edge case: input kosong, satu elemen, duplikat, nilai negatif, angka besar, seri saat mengurutkan.' },
        { title: 'Tulis solusi paling sederhana yang benar', text: 'Jalankan sample test. Jangan mengoptimasi sebelum ada versi yang benar.' },
        { title: 'Run/submit, lihat test yang gagal', text: '**Wrong answer** → cek logika dan edge case. **Timeout** → ganti struktur data atau algoritma. **Runtime error** → indeks, null, rekursi terlalu dalam, overflow.' },
        { title: 'Optimasi seperlunya, lalu submit ulang', text: 'Submit setiap kali lebih banyak test lulus; versi terakhir yang tersimpan yang dinilai.' },
        { title: 'Cek akhir (±3 menit)', text: 'Overflow (`long`), format output persis (spasi, huruf besar, baris kosong), dan signature fungsi bawaan HackerRank tidak diubah.' },
      ],
    },
    heading('Batas n → kompleksitas yang masih aman'),
    table(['Batas n', 'Kompleksitas yang masih aman', 'Contoh pendekatan'], [
      ['≤ 20', 'O(2ⁿ), O(n!) untuk n ≤ 10', 'Backtracking, bitmask'],
      ['≤ 500', 'O(n³)', 'DP tiga dimensi, Floyd-Warshall'],
      ['≤ 5.000', 'O(n²)', 'DP dua dimensi, nested loop'],
      ['≤ 10⁶', 'O(n log n) atau O(n)', 'Sorting, heap, binary search, hash map, two pointers'],
      ['> 10⁶', 'O(n) atau O(log n)', 'Satu lintasan, rumus, binary search pada jawaban'],
    ]),
    paragraph('Patokan kasar: ±10⁸ operasi sederhana per detik pada server judge. Batas waktu HackerRank: Java dan Go 4 detik, Python 10 detik (lihat [Format & Strategi Waktu](#interview.hr-dana-peta-tes)). Laptop pribadi bisa beberapa kali lebih lambat: di laptop uji materi ini, loop 10⁹ operasi butuh ±2 detik.'),
    heading('I/O, stub, dan kesalahan yang sering membuat test gagal'),
    table(['Masalah', 'Gejala', 'Pencegahan'], [
      ['`Scanner` untuk input besar', 'Timeout padahal algoritma benar', '`BufferedReader` + `StringTokenizer`; kumpulkan output di `StringBuilder` lalu cetak sekali'],
      ['`line.split("\\\\s+")` per baris', 'Regex di-compile ulang di setiap baris', 'Pakai `StringTokenizer` (lihat `pisah()` di [Wallet versi cepat](#interview.hr-dana-wallet))'],
      ['Overflow `int`', 'Wrong answer hanya di test besar', '`long` untuk jumlah dan perkalian; `Math.addExact` bila ingin gagal keras'],
      ['Rekursi terlalu dalam', '`StackOverflowError` di grid/graf besar', 'BFS atau stack eksplisit (lihat `numIslands`)'],
      ['Mengubah stub HackerRank', 'Compile error atau output tidak terbaca', 'Isi fungsi saja; jangan ubah kode pembaca input dan nama class `Solution`/`Result`'],
      ['Format output', 'Wrong answer padahal "jawabannya benar"', 'Ikuti contoh persis: pemisah, urutan, teks error, baris kosong'],
      ['Urutan seri', 'Sebagian test gagal acak', 'Selalu tentukan pemecah seri (mis. nama naik) di comparator'],
    ]),
    heading('Pola yang paling sering keluar'),
    table(['Pola', 'Ciri soal', 'Latihan (nomor soal LeetCode)', 'Template'], [
      ['Hash map & counting', 'Frekuensi, duplikat, pasangan dengan jumlah tertentu', 'Two Sum (1), Group Anagrams (49), Subarray Sum Equals K (560)', '`twoSum`, `subarraySum`'],
      ['Two pointers & sliding window', 'Subarray/substring dengan syarat', 'Longest Substring Without Repeating Characters (3), Minimum Size Subarray Sum (209)', '`lengthOfLongestSubstring`, `minSubArrayLen`'],
      ['Sorting, greedy, interval', 'Jadwal, tumpang tindih, alokasi', 'Merge Intervals (56), Non-overlapping Intervals (435), Car Pooling (1094)', '`merge`'],
      ['Stack', 'Tanda kurung, ekspresi, next greater', 'Valid Parentheses (20), Daily Temperatures (739), Min Stack (155)', '`isValid`, `dailyTemperatures`'],
      ['Heap & top-K', 'Ranking, k terbesar', 'Top K Frequent Elements (347), Kth Largest Element in an Array (215)', '`topKFrequent`, `findKthLargest`'],
      ['Binary search', 'Data terurut, mencari batas jawaban', 'Search in Rotated Sorted Array (33), Koko Eating Bananas (875)', '`search`, `minEatingSpeed`'],
      ['Graph (BFS/DFS)', 'Grid, dependensi, relasi akun', 'Number of Islands (200), Course Schedule (207), Accounts Merge (721)', '`numIslands`, `canFinish`, `UnionFind`'],
      ['Dynamic programming', 'Optimasi, hitung kombinasi', 'Coin Change (322), House Robber (198), Longest Increasing Subsequence (300)', '`coinChange`, `rob`, `lengthOfLIS`'],
      ['Desain kelas / simulasi', 'Sistem dengan beberapa perintah', 'LRU Cache (146), Simple Bank System (2043), Time Based Key-Value Store (981), Design Authentication Manager (1797)', '`LruCache`, [Wallet](#interview.hr-dana-wallet)'],
      ['REST API (khas HackerRank)', 'GET ke endpoint berhalaman, lalu agregasi JSON', 'Sertifikasi REST API (Intermediate) HackerRank; data dari jsonmock.hackerrank.com', '[Template REST](#interview.hr-dana-rest-api)'],
    ]),
    terverifikasi('Setiap template di bawah lulus contoh resmi soalnya plus edge case yang sering menggagalkan test tersembunyi (`PolaTest`): angka negatif di subarray sum, "abba" di sliding window, input yang tidak boleh berubah di merge intervals, tumpukan raksasa yang membuat `(p + mid - 1) / mid` overflow, dan grid 1000 × 1000 yang membuat DFS rekursif rawan `StackOverflowError`. Semuanya juga lolos kompilasi `--release 8`.'),
    heading('Template Java (kompatibel Java 8)'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/pola/Pola.java', `package id.playbook.hackerrank.pola;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

/** Template pola yang paling sering keluar. Kompatibel Java 8; tiap method lulus contoh soal di PolaTest. */
public final class Pola {

    private Pola() {
    }

    /** Hash map — Two Sum (LeetCode 1). O(n). */
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indeks = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = indeks.get(target - nums[i]);
            if (j != null) return new int[] {j, i};
            indeks.put(nums[i], i);
        }
        return new int[0];
    }

    /** Prefix sum + hash map — Subarray Sum Equals K (560). O(n), tetap benar untuk angka negatif. */
    public static int subarraySum(int[] nums, int k) {
        Map<Long, Integer> frekuensi = new HashMap<>();
        frekuensi.put(0L, 1);
        long prefix = 0;
        int hasil = 0;
        for (int x : nums) {
            prefix += x;
            hasil += frekuensi.getOrDefault(prefix - k, 0);
            frekuensi.merge(prefix, 1, Integer::sum);
        }
        return hasil;
    }

    /** Sliding window melebar — Longest Substring Without Repeating Characters (3). O(n). */
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> posisiTerakhir = new HashMap<>();
        int terbaik = 0;
        int kiri = 0;
        for (int kanan = 0; kanan < s.length(); kanan++) {
            Integer posisi = posisiTerakhir.put(s.charAt(kanan), kanan);
            if (posisi != null && posisi >= kiri) kiri = posisi + 1;
            terbaik = Math.max(terbaik, kanan - kiri + 1);
        }
        return terbaik;
    }

    /** Sliding window menyusut — Minimum Size Subarray Sum (209), semua angka positif. O(n). */
    public static int minSubArrayLen(int target, int[] nums) {
        int terbaik = Integer.MAX_VALUE;
        int kiri = 0;
        long jumlah = 0;
        for (int kanan = 0; kanan < nums.length; kanan++) {
            jumlah += nums[kanan];
            while (jumlah >= target) {
                terbaik = Math.min(terbaik, kanan - kiri + 1);
                jumlah -= nums[kiri++];
            }
        }
        return terbaik == Integer.MAX_VALUE ? 0 : terbaik;
    }

    /** Sorting + interval — Merge Intervals (56). O(n log n). */
    public static int[][] merge(int[][] intervals) {
        int[][] urut = intervals.clone();
        Arrays.sort(urut, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> hasil = new ArrayList<>();
        for (int[] iv : urut) {
            if (hasil.isEmpty() || hasil.get(hasil.size() - 1)[1] < iv[0]) {
                hasil.add(new int[] {iv[0], iv[1]});
            } else {
                int[] akhir = hasil.get(hasil.size() - 1);
                akhir[1] = Math.max(akhir[1], iv[1]);
            }
        }
        return hasil.toArray(new int[0][]);
    }

    /** Stack — Valid Parentheses (20). O(n). */
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '[') stack.push(']');
            else if (c == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    /** Monotonic stack — Daily Temperatures (739). O(n). */
    public static int[] dailyTemperatures(int[] t) {
        int[] hasil = new int[t.length];
        Deque<Integer> stack = new ArrayDeque<>(); // indeks dengan suhu menurun dari bawah ke atas
        for (int i = 0; i < t.length; i++) {
            while (!stack.isEmpty() && t[stack.peek()] < t[i]) {
                int j = stack.pop();
                hasil[j] = i - j;
            }
            stack.push(i);
        }
        return hasil;
    }

    /** Heap ukuran k — Top K Frequent Elements (347). O(n log k); hasil urut dari yang paling sering. */
    public static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> frekuensi = new HashMap<>();
        for (int x : nums) frekuensi.merge(x, 1, Integer::sum);
        PriorityQueue<Map.Entry<Integer, Integer>> heap =
                new PriorityQueue<>((a, b) -> Integer.compare(a.getValue(), b.getValue()));
        for (Map.Entry<Integer, Integer> e : frekuensi.entrySet()) {
            heap.offer(e);
            if (heap.size() > k) heap.poll();
        }
        int[] hasil = new int[heap.size()];
        for (int i = hasil.length - 1; i >= 0; i--) hasil[i] = heap.poll().getKey();
        return hasil;
    }

    /** Min-heap ukuran k — Kth Largest Element in an Array (215). O(n log k). */
    public static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : nums) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();
        }
        return heap.peek();
    }

    /** Binary search — Search in Rotated Sorted Array (33). O(log n). */
    public static int search(int[] nums, int target) {
        int lo = 0;
        int hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2; // bukan (lo + hi) / 2: hindari overflow
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) { // separuh kiri terurut
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else { // separuh kanan terurut
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    /** Binary search pada jawaban — Koko Eating Bananas (875). O(n log max). */
    public static int minEatingSpeed(int[] piles, int h) {
        int lo = 1;
        int hi = 0;
        for (int p : piles) hi = Math.max(hi, p);
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long jam = 0;
            for (int p : piles) jam += (p - 1) / mid + 1; // ceil(p / mid) tanpa overflow (p >= 1)
            if (jam <= h) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    /** BFS grid — Number of Islands (200). O(baris x kolom); BFS tidak memicu StackOverflowError. */
    public static int numIslands(char[][] grid) {
        int baris = grid.length;
        int kolom = grid[0].length;
        boolean[][] dikunjungi = new boolean[baris][kolom];
        int[][] arah = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int pulau = 0;
        for (int r = 0; r < baris; r++) {
            for (int c = 0; c < kolom; c++) {
                if (grid[r][c] != '1' || dikunjungi[r][c]) continue;
                pulau++;
                Deque<int[]> antrean = new ArrayDeque<>();
                antrean.add(new int[] {r, c});
                dikunjungi[r][c] = true;
                while (!antrean.isEmpty()) {
                    int[] sel = antrean.poll();
                    for (int[] d : arah) {
                        int nr = sel[0] + d[0];
                        int nc = sel[1] + d[1];
                        if (nr >= 0 && nr < baris && nc >= 0 && nc < kolom
                                && grid[nr][nc] == '1' && !dikunjungi[nr][nc]) {
                            dikunjungi[nr][nc] = true;
                            antrean.add(new int[] {nr, nc});
                        }
                    }
                }
            }
        }
        return pulau;
    }

    /** Topological sort (Kahn) — Course Schedule (207): false bila ada siklus. O(V + E). */
    public static boolean canFinish(int n, int[][] prasyarat) {
        List<List<Integer>> graf = new ArrayList<>();
        for (int i = 0; i < n; i++) graf.add(new ArrayList<>());
        int[] derajatMasuk = new int[n];
        for (int[] p : prasyarat) {
            graf.get(p[1]).add(p[0]); // p[1] harus selesai sebelum p[0]
            derajatMasuk[p[0]]++;
        }
        Deque<Integer> antrean = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (derajatMasuk[i] == 0) antrean.add(i);
        }
        int selesai = 0;
        while (!antrean.isEmpty()) {
            int u = antrean.poll();
            selesai++;
            for (int v : graf.get(u)) {
                if (--derajatMasuk[v] == 0) antrean.add(v);
            }
        }
        return selesai == n;
    }

    /** DP — Coin Change (322). O(amount x koin). */
    public static int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1); // "tak hingga" yang aman dari overflow saat + 1
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int c : coins) {
                if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    /** DP — House Robber (198). O(n), memori O(1). */
    public static int rob(int[] nums) {
        int ambil = 0;
        int lewati = 0;
        for (int x : nums) {
            int ambilBaru = lewati + x;
            lewati = Math.max(lewati, ambil);
            ambil = ambilBaru;
        }
        return Math.max(ambil, lewati);
    }

    /** DP + binary search — Longest Increasing Subsequence (300). O(n log n). */
    public static int lengthOfLIS(int[] nums) {
        int[] ekor = new int[nums.length]; // ekor[i] = ekor terkecil subsequence naik sepanjang i + 1
        int panjang = 0;
        for (int x : nums) {
            int i = Arrays.binarySearch(ekor, 0, panjang, x);
            if (i < 0) i = -(i + 1);
            ekor[i] = x;
            if (i == panjang) panjang++;
        }
        return panjang;
    }
}`),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/pola/UnionFind.java', `package id.playbook.hackerrank.pola;

/** Union-Find: path halving + union by size, hampir O(1) per operasi (amortized alpha(n)). Java 8 kompatibel. */
public final class UnionFind {

    private final int[] induk;
    private final int[] ukuran;
    private int komponen;

    public UnionFind(int n) {
        induk = new int[n];
        ukuran = new int[n];
        komponen = n;
        for (int i = 0; i < n; i++) {
            induk[i] = i;
            ukuran[i] = 1;
        }
    }

    public int cari(int x) {
        while (induk[x] != x) {
            induk[x] = induk[induk[x]]; // path halving: pohon makin pendek setiap dicari
            x = induk[x];
        }
        return x;
    }

    /** @return false bila a dan b sudah satu komponen (berguna untuk deteksi siklus). */
    public boolean gabung(int a, int b) {
        int ra = cari(a);
        int rb = cari(b);
        if (ra == rb) return false;
        if (ukuran[ra] < ukuran[rb]) {
            int t = ra;
            ra = rb;
            rb = t;
        }
        induk[rb] = ra; // pohon kecil digantung ke pohon besar
        ukuran[ra] += ukuran[rb];
        komponen--;
        return true;
    }

    public boolean terhubung(int a, int b) {
        return cari(a) == cari(b);
    }

    public int jumlahKomponen() {
        return komponen;
    }
}`),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/pola/LruCache.java', `package id.playbook.hackerrank.pola;

import java.util.HashMap;
import java.util.Map;

/** LRU Cache (LeetCode 146): HashMap + doubly linked list dengan sentinel, get/put O(1). Java 8 kompatibel. */
public final class LruCache {

    private static final class Node {
        final int key;
        int value;
        Node prev;
        Node next;

        Node(int key, int value) {
            this.key = key;
            this.value = value;
        }
    }

    private final int kapasitas;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0); // head.next = paling baru dipakai
    private final Node tail = new Node(0, 0); // tail.prev = paling lama dipakai (dibuang duluan)

    public LruCache(int kapasitas) {
        this.kapasitas = kapasitas;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        lepas(n);
        sisipDepan(n);
        return n.value;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) {
            n.value = value;
            lepas(n);
            sisipDepan(n);
            return;
        }
        if (map.size() == kapasitas) {
            Node lama = tail.prev;
            lepas(lama);
            map.remove(lama.key);
        }
        n = new Node(key, value);
        map.put(key, n);
        sisipDepan(n);
    }

    private void lepas(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void sisipDepan(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
}`),
    paragraph('Versi ringkas memakai `LinkedHashMap` urut akses. Lebih pendek, tetapi tanyakan dulu apakah boleh dipakai: sebagian interviewer justru ingin melihat implementasi manual di atas.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/pola/LruCacheRingkas.java', `package id.playbook.hackerrank.pola;

import java.util.LinkedHashMap;
import java.util.Map;

/** Versi ringkas: LinkedHashMap urut akses. Di interview, tanyakan dulu apakah boleh memakai ini. */
public final class LruCacheRingkas<K, V> extends LinkedHashMap<K, V> {

    private final int kapasitas;

    public LruCacheRingkas(int kapasitas) {
        super(16, 0.75f, true); // accessOrder = true: get() memindahkan entri ke posisi paling baru
        this.kapasitas = kapasitas;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > kapasitas;
    }
}`),
    paragraph('Token bucket (rencana belajar 1 minggu meminta menulisnya sendiri). Token disimpan sebagai kredit nanodetik bilangan bulat, jadi tidak ada galat floating point, dan jam disuntikkan supaya bisa diuji tanpa `sleep`. `TokenBucketTest` membuktikan burst sampai kapasitas, pengisian 1 token per 200 ms, batas kapasitas setelah diam satu jam, nilai `Retry-After`, dan keamanan di 8 thread.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/ratelimit/TokenBucket.java', `package id.playbook.hackerrank.ratelimit;

import java.util.function.LongSupplier;

/**
 * Token bucket: kapasitas = burst maksimum, laju isi = rata-rata request per detik.
 * Token disimpan sebagai "kredit" dalam nanodetik (bilangan bulat), jadi tidak ada galat floating point.
 * Jam disuntikkan (System::nanoTime di produksi) supaya bisa diuji tanpa sleep.
 */
public final class TokenBucket {

    private final long kapasitas;
    private final long nanoPerToken;
    private final LongSupplier jamNano;
    private long kredit;   // token tersedia = kredit / nanoPerToken
    private long terakhir;

    public TokenBucket(long kapasitas, long tokenPerDetik, LongSupplier jamNano) {
        if (kapasitas <= 0 || tokenPerDetik <= 0 || tokenPerDetik > 1_000_000_000L) {
            throw new IllegalArgumentException("kapasitas dan laju harus positif");
        }
        this.kapasitas = kapasitas;
        this.nanoPerToken = 1_000_000_000L / tokenPerDetik;
        this.jamNano = jamNano;
        this.kredit = kapasitas * nanoPerToken; // mulai penuh: burst langsung tersedia
        this.terakhir = jamNano.getAsLong();
    }

    /** true = request boleh lewat; false = tolak dengan 429. */
    public synchronized boolean coba() {
        isiUlang();
        if (kredit < nanoPerToken) return false;
        kredit -= nanoPerToken;
        return true;
    }

    /** Nilai untuk header Retry-After: milidetik sampai satu token tersedia (dibulatkan ke atas). */
    public synchronized long msSampaiTokenBerikutnya() {
        isiUlang();
        long kurang = nanoPerToken - kredit;
        return kurang <= 0 ? 0 : (kurang + 999_999) / 1_000_000;
    }

    private void isiUlang() {
        long sekarang = jamNano.getAsLong();
        long selisih = sekarang - terakhir; // nanoTime hanya bermakna sebagai selisih
        terakhir = sekarang;
        kredit = Math.min(kapasitas * nanoPerToken, kredit + selisih);
    }
}`),
    pendalaman(['Big-O & Analisis Kompleksitas', '#java.dsa-big-o-kompleksitas'], ['Binary Search sebagai Pola', '#java.dsa-binary-search-pattern'], ['Algoritma Graf', '#java.dsa-graph-algorithms'], ['Dynamic Programming', '#java.dynamic-programming']),
    heading('Cek pemahaman'),
    caraLatihan,
    {
      type: 'qa',
      items: [
        pg('HRD-COD-01', 'n ≤ 10⁵ di Java (batas 4 detik). Solusi O(n²) kamu lulus semua sample test. Apa yang paling mungkin terjadi pada test tersembunyi?',
          ['Lulus semua, karena sample test sudah mewakili', 'Timeout: ±10¹⁰ operasi jauh di atas ±4 × 10⁸', 'Wrong answer, karena hasil berbeda untuk n besar', 'Memory limit exceeded karena array 10⁵ elemen'], 'B',
          'Sample test biasanya kecil; test tersembunyi memakai n maksimum. Untuk n = 10⁵ targetkan O(n log n).'),
        pg('HRD-COD-02', 'DFS rekursif untuk menghitung pulau di grid 1000 × 1000 yang hampir seluruhnya daratan gagal dengan runtime error. Penyebab paling mungkin?',
          ['Overflow `int` saat menghitung jumlah pulau di grid', '`StackOverflowError`: kedalaman rekursi bisa mencapai ±10⁶', '`HashMap` visited penuh karena melebihi kapasitas default', 'Timeout karena DFS mengunjungi sel yang sama berkali-kali di grid'], 'B',
          'Ganti dengan BFS (antrean) atau DFS dengan stack eksplisit, seperti `numIslands` di template.'),
        pg('HRD-COD-03', 'Input berisi 10⁶ bilangan dan solusi O(n) kamu timeout di Java. Apa yang pertama dicek?',
          ['Ganti algoritma ke O(log n), karena O(n) memang terlalu lambat untuk 10⁶ bilangan di Java', 'Cara baca/tulis: ganti `Scanner` dengan `BufferedReader` + `StringTokenizer`, dan cetak sekali lewat `StringBuilder`', 'Tambah memori heap lewat `-Xmx`, karena timeout di Java biasanya disebabkan garbage collector', 'Ganti bahasa ke Python, karena interpreter-nya lebih cepat membaca input besar daripada JVM'], 'B',
          'Untuk input besar, I/O sering lebih mahal daripada algoritmanya.'),
        pg('HRD-COD-04', 'Menjumlahkan 10⁵ nominal yang masing-masing ≤ 10⁹ ke variabel `int`. Apa yang terjadi?',
          ['Aman, karena 10⁵ × 10⁹ masih muat di `int` 32-bit', 'Bisa overflow: totalnya bisa ±10¹⁴, jauh di atas 2.147.483.647; pakai `long`', 'Compile error, karena compiler mendeteksi kemungkinan overflow', 'Otomatis dipromosikan menjadi `long` saat nilainya melewati batas `int` 32-bit'], 'B',
          'Java tidak memberi peringatan saat overflow; hasilnya diam-diam salah.'),
        pg('HRD-COD-05', 'Di Koko Eating Bananas, `jam += (p + mid - 1) / mid` gagal untuk tumpukan berukuran 10⁹. Mengapa?',
          ['Pembagian bulat membuang sisa sehingga hasilnya kurang satu', '`p + mid - 1` bisa melewati batas `int` sebelum dibagi', 'Binary search bergerak ke arah yang salah untuk nilai besar', 'Harus memakai `double` karena pembagian bulat tidak presisi'], 'B',
          '`(p - 1) / mid + 1` menghitung pembagian ke atas yang sama tanpa melewati batas (untuk p ≥ 1). Kasus ini ada di `PolaTest`.'),
        pg('HRD-COD-06', 'Output program kamu benar secara isi, tetapi test gagal. Contoh output soal: `alice(30000), bob(100)`; output kamu: `alice(30000),bob(100) `. Masalahnya?',
          ['Algoritma salah, karena urutan nama tidak sesuai contoh soal', 'Format: pemisah harus ", " persis dan tidak boleh ada spasi di akhir', 'Encoding karakter output berbeda dengan yang diharapkan checker', 'Timeout, karena output dicetak terlalu lambat dengan `System.out.print`'], 'B',
          'Checker membandingkan output karakter demi karakter (kadang mentoleransi spasi di akhir, tetapi jangan bergantung pada itu). `StringJoiner(", ")` mencegah koma/spasi berlebih.'),
      ],
    },
  ],
};

/* ───────────── 8. Wallet Phase 1 → 2 ───────────── */

const wallet: ModulHR = {
  id: 'hr-dana-wallet',
  title: 'Coding Bertahap: Layanan Wallet Phase 1 → Phase 2 (+ Versi Cepat)',
  summary: 'Soal wallet bertahap, solusi Java dasarnya diuji ulang dengan 4 kasus golden, keputusan desain idempotency, temuan performa (TOP yang mengurutkan ulang 18–26× lebih lambat), versi cepat dengan TreeSet, dan versi Python dengan kasus uji yang sama.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '120 menit',
  level: 'Hard',
  blocks: [
    paragraph('Soal ini meniru format coding bertahap: Phase 1 membangun layanan dasar, Phase 2 menambah aturan tanpa merusak Phase 1. Kerjakan dulu sendiri dengan timer **60 menit** sebelum membaca solusinya.'),
    heading('Soal'),
    table(['Perintah', 'Output', 'Phase'], [
      ['`CREATE user`', '`OK`, atau `ERROR user exists`', '1'],
      ['`TOPUP user amount`', 'saldo baru, atau error (user tidak ada, nominal ≤ 0)', '1'],
      ['`TRANSFER txId from to amount`', '`OK`, atau error jika user tidak ada, akun sama, nominal ≤ 0, atau saldo kurang', '1'],
      ['`BALANCE user`', 'saldo', '1'],
      ['`TRANSFER` dengan `txId` yang pernah diproses', 'Detail sama: hasil pertama tanpa memproses ulang. Detail berbeda: `ERROR inconsistent request`', '2'],
      ['`TOP n`', 'n user dengan total transfer keluar terbesar, format `nama(total)` dipisah `, `; jika seri, urutkan berdasarkan nama; `EMPTY` bila belum ada', '2'],
    ]),
    paragraph('Satu perintah per baris, satu baris hasil per perintah. Input yang tidak bisa diparse menghasilkan `ERROR invalid input`, perintah tak dikenal `ERROR unknown command`.'),
    heading('Strategi desain'),
    ul(
      '**Pisahkan parsing dari aturan bisnis.** `main` hanya membaca baris dan memanggil method; aturan ada di kelas `Wallet`. Perintah baru cukup menambah satu `case` dan satu method.',
      '**Urutan validasi eksplisit** di satu method (`doTransfer`), karena urutan pesan error ikut dinilai.',
      '**Phase 2 membungkus, tidak menulis ulang.** Idempotency adalah lapisan di luar `doTransfer`; logika Phase 1 tidak disentuh.',
      '**Uang memakai `long`**, bukan `double`. Pengurutan memakai `Long.compare`, bukan `==` (ingat jebakan cache `Integer`).',
      'Output dikumpulkan di `StringBuilder` lalu dicetak sekali, cepat untuk input besar.',
    ),
    heading('Solusi dasar (diuji ulang)'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/wallet/Solution.java', `package id.playbook.hackerrank.wallet; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;

public class Solution {

    static class Wallet {
        // Phase 1: state inti
        private final Map<String, Long> balances = new HashMap<>();
        // Phase 2: state tambahan, logika Phase 1 tidak diubah
        private final Map<String, String> txRequest = new HashMap<>(); // txId -> detail request
        private final Map<String, String> txResult = new HashMap<>();  // txId -> hasil pertama
        private final Map<String, Long> totalOut = new HashMap<>();    // user -> total transfer keluar

        String create(String user) {
            if (balances.containsKey(user)) return "ERROR user exists";
            balances.put(user, 0L);
            return "OK";
        }

        String topUp(String user, long amount) {
            if (!balances.containsKey(user)) return "ERROR user not found";
            if (amount <= 0) return "ERROR invalid amount";
            long newBalance = balances.merge(user, amount, Long::sum);
            return String.valueOf(newBalance);
        }

        String balance(String user) {
            Long b = balances.get(user);
            if (b == null) return "ERROR user not found";
            return String.valueOf(b);
        }

        // Phase 2: pembungkus idempotent di atas transfer Phase 1
        String transfer(String txId, String from, String to, long amount) {
            String request = from + "|" + to + "|" + amount;
            String previous = txRequest.get(txId);
            if (previous != null) {
                if (previous.equals(request)) return txResult.get(txId);
                return "ERROR inconsistent request";
            }
            String result = doTransfer(from, to, amount);
            txRequest.put(txId, request);
            txResult.put(txId, result);
            if (result.equals("OK")) {
                totalOut.merge(from, amount, Long::sum);
            }
            return result;
        }

        // Phase 1: aturan transfer, urutan validasi jelas
        private String doTransfer(String from, String to, long amount) {
            boolean known = balances.containsKey(from) && balances.containsKey(to);
            if (!known) return "ERROR user not found";
            if (from.equals(to)) return "ERROR same account";
            if (amount <= 0) return "ERROR invalid amount";
            if (balances.get(from) < amount) return "ERROR insufficient balance";
            balances.merge(from, -amount, Long::sum);
            balances.merge(to, amount, Long::sum);
            return "OK";
        }

        // Phase 2: n user dengan transfer keluar terbesar, seri -> nama
        String top(int n) {
            List<Map.Entry<String, Long>> list = new ArrayList<>(totalOut.entrySet());
            list.sort((a, b) -> {
                int byAmount = Long.compare(b.getValue(), a.getValue());
                if (byAmount != 0) return byAmount;
                return a.getKey().compareTo(b.getKey());
            });
            if (list.isEmpty() || n <= 0) return "EMPTY";
            StringJoiner sj = new StringJoiner(", ");
            for (int i = 0; i < Math.min(n, list.size()); i++) {
                Map.Entry<String, Long> e = list.get(i);
                sj.add(e.getKey() + "(" + e.getValue() + ")");
            }
            return sj.toString();
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Wallet w = new Wallet();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            line = line.trim();
            if (line.isEmpty()) continue;
            String[] p = line.split("\\\\s+");
            String res;
            try {
                switch (p[0]) {
                    case "CREATE":
                        res = w.create(p[1]);
                        break;
                    case "TOPUP":
                        res = w.topUp(p[1], Long.parseLong(p[2]));
                        break;
                    case "TRANSFER":
                        res = w.transfer(p[1], p[2], p[3], Long.parseLong(p[4]));
                        break;
                    case "BALANCE":
                        res = w.balance(p[1]);
                        break;
                    case "TOP":
                        res = w.top(Integer.parseInt(p[1]));
                        break;
                    default:
                        res = "ERROR unknown command";
                }
            } catch (RuntimeException e) {
                res = "ERROR invalid input";
            }
            out.append(res).append('\\n');
        }
        System.out.print(out);
    }
}`),
    callout('tip', 'Saat menempel ke HackerRank', 'Hapus baris `package`. Jika HackerRank memberi stub fungsi (mis. `processCommands(List<String> commands)`), isi fungsinya saja dan jangan ubah kode pembaca input.'),
    heading('Kasus uji'),
    terverifikasi('`WalletTest` menjalankan `main` dengan stdin/stdout untuk 4 kasus golden di `labs/hackerrank-dana/kasus/wallet`, untuk versi dasar dan versi cepat. `test_golden.py` menjalankan kasus yang sama untuk versi Python. Semua lulus.'),
    table(['Kasus', 'Yang diuji'], [
      ['`01-contoh-pdf`', 'Contoh dari soal: retry dengan detail sama, detail berbeda, saldo kurang, TOP'],
      ['`02-validasi`', 'User ganda, user tidak ada, nominal 0 dan negatif, input bukan angka, argumen kurang, akun sama, perintah tak dikenal, baris kosong dan berisi spasi'],
      ['`03-idempotensi-gagal`', 'Transfer gagal karena saldo kurang lalu di-retry setelah top up (lihat keputusan desain di bawah)'],
      ['`04-top-seri`', 'TOP sebelum ada transfer, seri diurutkan nama, n lebih besar dari jumlah user, `TOP 0`'],
    ]),
    teks('kasus/wallet/01-contoh-pdf.in', `CREATE alice
CREATE bob
TOPUP alice 100000
TRANSFER tx1 alice bob 30000
TRANSFER tx1 alice bob 30000
TRANSFER tx1 alice bob 50000
TRANSFER tx2 bob alice 50000
BALANCE alice
BALANCE bob
TOP 2`),
    teks('kasus/wallet/01-contoh-pdf.out', `OK
OK
100000
OK
OK
ERROR inconsistent request
ERROR insufficient balance
70000
30000
alice(30000)`),
    heading('Keputusan desain: hasil gagal ikut disimpan'),
    teks('kasus/wallet/03-idempotensi-gagal.in', `CREATE alice
CREATE bob
TRANSFER tx9 alice bob 500
TOPUP alice 1000
TRANSFER tx9 alice bob 500
TRANSFER tx10 alice bob 500
BALANCE alice
BALANCE bob
TRANSFER tx9 alice bob 700`),
    teks('kasus/wallet/03-idempotensi-gagal.out', `OK
OK
ERROR insufficient balance
1000
ERROR insufficient balance
OK
500
500
ERROR inconsistent request`),
    paragraph('`tx9` gagal karena saldo kurang. Setelah top up, `tx9` dengan detail yang sama **tetap** gagal, karena hasil pertama yang dikembalikan; transfer baru butuh ID baru (`tx10`). Ini sesuai bunyi soal ("mengembalikan hasil pertama tanpa memproses ulang") dan sejalan dengan API pembayaran seperti DANA: request ulang dengan ID yang sama mendapat respons yang sama.'),
    callout('warn', 'Kalau soal Phase 2 berkata lain', 'Sebagian sistem hanya menyimpan hasil **sukses**, sehingga ID yang gagal boleh dicoba lagi. Kalau itu yang diminta, ubah satu baris: simpan `txRequest`/`txResult` hanya bila `result.equals("OK")`. Bacalah contoh input/output Phase 2 dengan teliti untuk menentukan perilaku mana yang diharapkan.'),
    heading('Phase 2 dan performa: temuan saat menguji'),
    paragraph('Solusi di atas benar untuk semua kasus fungsional, tetapi `top()` mengurutkan ulang semua user di **setiap** panggilan: O(k log k) per `TOP`. Pada uji performa lab:'),
    table(['Input (dijalankan di proses yang sama)', 'Versi dasar', 'Versi cepat'], [
      ['1.000 user, 16.000 baris, separuhnya `TOP`', '14,5 detik (run kedua: 27,0)', '0,8 detik (run kedua: 1,0) — 18–26× lebih cepat'],
      ['200 ribu perintah campuran (`TOP` tiap 50 baris)', '4,8 detik (run kedua: 10,0)', '2,4 detik (run kedua: 3,8)'],
    ]),
    paragraph('Run kedua berjalan bersamaan dengan uji lain di mesin yang sama, sehingga semua angkanya lebih besar. Yang konsisten adalah rasionya.'),
    paragraph('Profil Java Flight Recorder versi dasar pada input 200 ribu perintah campuran: dari 1.041 sampel di thread solusi, **53%** berada di dalam `top()` (pengurutan ulang dengan `TimSort`) dan **21%** di `String.split("\\\\s+")`, yang meng-compile regex di setiap baris. Angka absolut berasal dari laptop uji yang lambat (i7-1255U, mode Balanced) dan akan lebih kecil di server HackerRank, tetapi rasionya tetap: bila jumlah `TOP` dan user membesar, versi sort-ulang yang pertama kali melewati batas waktu.'),
    paragraph('Versi cepat mengganti `Map totalOut` + sort dengan peringkat yang **selalu terurut** (`TreeSet` dengan comparator nilai-lalu-nama): tambah O(log k), `TOP n` O(n). Parsing memakai `StringTokenizer`. Aturan dan output identik, dibuktikan oleh kasus golden yang sama dan perbandingan pada 20.000 perintah acak dengan banyak nilai seri.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/wallet/cepat/Solution.java', `package id.playbook.hackerrank.wallet.cepat; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;

/** Versi cepat: aturan dan output identik, tetapi TOP tidak mengurutkan ulang dan parsing tanpa regex. */
public class Solution {

    /** Peringkat transfer keluar yang selalu terurut: tambah O(log k), top(n) O(n). */
    static final class Peringkat {
        private final Map<String, Long> total = new HashMap<>();
        private final TreeSet<String> urut = new TreeSet<>((a, b) -> {
            int c = Long.compare(total.get(b), total.get(a)); // terbesar dulu
            return c != 0 ? c : a.compareTo(b);               // seri -> nama
        });

        void tambah(String user, long amount) {
            Long lama = total.get(user);
            if (lama != null) urut.remove(user); // WAJIB sebelum nilai berubah: comparator membaca map ini
            total.put(user, (lama == null ? 0L : lama) + amount);
            urut.add(user);
        }

        String top(int n) {
            if (urut.isEmpty() || n <= 0) return "EMPTY";
            StringJoiner sj = new StringJoiner(", ");
            Iterator<String> it = urut.iterator();
            for (int i = 0; i < n && it.hasNext(); i++) {
                String user = it.next();
                sj.add(user + "(" + total.get(user) + ")");
            }
            return sj.toString();
        }
    }

    static class Wallet {
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, String> txRequest = new HashMap<>();
        private final Map<String, String> txResult = new HashMap<>();
        private final Peringkat peringkat = new Peringkat(); // pengganti Map totalOut + sort

        String create(String user) {
            if (balances.containsKey(user)) return "ERROR user exists";
            balances.put(user, 0L);
            return "OK";
        }

        String topUp(String user, long amount) {
            if (!balances.containsKey(user)) return "ERROR user not found";
            if (amount <= 0) return "ERROR invalid amount";
            return String.valueOf(balances.merge(user, amount, Long::sum));
        }

        String balance(String user) {
            Long b = balances.get(user);
            return b == null ? "ERROR user not found" : String.valueOf(b);
        }

        String transfer(String txId, String from, String to, long amount) {
            String request = from + "|" + to + "|" + amount;
            String previous = txRequest.get(txId);
            if (previous != null) {
                return previous.equals(request) ? txResult.get(txId) : "ERROR inconsistent request";
            }
            String result = doTransfer(from, to, amount);
            txRequest.put(txId, request);
            txResult.put(txId, result);
            if (result.equals("OK")) peringkat.tambah(from, amount);
            return result;
        }

        private String doTransfer(String from, String to, long amount) {
            if (!balances.containsKey(from) || !balances.containsKey(to)) return "ERROR user not found";
            if (from.equals(to)) return "ERROR same account";
            if (amount <= 0) return "ERROR invalid amount";
            if (balances.get(from) < amount) return "ERROR insufficient balance";
            balances.merge(from, -amount, Long::sum);
            balances.merge(to, amount, Long::sum);
            return "OK";
        }

        String top(int n) {
            return peringkat.top(n);
        }
    }

    /** Pisah per spasi/tab tanpa regex: line.split("\\\\s+") meng-compile regex di setiap baris. */
    static String[] pisah(String line) {
        StringTokenizer st = new StringTokenizer(line);
        String[] p = new String[st.countTokens()];
        for (int i = 0; i < p.length; i++) p[i] = st.nextToken();
        return p;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Wallet w = new Wallet();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            String[] p = pisah(line);
            if (p.length == 0) continue;
            String res;
            try {
                switch (p[0]) {
                    case "CREATE":
                        res = w.create(p[1]);
                        break;
                    case "TOPUP":
                        res = w.topUp(p[1], Long.parseLong(p[2]));
                        break;
                    case "TRANSFER":
                        res = w.transfer(p[1], p[2], p[3], Long.parseLong(p[4]));
                        break;
                    case "BALANCE":
                        res = w.balance(p[1]);
                        break;
                    case "TOP":
                        res = w.top(Integer.parseInt(p[1]));
                        break;
                    default:
                        res = "ERROR unknown command";
                }
            } catch (RuntimeException e) {
                res = "ERROR invalid input";
            }
            out.append(res).append('\\n');
        }
        System.out.print(out);
    }
}`),
    callout('warn', 'Jebakan TreeSet dengan comparator yang membaca data lain', 'Comparator di atas membaca `total` dari map. Jika nilai di map diubah **sebelum** elemen dihapus dari `TreeSet`, pencarian berjalan ke cabang yang salah: `remove` gagal diam-diam dan elemen tercatat dua kali. Test `jebakanNilaiDiubahSebelumDihapusDariTreeSetMembuatDataKembar` memperagakannya (ukuran set menjadi 3 dengan "ani" dua kali). Urutan yang benar: hapus → ubah nilai → tambah lagi.'),
    heading('Versi Python'),
    paragraph('Aturan dan urutan validasi sama persis, dan diuji dengan kasus golden yang sama. Bedanya: `int` Python tidak pernah overflow (nilai 10³⁰ diterima, sedangkan Java menolak dengan `ERROR invalid input`). Di laptop uji, 200 ribu perintah butuh ±4,5 detik saat mesin tidak sibuk, tetapi sampai 14,5 detik saat mesin menjalankan pekerjaan lain; batas Python di HackerRank 10 detik, jadi tetap pilih algoritma yang efisien.'),
    code('labs/hackerrank-dana/python/wallet.py', `"""Soal wallet Phase 1 -> Phase 2 dalam Python (aturan dan urutan validasi sama dengan versi Java)."""
import sys


class Wallet:
    def __init__(self):
        self.balances = {}   # Phase 1: state inti
        self.tx_request = {}  # Phase 2: txId -> detail request pertama
        self.tx_result = {}   # Phase 2: txId -> hasil pertama
        self.total_out = {}   # Phase 2: user -> total transfer keluar

    def create(self, user):
        if user in self.balances:
            return "ERROR user exists"
        self.balances[user] = 0
        return "OK"

    def top_up(self, user, amount):
        if user not in self.balances:
            return "ERROR user not found"
        if amount <= 0:
            return "ERROR invalid amount"
        self.balances[user] += amount
        return str(self.balances[user])

    def balance(self, user):
        if user not in self.balances:
            return "ERROR user not found"
        return str(self.balances[user])

    # Phase 2: pembungkus idempotent di atas transfer Phase 1
    def transfer(self, tx_id, src, dst, amount):
        request = (src, dst, amount)
        if tx_id in self.tx_request:
            if self.tx_request[tx_id] == request:
                return self.tx_result[tx_id]
            return "ERROR inconsistent request"
        result = self._do_transfer(src, dst, amount)
        self.tx_request[tx_id] = request
        self.tx_result[tx_id] = result
        if result == "OK":
            self.total_out[src] = self.total_out.get(src, 0) + amount
        return result

    # Phase 1: aturan transfer, urutan validasi jelas
    def _do_transfer(self, src, dst, amount):
        if src not in self.balances or dst not in self.balances:
            return "ERROR user not found"
        if src == dst:
            return "ERROR same account"
        if amount <= 0:
            return "ERROR invalid amount"
        if self.balances[src] < amount:
            return "ERROR insufficient balance"
        self.balances[src] -= amount
        self.balances[dst] += amount
        return "OK"

    # Phase 2: n user dengan transfer keluar terbesar, seri -> nama
    def top(self, n):
        if not self.total_out or n <= 0:
            return "EMPTY"
        urut = sorted(self.total_out.items(), key=lambda kv: (-kv[1], kv[0]))
        return ", ".join(f"{user}({total})" for user, total in urut[:n])


def proses(lines):
    w = Wallet()
    out = []
    for line in lines:
        p = line.split()
        if not p:
            continue
        try:
            cmd = p[0]
            if cmd == "CREATE":
                res = w.create(p[1])
            elif cmd == "TOPUP":
                res = w.top_up(p[1], int(p[2]))
            elif cmd == "TRANSFER":
                res = w.transfer(p[1], p[2], p[3], int(p[4]))
            elif cmd == "BALANCE":
                res = w.balance(p[1])
            elif cmd == "TOP":
                res = w.top(int(p[1]))
            else:
                res = "ERROR unknown command"
        except (IndexError, ValueError):
            res = "ERROR invalid input"
        out.append(res)
    return out


if __name__ == "__main__":
    sys.stdout.write("".join(r + "\\n" for r in proses(sys.stdin)))`, 'python'),
    heading('Latihan lanjutan (Phase 3 buatan sendiri)'),
    { type: 'checklist', id: 'hrd-wallet-phase3', items: [
      'Tambah `HISTORY user n`: n transaksi terakhir user (masuk dan keluar), terbaru dulu.',
      'Tambah `REVERSAL txId`: batalkan transfer yang sukses dengan mengembalikan dana; reversal kedua untuk txId yang sama mengembalikan hasil pertama.',
      'Tambah biaya transfer per metode (Strategy): `TRANSFER` ke bank lain dikenai biaya tetap, ke sesama user gratis.',
      'Tambah limit transfer harian per user; perintah `DAY` memajukan hari.',
      'Tulis kasus golden sendiri untuk setiap aturan baru sebelum menulis kodenya.',
    ] },
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-WAL-01', 'Mengapa idempotency di Phase 2 dibuat sebagai pembungkus di luar `doTransfer`, bukan disisipkan ke dalamnya?',
          ['Supaya eksekusi lebih cepat karena pembungkus dijalankan oleh JIT lebih dulu', 'Supaya aturan Phase 1 tidak disentuh (Open/Closed) dan risiko merusak test Phase 1 kecil', 'Karena Java mewajibkan logika baru ditulis di class terpisah dari method lama', 'Supaya output lebih pendek dan jumlah baris kode yang dinilai penilai menjadi lebih sedikit'], 'B',
          'Phase 2 sering dinilai juga dengan test Phase 1; membungkus menjaga perilaku lama tetap utuh.'),
        pg('HRD-WAL-02', 'Phase 2 meminta: "ID transaksi yang gagal boleh dicoba lagi". Perubahan minimal pada solusi?',
          ['Hapus semua map Phase 2 dan cek ulang dari daftar mutasi', 'Simpan `txRequest`/`txResult` hanya bila hasilnya `OK`', 'Ganti `HashMap` dengan `TreeMap` agar ID gagal terurut di akhir', 'Tidak perlu perubahan, karena ID gagal otomatis dihapus dari map'], 'B',
          'Hasil gagal tidak disimpan, jadi ID yang sama diproses ulang pada percobaan berikutnya.'),
        pg('HRD-WAL-03', 'Mengapa urutan "hapus → ubah nilai → tambah" wajib pada `TreeSet` peringkat?',
          ['Supaya lebih cepat, karena menambah elemen baru lebih murah daripada memperbarui elemen lama', 'Comparator membaca nilai dari map; bila nilai berubah dulu, `remove` mencari di posisi yang salah dan elemen menjadi ganda', 'Karena `TreeSet` tidak punya method update, sehingga satu-satunya cara adalah membuat set baru', 'Supaya thread-safe, karena `TreeSet` hanya aman diakses bersamaan bila elemen dihapus dulu'], 'B',
          'Struktur terurut mengandalkan nilai pembanding yang tidak berubah selama elemen ada di dalamnya.'),
        pg('HRD-WAL-04', 'Mengapa pengurutan memakai `Long.compare(b.getValue(), a.getValue())`, bukan `b.getValue() == a.getValue()` untuk mendeteksi seri?',
          ['Sama saja, karena autoboxing selalu membandingkan nilai `long` di balik `Long`', '`==` pada `Long` membandingkan referensi; nilai di luar −128..127 yang sama bisa dianggap berbeda', '`Long.compare` lebih cepat karena tidak membuat objek baru saat membandingkan', '`==` tidak bisa dipakai di dalam lambda comparator karena aturan compiler Java'], 'B',
          'Jebakan yang sama dengan cache `Integer` di Section 4 (soal HRD-PRG-10).'),
        pg('HRD-WAL-05', 'Constraints Phase 2: 10⁵ user dan 10⁵ perintah `TOP`. Pendekatan yang tepat untuk `TOP`?',
          ['Urutkan semua user setiap `TOP`', 'Struktur yang selalu terurut (mis. `TreeSet`), diperbarui O(log k) setiap transfer', 'Simpan output `TOP` terakhir dan selalu kembalikan itu', 'Pakai `HashMap` saja'], 'B',
          'Mengurutkan ulang menjadi ±10⁵ × 10⁵ log 10⁵ operasi; struktur terurut membuat `TOP n` cukup O(n).'),
      ],
    },
  ],
};

/* ───────────── 9. REST API ───────────── */

const restApi: ModulHR = {
  id: 'hr-dana-rest-api',
  title: 'Coding REST API: Paginasi jsonmock, Parsing Uang & Template Java/Python',
  summary: 'Format respons jsonmock HackerRank (diperiksa langsung), library yang tersedia per bahasa, template Java (Gson) dan Python (requests) yang membaca semua halaman, soal latihan perbankan dengan nominal string "$1,670.57", dan jebakan encoding parameter, angka berupa string, serta status HTTP.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '75 menit',
  level: 'Med',
  blocks: [
    paragraph('Soal REST khas HackerRank meminta fungsi yang memanggil endpoint berhalaman, menggabungkan data dari semua halaman, lalu menghitung sesuatu (jumlah, kelompok, peringkat). Datanya biasanya dari `jsonmock.hackerrank.com`.'),
    heading('Format respons'),
    paragraph('Diperiksa langsung ke jsonmock (27 November 2026): setiap respons berisi `page`, `per_page` (10), `total`, `total_pages`, dan `data`. Dua hal yang sering menjebak: **angka bisa berupa string** (mis. `"team1goals": "2"`), dan nominal di endpoint `transactions` berupa string berformat seperti `"$1,670.57"`.'),
    code('Contoh respons (data fiktif dari lab, format sama dengan jsonmock)', `{
  "page": 1,
  "per_page": 10,
  "total": 11,
  "total_pages": 2,
  "data": [
    {"id": 2, "userId": 1, "userName": "Dewi Lestari", "timestamp": 1764010800000,
     "txnType": "debit", "amount": "$1,146.47", "location": {"id": 2, "city": "Surabaya"}}
  ]
}`, 'json'),
    heading('Library yang tersedia'),
    table(['Bahasa', 'HTTP', 'JSON'], [
      ['Java', '`HttpURLConnection` (standar) atau Apache HttpClient', 'Gson (2.8.5 di Java 8, 2.13.1 di Java 15/17/21), JSON Simple'],
      ['Python 3', '`requests` 2.25.1', '`resp.json()`'],
      ['Node.js', '`axios` 1.4.0, `node-fetch`', '`JSON.parse`'],
      ['Go', '`net/http`', '`encoding/json`'],
    ]),
    heading('Langkah'),
    ol(
      'Panggil halaman 1, baca `total_pages` **dari respons** (jangan ditebak), lalu loop sampai halaman terakhir.',
      'Filter lewat query parameter bila endpoint mendukungnya, dan **encode** nilainya (spasi, `&`, `+`).',
      'Ubah angka berformat string sebelum dihitung; untuk uang pakai `BigDecimal`/`Decimal`, bukan `double`/`float`.',
      'Agregasi, lalu urutkan dengan pemecah seri yang diminta soal.',
      'Kembalikan dalam tipe dan format yang diminta stub (mis. `List<String>`, `int`).',
    ),
    heading('Template Java'),
    paragraph('Template ini memuat dua perbaikan penting: status HTTP diperiksa sebelum body dibaca (respons error tidak diam-diam dibaca sebagai JSON), dan koneksi ditutup. `getAsLong()` Gson tetap bisa membaca angka berbentuk string seperti `"12"`.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/rest/Result.java', `package id.playbook.hackerrank.rest; // hapus baris ini saat menempel ke editor HackerRank

import com.google.gson.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

class Result {

    static JsonObject getJson(String url) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) URI.create(url).toURL().openConnection();
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(10000);
        try {
            int status = conn.getResponseCode();
            if (status != 200) throw new IOException("HTTP " + status + " dari " + url);
            try (Reader r = new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)) {
                return new Gson().fromJson(r, JsonObject.class);
            }
        } finally {
            conn.disconnect();
        }
    }

    // Ambil semua halaman, jumlahkan satu field angka (angka boleh berupa string, mis. "2")
    static long sumAllPages(String baseUrl, String field) throws IOException {
        long sum = 0;
        int page = 1, totalPages = 1;
        while (page <= totalPages) {
            String sep = baseUrl.contains("?") ? "&" : "?";
            JsonObject res = getJson(baseUrl + sep + "page=" + page);
            totalPages = res.get("total_pages").getAsInt();
            for (JsonElement item : res.getAsJsonArray("data")) {
                sum += item.getAsJsonObject().get(field).getAsLong();
            }
            page++;
        }
        return sum;
    }

    // "Real Madrid" -> "Real+Madrid"
    static String param(String value) throws UnsupportedEncodingException {
        return URLEncoder.encode(value, "UTF-8");
    }
}`),
    heading('Soal latihan (data fiktif)'),
    paragraph('Endpoint `GET {base}/api/transactions?userId=..&page=..` berformat seperti jsonmock. (1) Hitung total debit dan kredit seorang nasabah dari semua halaman. (2) Cari kota dengan transaksi terbanyak untuk nasabah itu; bila seri, ambil nama kota terkecil; string kosong bila tidak ada transaksi.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/rest/MutasiNasabah.java', `package id.playbook.hackerrank.rest; // hapus baris ini saat menempel ke editor HackerRank

import com.google.gson.*;
import java.io.*;
import java.math.BigDecimal;
import java.util.*;

/**
 * Soal latihan (data fiktif, format seperti jsonmock): GET {base}/api/transactions?userId=..&page=..
 * data[i] = {id, userId, userName, txnType: "debit"|"credit", amount: "$1,670.57", location: {city}}
 */
class MutasiNasabah {

    /** 1) Total debit dan kredit satu nasabah dari SEMUA halaman. Nominal string -> BigDecimal, bukan double. */
    static BigDecimal[] totalDebitKredit(String baseUrl, int userId) throws IOException {
        BigDecimal debit = BigDecimal.ZERO;
        BigDecimal kredit = BigDecimal.ZERO;
        for (JsonObject tx : semuaData(baseUrl + "/api/transactions?userId=" + userId)) {
            BigDecimal nominal = uang(tx.get("amount").getAsString());
            if ("debit".equals(tx.get("txnType").getAsString())) debit = debit.add(nominal);
            else kredit = kredit.add(nominal);
        }
        return new BigDecimal[] {debit, kredit};
    }

    /** 2) Kota dengan transaksi terbanyak untuk satu nasabah; seri -> nama kota terkecil; "" bila kosong. */
    static String kotaTeratas(String baseUrl, int userId) throws IOException {
        Map<String, Integer> jumlah = new HashMap<>();
        for (JsonObject tx : semuaData(baseUrl + "/api/transactions?userId=" + userId)) {
            String kota = tx.getAsJsonObject("location").get("city").getAsString();
            jumlah.merge(kota, 1, Integer::sum);
        }
        String terbaik = "";
        int maks = 0;
        for (Map.Entry<String, Integer> e : jumlah.entrySet()) {
            int n = e.getValue();
            if (n > maks || (n == maks && e.getKey().compareTo(terbaik) < 0)) {
                terbaik = e.getKey();
                maks = n;
            }
        }
        return terbaik;
    }

    /** Kumpulkan data semua halaman; total_pages dibaca dari respons, bukan ditebak. */
    static List<JsonObject> semuaData(String url) throws IOException {
        List<JsonObject> hasil = new ArrayList<>();
        int page = 1, totalPages = 1;
        while (page <= totalPages) {
            String sep = url.contains("?") ? "&" : "?";
            JsonObject res = Result.getJson(url + sep + "page=" + page);
            totalPages = res.get("total_pages").getAsInt();
            for (JsonElement item : res.getAsJsonArray("data")) hasil.add(item.getAsJsonObject());
            page++;
        }
        return hasil;
    }

    /** "$1,670.57" -> 1670.57 */
    static BigDecimal uang(String teks) {
        return new BigDecimal(teks.replace("$", "").replace(",", ""));
    }
}`),
    heading('Template Python'),
    paragraph('`requests.get(url, params=…)` meng-encode parameter dan menambahkan `page` dengan benar; `raise_for_status()` mengubah 4xx/5xx menjadi exception.'),
    code('labs/hackerrank-dana/python/rest_template.py', `"""Template soal REST API gaya HackerRank (Python 3 di HackerRank menyediakan requests)."""
from decimal import Decimal

import requests


def get_json(url):
    resp = requests.get(url, timeout=(5, 10))  # (connect timeout, read timeout)
    resp.raise_for_status()                    # 4xx/5xx menjadi exception, bukan JSON error yang dibaca diam-diam
    return resp.json()


def semua_data(url, params=None):
    """Kumpulkan data semua halaman; total_pages dibaca dari respons, bukan ditebak."""
    data, page, total_pages = [], 1, 1
    while page <= total_pages:
        res = requests.get(url, params={**(params or {}), "page": page}, timeout=(5, 10))
        res.raise_for_status()
        isi = res.json()
        total_pages = isi["total_pages"]
        data.extend(isi["data"])
        page += 1
    return data


def sum_all_pages(url, field, params=None):
    return sum(int(item[field]) for item in semua_data(url, params))  # angka bisa berupa string: "12"


def uang(teks):
    """'$1,670.57' -> Decimal('1670.57'); jangan float untuk uang."""
    return Decimal(teks.replace("$", "").replace(",", ""))


def total_debit_kredit(base_url, user_id):
    debit, kredit = Decimal("0"), Decimal("0")
    for tx in semua_data(f"{base_url}/api/transactions", {"userId": user_id}):
        if tx["txnType"] == "debit":
            debit += uang(tx["amount"])
        else:
            kredit += uang(tx["amount"])
    return debit, kredit


def kota_teratas(base_url, user_id):
    jumlah = {}
    for tx in semua_data(f"{base_url}/api/transactions", {"userId": user_id}):
        kota = tx["location"]["city"]
        jumlah[kota] = jumlah.get(kota, 0) + 1
    if not jumlah:
        return ""
    return min(jumlah.items(), key=lambda kv: (-kv[1], kv[0]))[0]  # terbanyak, seri -> nama`, 'python'),
    terverifikasi('`RestTest` (Java) dan `test_rest.py` (Python) menjalankan server tiruan lokal berformat jsonmock dengan data fiktif yang sama (`kasus/rest`): nasabah 1 punya 11 transaksi (2 halaman, tepat 2 request), total debit 16943.99 dan kredit 5747.94 (dihitung terpisah dengan `Decimal`), kota teratas "Bandung" dari tiga kota yang seri, `sum_all_pages` 562 untuk 23 item (3 halaman), parameter "Siti & Co" yang ter-encode menjadi `Siti+%26+Co` (tanpa encode, hasilnya kosong), dan status 500 menjadi exception.'),
    heading('Jebakan'),
    table(['Jebakan', 'Akibat', 'Yang benar'], [
      ['Menebak jumlah halaman', 'Data halaman terakhir hilang, atau request ke halaman kosong', 'Baca `total_pages` dari respons pertama'],
      ['Parameter tidak di-encode', '`&` memotong query: "Siti & Co" menjadi parameter `userName=Siti ` dan parameter liar', '`URLEncoder.encode(v, "UTF-8")` atau `params=` di requests'],
      ['Angka berupa string', '`getAsInt` di JSON Simple gagal, `+` di JavaScript menggabung string', 'Konversi eksplisit (`Integer.parseInt`, `int()`, `Number()`)'],
      ['Nominal `"$1,670.57"` ke `double`', 'Galat pembulatan saat dijumlahkan', 'Buang `$` dan `,`, lalu `new BigDecimal(…)` / `Decimal(…)`'],
      ['Tidak memeriksa status HTTP', 'Body error dibaca sebagai data', 'Cek `getResponseCode()` / `raise_for_status()`'],
      ['Tanpa timeout', 'Test macet sampai batas waktu habis', 'Connect timeout dan read timeout'],
      ['Urutan seri tidak ditentukan', 'Sebagian test gagal', 'Comparator dengan pemecah seri sesuai soal'],
    ]),
    {
      type: 'details',
      summary: 'Kode server tiruan untuk menguji template sendiri (RestTest.java)',
      blocks: [
        paragraph('Pola yang sama bisa kamu pakai saat latihan: jalankan `HttpServer` bawaan JDK di port acak, layani data fiktif berhalaman, lalu uji fungsi REST tanpa internet.'),
        java('labs/hackerrank-dana/java/src/test/java/id/playbook/hackerrank/rest/RestTest.java', `package id.playbook.hackerrank.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.OutputStream;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Server tiruan berformat jsonmock (page, per_page, total, total_pages, data) dengan data fiktif di ../kasus/rest. */
class RestTest {

    private static HttpServer server;
    private static String base;
    private static final AtomicInteger REQUEST = new AtomicInteger();

    @BeforeAll
    static void mulai() throws IOException {
        JsonArray transaksi = baca("transaksi.json");
        JsonArray poin = baca("poin.json");
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/transactions", ex -> halaman(ex, transaksi));
        server.createContext("/api/poin", ex -> halaman(ex, poin));
        server.createContext("/api/rusak", ex -> kirim(ex, 500, "{\\"error\\":\\"internal\\"}"));
        server.start();
        base = "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @AfterAll
    static void berhenti() {
        server.stop(0);
    }

    @Test
    void totalDebitKreditDariSemuaHalamanDenganBigDecimal() throws IOException {
        REQUEST.set(0);
        BigDecimal[] dewi = MutasiNasabah.totalDebitKredit(base, 1); // 11 transaksi = 2 halaman
        assertThat(dewi[0]).isEqualByComparingTo("16943.99");
        assertThat(dewi[1]).isEqualByComparingTo("5747.94");
        assertThat(REQUEST.get()).isEqualTo(2);
        assertThat(MutasiNasabah.totalDebitKredit(base, 2)[0]).isEqualByComparingTo("15847.05");
        BigDecimal[] kosong = MutasiNasabah.totalDebitKredit(base, 4);
        assertThat(kosong[0]).isEqualByComparingTo("0");
        assertThat(kosong[1]).isEqualByComparingTo("0");
    }

    @Test
    void kotaTeratasSeriDiurutkanMenurutNama() throws IOException {
        assertThat(MutasiNasabah.kotaTeratas(base, 1)).isEqualTo("Bandung"); // Bandung, Medan, Surabaya: masing-masing 3
        assertThat(MutasiNasabah.kotaTeratas(base, 2)).isEqualTo("Surabaya");
        assertThat(MutasiNasabah.kotaTeratas(base, 3)).isEqualTo("Jakarta");
        assertThat(MutasiNasabah.kotaTeratas(base, 4)).isEmpty();
    }

    @Test
    void sumAllPagesMembacaAngkaBerformatString() throws IOException {
        assertThat(Result.sumAllPages(base + "/api/poin", "points")).isEqualTo(562); // 23 item = 3 halaman
        assertThat(Result.sumAllPages(base + "/api/poin?merchant=" + Result.param("Kopi Nusantara"), "points"))
                .isEqualTo(228);
    }

    @Test
    void parameterDenganSpasiDanAmpersandHarusDiEncode() throws IOException {
        assertThat(Result.param("Siti & Co")).isEqualTo("Siti+%26+Co");
        List<JsonObject> benar = MutasiNasabah.semuaData(base + "/api/transactions?userName=" + Result.param("Siti & Co"));
        assertThat(benar).hasSize(6);
        // tanpa encode, "&" memotong parameter: server menerima userName="Siti " dan parameter liar " Co"
        assertThat(MutasiNasabah.semuaData(base + "/api/transactions?userName=Siti%20&%20Co")).isEmpty();
    }

    @Test
    void statusSelain200MenjadiException() {
        assertThatThrownBy(() -> Result.getJson(base + "/api/rusak")).isInstanceOf(IOException.class).hasMessageContaining("HTTP 500");
    }

    @Test
    void parsingNominalString() {
        assertThat(MutasiNasabah.uang("$1,670.57")).isEqualByComparingTo("1670.57");
        assertThat(MutasiNasabah.uang("$99.18")).isEqualByComparingTo("99.18");
    }

    // ---- server tiruan ----

    private static void halaman(HttpExchange ex, JsonArray semua) throws IOException {
        REQUEST.incrementAndGet();
        Map<String, String> q = query(ex.getRequestURI().getRawQuery());
        int page = Integer.parseInt(q.getOrDefault("page", "1"));
        List<JsonElement> cocok = new ArrayList<>();
        for (JsonElement e : semua) {
            boolean lolos = true;
            for (Map.Entry<String, String> f : q.entrySet()) {
                if (f.getKey().equals("page")) continue;
                JsonElement nilai = e.getAsJsonObject().get(f.getKey());
                if (nilai == null || !nilai.getAsString().equals(f.getValue())) lolos = false;
            }
            if (lolos) cocok.add(e);
        }
        int perPage = 10;
        int totalPages = (cocok.size() + perPage - 1) / perPage;
        JsonArray data = new JsonArray();
        for (int i = (page - 1) * perPage; i < Math.min(cocok.size(), page * perPage); i++) data.add(cocok.get(i));
        JsonObject res = new JsonObject();
        res.addProperty("page", page);
        res.addProperty("per_page", perPage);
        res.addProperty("total", cocok.size());
        res.addProperty("total_pages", totalPages);
        res.add("data", data);
        kirim(ex, 200, res.toString());
    }

    private static Map<String, String> query(String raw) {
        Map<String, String> q = new HashMap<>();
        if (raw == null) return q;
        for (String bagian : raw.split("&")) {
            String[] kv = bagian.split("=", 2);
            q.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8), kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "");
        }
        return q;
    }

    private static void kirim(HttpExchange ex, int status, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(status, b.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(b);
        }
    }

    private static JsonArray baca(String nama) throws IOException {
        return new Gson().fromJson(Files.readString(Path.of("..", "kasus", "rest", nama)), JsonArray.class);
    }
}`),
      ],
    },
    callout('tip', 'Latihan dengan data sungguhan', 'jsonmock bisa diakses publik, jadi kamu bisa berlatih paginasi langsung ke sana. Untuk memeriksa template-mu: jumlah item dari semua halaman harus sama dengan field `total`.'),
    heading('Cek pemahaman'),
    {
      type: 'qa',
      items: [
        pg('HRD-REST-01', 'Bagaimana cara tahu kapan harus berhenti mengambil halaman?',
          ['Berhenti saat `data` berisi kurang dari 10 item', 'Baca `total_pages` dari respons pertama, loop sampai halaman itu', 'Selalu ambil 10 halaman', 'Berhenti saat request error'], 'B',
          '`total_pages` adalah sumber kebenaran. Berhenti saat `data` berisi kurang dari 10 item tampak benar, tetapi melakukan satu request sia-sia bila halaman terakhir kebetulan berisi tepat 10 item.'),
        pg('HRD-REST-02', 'Filter `userName=Siti & Co` dikirim tanpa encoding. Apa yang diterima server?',
          ['`userName` = "Siti & Co", karena server meng-encode otomatis', '`userName` = "Siti " ditambah parameter lain bernama " Co"', 'Error 400 karena karakter `&` tidak boleh ada di query string', 'Server mengabaikan seluruh filter yang mengandung spasi'], 'B',
          '`&` adalah pemisah parameter. Encode menjadi `Siti+%26+Co`.'),
        pg('HRD-REST-03', 'Field `amount` bernilai `"$1,670.57"`. Cara menjumlahkannya yang benar di Java?',
          ['`Double.parseDouble(amount)` setelah `trim()`, lalu jumlahkan sebagai double', 'Buang `$` dan `,`, lalu `new BigDecimal(…)` dan jumlahkan dengan `add`', '`Integer.parseInt(amount)` lalu bagi 100 untuk mendapat nilai sen', '`new BigDecimal(amount)` langsung, karena BigDecimal mengerti simbol mata uang'], 'B',
          '`parseDouble` gagal pada `$` dan `,`, dan double tidak tepat untuk uang.'),
        pg('HRD-REST-04', 'Field `team1goals` bernilai `"2"` (string). `obj.get("team1goals").getAsLong()` di Gson akan…',
          ['Melempar exception', 'Mengembalikan 2', 'Mengembalikan 0', 'Mengembalikan 50 (kode ASCII)'], 'B',
          '`JsonPrimitive` string yang berisi angka bisa dibaca sebagai angka oleh Gson; `sumAllPages` di lab bergantung pada perilaku ini dan diuji.'),
        pg('HRD-REST-05', 'Endpoint membalas 500 untuk satu halaman. Apa yang seharusnya terjadi di template?',
          ['Body error dibaca sebagai JSON dan hasilnya salah diam-diam', 'Exception yang jelas (mis. `IOException: HTTP 500`), lalu putuskan: retry terbatas atau gagal', 'Halaman itu dilewati diam-diam', 'Program hang'], 'B',
          'Kegagalan yang terlihat lebih mudah ditangani daripada hasil yang salah diam-diam.'),
      ],
    },
  ],
};

/* ───────────── 10. Konteks DANA ───────────── */

const domain: ModulHR = {
  id: 'hr-dana-domain',
  title: 'Konteks DANA: Idempotency, Ledger, Konsistensi Saldo & Signature SNAP',
  summary: 'Konsep pembayaran yang bernuansa di soal (terutama coding): idempotency dengan partnerReferenceNo, timeout bukan berarti gagal, kode respons SNAP, jurnal double-entry, update saldo yang aman dan bebas deadlock, saga/TCC/outbox, rekonsiliasi, dan signature SHA256withRSA — terverifikasi dari SDK dan UAT resmi DANA, dengan implementasi JDBC yang diuji.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '100 menit',
  level: 'Hard',
  blocks: [
    paragraph('Lowongan backend DANA menyebut Java, Spring, dan Spring Boot sebagai stack utama, dan pengetahuan sistem keuangan (ledger, rekonsiliasi, jurnal) sebagai nilai plus. Jadi harapkan soal, terutama coding, bernuansa pembayaran: saldo, transfer, idempotency, dan konsistensi data.'),
    heading('Konsep yang perlu dikuasai'),
    table(['Konsep', 'Yang perlu kamu kuasai'], [
      ['Idempotency', 'Retry karena timeout tidak boleh memotong saldo dua kali. Di API DANA, kunci idempotency = `merchantId` + `partnerReferenceNo`: request ulang dengan detail sama mendapat respons yang sama, detail berbeda ditolak sebagai `Inconsistent Request`'],
      ['Timeout ≠ gagal', 'Status yang tidak jelas dicek dulu lewat inquiry. Jangan langsung refund atau kirim ulang dengan ID baru; DANA meminta retry memakai `partnerReferenceNo` yang sama'],
      ['Double-entry ledger', 'Tiap transaksi dicatat sebagai debit dan kredit yang totalnya seimbang. Entri tidak diubah; koreksi lewat entri pembalik (reversal)'],
      ['Konsistensi saldo', 'Update atomik bersyarat atau row lock; saldo tidak boleh negatif. Kunci dua akun dengan urutan tetap (mis. ID terkecil dulu) untuk mencegah deadlock'],
      ['Transaksi lintas service', 'Saga atau TCC: Try (bekukan dana), Confirm, Cancel. Tiap langkah harus idempotent dan aman di-retry'],
      ['Event & outbox', 'Simpan transaksi dan event di satu transaksi DB, lalu publisher mengirimnya ke Kafka. Consumer wajib idempotent karena pesan bisa terkirim lebih dari sekali'],
      ['Rekonsiliasi', 'Cocokkan catatan internal dengan bank/partner secara berkala; selisih diselesaikan lewat proses koreksi'],
      ['Signature request (SNAP BI)', 'Bank Indonesia mewajibkan signature untuk SNAP API. DANA memakai SHA-256 with RSA (kunci privat PKCS#8); string yang ditandatangani untuk API transaksi: `METHOD:PATH:hex(sha256(body)):X-TIMESTAMP`'],
      ['Uang', '`long` dalam satuan terkecil atau `BigDecimal`, jangan `double`. Aturan pembulatan ditetapkan di satu tempat'],
    ]),
    terverifikasi('Klaim tentang DANA di modul ini dicocokkan dengan sumber resmi: SDK `dana-id/dana-java` (`DanaSignatureUtil`, `DanaHeaderUtil`, `DateTimeUtil`) dan `dana-id/uat-script` (skenario `CreateOrderInconsistentRequest` dan uji idempotency), plus hasil pencarian dokumentasi Create Order untuk kunci `merchantId` + `partnerReferenceNo`. Halaman dokumentasi DANA sendiri tidak bisa dibuka dari lingkungan penyusun saat diperiksa.'),
    heading('Idempotency di DANA: yang terverifikasi'),
    ul(
      'Skenario UAT resmi `CreateOrderInconsistentRequest` mengirim `partnerReferenceNo` yang sama dengan nominal berbeda dan mengharapkan `responseCode` **`4045418`**, `responseMessage` "Inconsistent Request". Refund yang bentrok: `4045818`.',
      'Uji idempotency di UAT resmi mewajibkan request kedua dengan `partnerReferenceNo` yang sama mengembalikan `referenceNo` yang **identik**.',
      'Kode respons SNAP = status HTTP (3 digit) + kode layanan (2 digit) + kode kasus (2 digit): `404` + `54` + `18`. Contoh lain dari dokumentasi SDK: `4295400` Too Many Requests dan `5005401` Internal Server Error, keduanya dengan saran "retry … by sending same request payload".',
    ),
    heading('Alur retry pembayaran'),
    paragraph('Alurnya (4 langkah, 2 keputusan):'),
    {
      type: 'steps',
      items: [
        { title: 'Request bayar membawa ID transaksi', text: 'Misalnya `partnerReferenceNo` unik per transaksi.' },
        { title: 'Keputusan 1: ID sudah ada?', text: '**Belum** → proses transaksi: potong saldo **dan** simpan ID + hasil dalam satu transaksi DB, lalu kirim respons. **Sudah** → lanjut ke keputusan 2.' },
        { title: 'Keputusan 2: detail sama?', text: '**Ya** → kembalikan hasil tersimpan tanpa memproses ulang. **Tidak** → tolak sebagai *inconsistent request*.' },
        { title: 'Client timeout?', text: 'Client mengirim ulang dengan **ID yang sama**, sehingga kembali ke keputusan 1 dan saldo tidak terpotong dua kali.' },
      ],
    },
    heading('Implementasi teruji: pembayaran idempotent dengan JDBC'),
    paragraph('Satu transaksi database menjalankan lima langkah: (1) cek hasil tersimpan, (2) **klaim** key dengan `INSERT` (request kembar yang datang bersamaan tertahan di primary key), (3) kunci dua akun dengan urutan tetap, (4) potong saldo bersyarat dan tulis jurnal double-entry, (5) simpan hasil. Bila proses gagal di tengah, seluruh transaksi di-rollback, termasuk klaimnya, sehingga retry bisa memproses ulang dengan bersih.'),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/bayar/LayananPembayaran.java', `package id.playbook.hackerrank.bayar;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;
import java.sql.Statement;
import javax.sql.DataSource;

/**
 * Pembayaran yang aman di-retry. Dalam SATU transaksi database:
 * klaim idempotency key -> kunci dua akun dengan urutan tetap -> potong saldo bersyarat
 * -> jurnal double-entry -> simpan hasil. Retry dengan key sama membaca hasil lama.
 */
public final class LayananPembayaran {

    public enum Status { BERHASIL, SALDO_KURANG, AKUN_TIDAK_ADA, TIDAK_VALID, INCONSISTENT_REQUEST }

    public static final String SKEMA = """
            CREATE TABLE akun (
              id    VARCHAR(32) PRIMARY KEY,
              saldo BIGINT NOT NULL CHECK (saldo >= 0)
            );
            CREATE TABLE idempotensi (
              merchant_id VARCHAR(32)  NOT NULL,
              partner_ref VARCHAR(64)  NOT NULL,
              sidik       VARCHAR(200) NOT NULL,
              hasil       VARCHAR(30)  NOT NULL,
              PRIMARY KEY (merchant_id, partner_ref)
            );
            CREATE TABLE jurnal (
              id     BIGINT AUTO_INCREMENT PRIMARY KEY,
              ref    VARCHAR(100) NOT NULL,
              akun   VARCHAR(32)  NOT NULL,
              debit  BIGINT NOT NULL,
              kredit BIGINT NOT NULL
            )
            """;

    private final DataSource ds;

    public LayananPembayaran(DataSource ds) {
        this.ds = ds;
    }

    public void buatSkema() throws SQLException {
        try (Connection c = ds.getConnection(); Statement st = c.createStatement()) {
            for (String perintah : SKEMA.split(";")) st.execute(perintah);
        }
    }

    public Status bayar(String merchantId, String partnerRef, String dari, String ke, long nominal)
            throws SQLException {
        String sidik = dari + "|" + ke + "|" + nominal;
        try (Connection c = ds.getConnection()) {
            c.setAutoCommit(false);
            try {
                Status lama = hasilTersimpan(c, merchantId, partnerRef, sidik);
                if (lama != null) { // retry: kembalikan hasil pertama tanpa memproses ulang
                    c.commit();
                    return lama;
                }
                klaim(c, merchantId, partnerRef, sidik); // request kembar yang bersamaan tertahan di sini
                Status s = proses(c, merchantId + ":" + partnerRef, dari, ke, nominal);
                simpanHasil(c, merchantId, partnerRef, s);
                c.commit();
                return s;
            } catch (SQLIntegrityConstraintViolationException kembar) {
                c.rollback(); // kalah balapan: baca hasil milik request pemenang
                Status lama = hasilTersimpan(c, merchantId, partnerRef, sidik);
                c.commit();
                if (lama == null) throw kembar;
                return lama;
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            }
        }
    }

    private Status proses(Connection c, String ref, String dari, String ke, long nominal) throws SQLException {
        if (nominal <= 0 || dari.equals(ke)) return Status.TIDAK_VALID;
        // Kunci kedua akun dengan urutan tetap (ID terkecil dulu): transfer A->B dan B->A tidak saling tunggu
        String pertama = dari.compareTo(ke) < 0 ? dari : ke;
        String kedua = pertama.equals(dari) ? ke : dari;
        if (!kunci(c, pertama) || !kunci(c, kedua)) return Status.AKUN_TIDAK_ADA;
        // Potong saldo bersyarat: saldo tidak pernah negatif
        try (PreparedStatement ps = c.prepareStatement(
                "UPDATE akun SET saldo = saldo - ? WHERE id = ? AND saldo >= ?")) {
            ps.setLong(1, nominal);
            ps.setString(2, dari);
            ps.setLong(3, nominal);
            if (ps.executeUpdate() == 0) return Status.SALDO_KURANG;
        }
        try (PreparedStatement ps = c.prepareStatement("UPDATE akun SET saldo = saldo + ? WHERE id = ?")) {
            ps.setLong(1, nominal);
            ps.setString(2, ke);
            ps.executeUpdate();
        }
        // Jurnal double-entry: untuk setiap ref, total debit = total kredit
        try (PreparedStatement ps = c.prepareStatement(
                "INSERT INTO jurnal (ref, akun, debit, kredit) VALUES (?, ?, ?, ?)")) {
            entri(ps, ref, dari, nominal, 0);
            entri(ps, ref, ke, 0, nominal);
            ps.executeBatch();
        }
        return Status.BERHASIL;
    }

    private static void entri(PreparedStatement ps, String ref, String akun, long debit, long kredit)
            throws SQLException {
        ps.setString(1, ref);
        ps.setString(2, akun);
        ps.setLong(3, debit);
        ps.setLong(4, kredit);
        ps.addBatch();
    }

    private static boolean kunci(Connection c, String akun) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement("SELECT saldo FROM akun WHERE id = ? FOR UPDATE")) {
            ps.setString(1, akun);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    private static Status hasilTersimpan(Connection c, String merchantId, String partnerRef, String sidik)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "SELECT sidik, hasil FROM idempotensi WHERE merchant_id = ? AND partner_ref = ?")) {
            ps.setString(1, merchantId);
            ps.setString(2, partnerRef);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                if (!rs.getString("sidik").equals(sidik)) return Status.INCONSISTENT_REQUEST;
                return Status.valueOf(rs.getString("hasil"));
            }
        }
    }

    private static void klaim(Connection c, String merchantId, String partnerRef, String sidik)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "INSERT INTO idempotensi (merchant_id, partner_ref, sidik, hasil) VALUES (?, ?, ?, 'DIPROSES')")) {
            ps.setString(1, merchantId);
            ps.setString(2, partnerRef);
            ps.setString(3, sidik);
            ps.executeUpdate();
        }
    }

    private static void simpanHasil(Connection c, String merchantId, String partnerRef, Status s)
            throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(
                "UPDATE idempotensi SET hasil = ? WHERE merchant_id = ? AND partner_ref = ?")) {
            ps.setString(1, s.name());
            ps.setString(2, merchantId);
            ps.setString(3, partnerRef);
            ps.executeUpdate();
        }
    }
}`),
    terverifikasi('`LayananPembayaranTest` (H2, 7 test): sukses dengan jurnal seimbang; retry 3× hanya memotong sekali; key sama dengan detail berbeda menjadi `INCONSISTENT_REQUEST`, sementara `partnerRef` yang sama dari merchant lain diproses sebagai key berbeda; hasil gagal tetap dikembalikan walau saldo kemudian cukup; validasi tidak mengubah saldo; **10 request kembar bersamaan** hanya memotong sekali; **100 transfer bolak-balik A↔B bersamaan** tanpa deadlock dengan total uang tetap.'),
    heading('Signature SNAP: formula dari SDK resmi'),
    table(['Kebutuhan', 'String yang ditandatangani', 'Header terkait'], [
      ['API transaksi', '`METHOD:PATH:sha256Hex(body):X-TIMESTAMP` — hex huruf kecil dari body persis seperti dikirim (minified); access token **tidak** ikut', '`X-TIMESTAMP`, `X-SIGNATURE`, `X-PARTNER-ID`, `X-EXTERNAL-ID` (SDK mengisinya UUID acak per request), `CHANNEL-ID`, `ORIGIN`'],
      ['Token B2B (apply token)', '`clientKey|X-TIMESTAMP`', '`X-CLIENT-KEY`, `X-TIMESTAMP`, `X-SIGNATURE`'],
      ['Algoritma', '`SHA256withRSA` dengan kunci privat PKCS#8, hasil di-Base64', '—'],
      ['Format waktu', '`yyyy-MM-dd\'T\'HH:mm:ssXXX` zona Asia/Jakarta, mis. `2026-11-27T10:15:30+07:00`', '—'],
    ]),
    java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/bayar/SnapSignature.java', `package id.playbook.hackerrank.bayar;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

/**
 * Signature asimetris SNAP (SHA256withRSA), mengikuti DanaSignatureUtil di SDK resmi dana-id/dana-java:
 *   transaksi : METHOD:PATH:sha256Hex(body):X-TIMESTAMP   (hex huruf kecil, body persis seperti dikirim)
 *   token B2B : clientKey|X-TIMESTAMP
 * Contoh latihan, bukan klien produksi: pakai SDK resmi untuk integrasi sungguhan.
 */
public final class SnapSignature {

    private static final DateTimeFormatter FORMAT_WAKTU = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssXXX");
    private static final ZoneId JAKARTA = ZoneId.of("Asia/Jakarta");

    private SnapSignature() {
    }

    /** X-TIMESTAMP, mis. 2026-11-27T10:15:30+07:00. */
    public static String timestamp(ZonedDateTime waktu) {
        return waktu.withZoneSameInstant(JAKARTA).format(FORMAT_WAKTU);
    }

    public static String sha256HexKecil(String body) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(body.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    public static String stringToSignTransaksi(String method, String path, String body, String timestamp) {
        return method + ":" + path + ":" + sha256HexKecil(body) + ":" + timestamp;
    }

    public static String stringToSignToken(String clientKey, String timestamp) {
        return clientKey + "|" + timestamp;
    }

    /** Nilai header X-SIGNATURE: Base64(SHA256withRSA(stringToSign)). */
    public static String tandaTangani(String stringToSign, PrivateKey kunci) throws GeneralSecurityException {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(kunci);
        s.update(stringToSign.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(s.sign());
    }

    public static boolean verifikasi(String stringToSign, String signatureBase64, PublicKey kunci)
            throws GeneralSecurityException {
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initVerify(kunci);
        s.update(stringToSign.getBytes(StandardCharsets.UTF_8));
        return s.verify(Base64.getDecoder().decode(signatureBase64));
    }
}`),
    paragraph('`SnapSignatureTest` memeriksa format waktu WIB, SHA-256 hex huruf kecil (nilai baku untuk string kosong), format string-to-sign, tanda tangan yang valid dan gagal saat nominal di body diubah, serta hash yang berbeda bila body tidak minified. Untuk integrasi sungguhan, pakai SDK resmi DANA.'),
    pendalaman(['Design Sistem Pembayaran', '#interview.sd-sistem-pembayaran'], ['Retry, Circuit Breaker & Idempotency Key', '#distributed.sdp-gagal-anggun'], ['Distributed Data Management', '#distributed.distributed-data-management'], ['Messaging Andal', '#java.jc-spring-messaging-reliability']),
    heading('Cek pemahaman'),
    caraLatihan,
    {
      type: 'qa',
      items: [
        pg('HRD-DOM-01', 'API pembayaran membalas `responseCode` `4045418`. Artinya?',
          ['Saldo tidak cukup, sehingga user perlu mengisi ulang sebelum transaksi diulang', 'HTTP 404, layanan 54, kasus 18: Inconsistent Request — ID sudah pernah dipakai dengan detail berbeda', 'Server error sementara di sisi bank, sehingga request aman di-retry berulang kali dengan ID yang sama', 'Token akses kedaluwarsa, sehingga aplikasi perlu meminta token baru lalu mengirim ulang'], 'B',
          'Perbaiki request (pakai ID baru untuk transaksi baru, atau kirim detail yang sama untuk retry); jangan retry buta.'),
        pg('HRD-DOM-02', 'Request pembayaran ke partner timeout. Langkah yang benar?',
          ['Langsung kirim ulang dengan `partnerReferenceNo` baru', 'Tandai gagal dan refund', 'Cek status lewat inquiry, atau retry dengan `partnerReferenceNo` yang **sama**', 'Abaikan'], 'C',
          'Timeout berarti status tidak diketahui; ID baru bisa membuat pembayaran ganda.'),
        pg('HRD-DOM-03', 'Merchant M1 dan merchant M2 sama-sama memakai `partnerReferenceNo` "INV-1". Bagaimana perlakuannya?',
          ['Bentrok: request kedua ditolak karena nomor referensi harus unik secara global di semua merchant', 'Dianggap transaksi berbeda, karena kuncinya `merchantId` + `partnerReferenceNo`', 'Digabung menjadi satu transaksi karena nomor referensinya sama persis', 'Bergantung urutan datang: yang pertama diproses, yang kedua dianggap retry'], 'B',
          'Diuji di `LayananPembayaranTest`: M2 dengan "INV-1" diproses sendiri.'),
        pg('HRD-DOM-04', 'Transaksi tercatat dengan nominal salah. Cara koreksi di ledger double-entry?',
          ['`UPDATE` baris jurnal lama dengan nominal yang benar', 'Hapus baris jurnal lama lalu tulis ulang dengan nominal benar', 'Tambah entri pembalik (reversal), lalu entri yang benar', 'Ubah saldo akun langsung tanpa menyentuh tabel jurnal'], 'C',
          'Jurnal bersifat append-only supaya jejak audit utuh.'),
        pg('HRD-DOM-05', 'Signature SNAP kamu selalu ditolak, padahal kuncinya benar. Body dikirim dengan format rapi (berindentasi), tetapi hash dihitung dari versi minified. Penyebabnya?',
          ['Algoritma hash salah, karena SNAP mewajibkan SHA-1 untuk body dan SHA-256 hanya untuk header', 'Hash dihitung dari byte yang berbeda dengan yang dikirim; body yang di-hash harus identik dengan yang dikirim', 'Timestamp terlalu presisi, sehingga server menolak format milidetik di header `X-TIMESTAMP`', 'Encoding Base64 salah, karena signature harus di-encode dua kali sebelum dimasukkan ke header'], 'B',
          'Satu spasi berbeda sudah menghasilkan SHA-256 yang berbeda (diuji di `SnapSignatureTest`).'),
        pg('HRD-DOM-06', 'Mengapa `LayananPembayaran` mengklaim key dengan `INSERT` sebelum memotong saldo?',
          ['Supaya lebih cepat, karena `INSERT` lebih murah daripada `SELECT` untuk memeriksa ID yang sudah ada', 'Request kembar yang bersamaan tertahan di primary key; yang kalah membaca hasil pemenang, jadi saldo hanya terpotong sekali', 'Karena H2 mewajibkan setiap transaksi dimulai dengan `INSERT` sebelum boleh menjalankan `UPDATE`', 'Supaya jurnal lebih pendek, karena request kembar tidak perlu dicatat sebagai entri jurnal terpisah'], 'B',
          'Pemeriksaan "ID sudah ada?" saja tidak cukup: dua request bisa sama-sama melihat "belum ada" di saat yang sama.'),
        pg('HRD-DOM-07', 'Kapan mengunci akun dengan urutan tetap (ID terkecil dulu) diperlukan?',
          ['Hanya untuk transaksi bernominal kecil, karena transaksi besar selalu diproses satu per satu', 'Saat satu transaksi mengunci dua akun atau lebih, supaya transfer A→B dan B→A yang bersamaan tidak saling menunggu (deadlock)', 'Tidak pernah, karena database mendeteksi dan menyelesaikan deadlock tanpa efek ke aplikasi', 'Hanya di MySQL, karena PostgreSQL selalu mengunci baris dengan urutan ID secara otomatis di setiap transaksi'], 'B',
          'Urutan yang sama untuk semua transaksi mematahkan syarat circular wait.'),
      ],
    },
  ],
};

/* ───────────── 14. Simulasi Paket B ───────────── */

const simulasi: ModulHR = {
  id: 'hr-dana-simulasi',
  title: 'Simulasi Tes 120 Menit (Paket B): 20 Soal Baru + 2 Coding',
  summary: 'Satu paket simulasi penuh dengan format yang sama: 20 soal pilihan ganda yang tidak ada di bank soal section, lalu soal coding bertahap pembayaran merchant & settlement (Phase 1) dan idempotency & refund parsial (Phase 2), lengkap dengan solusi Java/Python teruji, kasus uji, dan kunci jawaban.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '120 menit + review',
  level: 'Hard',
  blocks: [
    callout('warn', 'Kerjakan dengan timer sebelum membuka jawaban', 'Pasang timer 120 menit. Pilihan ganda ±30 menit (target ±7–8 menit per section), Phase 1 coding 35 menit, Phase 2 coding 45 menit, cadangan 10 menit. Kerjakan 20 pilihan ganda lewat **Kuis** modul ini (urutan sesuai modul) supaya skor dan waktunya tercatat. Kerjakan coding di IDE atau editor online tanpa melihat solusi; baru setelah waktu habis, buka solusi dan kunci.'),
    heading('Section 1 · Computer Science Knowledge'),
    {
      type: 'qa',
      items: [
        pg('HRD-SIM-01', 'Menambah 1 juta elemen satu per satu ke `ArrayList` kosong dengan `add()` di akhir. Kompleksitas totalnya?',
          ['O(n²)', 'O(n) amortized', 'O(n log n)', 'O(1)'], 'B',
          'Array disalin hanya saat penuh dan kapasitas tumbuh ±1,5×, sehingga total salinan sebanding dengan n.'),
        pg('HRD-SIM-02', 'Graf kurs antar-mata uang diberi bobot −log(kurs). Kamu ingin mendeteksi peluang arbitrase (siklus berbobot negatif). Algoritma yang tepat?',
          ['Dijkstra', 'Bellman-Ford', 'BFS', 'Prim'], 'B',
          'Bellman-Ford menangani bobot negatif dan mendeteksi siklus negatif (relaksasi ke-V masih mengubah jarak).'),
        pg('HRD-SIM-03', 'Mengapa context switch antar-proses lebih mahal daripada antar-thread dalam satu proses?',
          ['Proses selalu punya lebih banyak thread yang harus dihentikan satu per satu', 'Ruang alamat (page table) harus diganti dan isi TLB tidak terpakai lagi', 'Thread tidak punya stack sendiri, sehingga tidak ada register yang disimpan', 'Proses selalu berjalan di kernel mode sehingga perpindahannya butuh syscall'], 'B',
          'Thread dalam satu proses berbagi ruang alamat, jadi pemetaan memorinya tidak berubah.'),
        pg('HRD-SIM-04', 'Struktur data untuk LRU cache dengan `get` dan `put` O(1)?',
          ['Array terurut', 'HashMap + doubly linked list', 'Heap', 'TreeMap'], 'B',
          'HashMap untuk mencari node, linked list untuk memindahkan node ke depan dan membuang yang paling lama dalam O(1).'),
        pg('HRD-SIM-05', 'Kelemahan utama two-phase commit (2PC)?',
          ['Tidak konsisten, karena peserta boleh commit sebelum semua peserta menjawab prepare', 'Blocking: bila coordinator mati setelah fase prepare, peserta menahan lock tanpa tahu harus commit atau abort', 'Coordinator tidak mencatat log, sehingga keputusan commit hilang setiap kali restart', 'Hanya bisa dipakai untuk tepat dua peserta, sesuai nama two-phase yang dipakai protokolnya'], 'B',
          'Karena itu sistem microservices cenderung memakai saga/TCC dengan kompensasi.'),
      ],
    },
    heading('Section 2 · API & Network'),
    {
      type: 'qa',
      items: [
        pg('HRD-SIM-06', '`DELETE /payments/123` dikirim ke API yang hanya mendukung GET untuk resource itu. Respons yang tepat?',
          ['404 Not Found karena route DELETE tidak ada', '405 Method Not Allowed + header `Allow: GET`', '400 Bad Request karena body request kosong', '403 Forbidden karena user tidak boleh menghapus'], 'B',
          'Resource-nya ada; method-nya yang tidak didukung.'),
        pg('HRD-SIM-07', 'Client mengirim body XML dengan `Content-Type: application/xml` ke endpoint yang hanya menerima JSON. Respons yang tepat?',
          ['406 Not Acceptable', '415 Unsupported Media Type', '400 Bad Request', '422 Unprocessable Content'], 'B',
          '415 untuk format body yang dikirim; 406 bila format yang diminta lewat header `Accept` tidak bisa disediakan.'),
        pg('HRD-SIM-08', 'Browser mengirim `OPTIONS` sebelum `POST` ber-header `Authorization` ke domain lain. Apa ini?',
          ['Serangan CSRF yang harus diblokir firewall sebelum `POST` diteruskan', 'Preflight CORS: server harus membalas header `Access-Control-Allow-*` yang sesuai', 'Health check browser untuk memastikan server tujuan sedang hidup', 'Retry otomatis browser karena `POST` pertama belum mendapat respons'], 'B',
          'Request lintas origin yang bukan "simple request" didahului preflight.',
          [pendalaman(['Browser: SOP, CORS, Cookie & Storage', '#web.web-browser-cors'])]),
        pg('HRD-SIM-09', 'Partner mengirim webhook dengan header signature HMAC-SHA256 atas body. Yang harus dilakukan server penerima?',
          ['Mengabaikannya, karena koneksi HTTPS sudah menjamin body tidak diubah oleh pihak lain di jalan', 'Hitung ulang HMAC atas raw body dengan secret bersama, bandingkan secara waktu-konstan, tolak bila beda atau kedaluwarsa', 'Men-decode signature dengan secret bersama untuk membaca isi body yang dienkripsi oleh partner', 'Menyimpan signature saja sebagai bukti audit, lalu memproses body tanpa pemeriksaan tambahan'], 'B',
          'HMAC membuktikan pengirim memegang secret dan body tidak diubah; perbandingan waktu-konstan mencegah timing attack.'),
        pg('HRD-SIM-10', 'Kamu menerima 429 dengan `Retry-After: 30`. Langkah yang benar?',
          ['Retry segera berulang-ulang sampai server menerima request kembali', 'Tunggu minimal 30 detik sebelum mencoba lagi (dengan jitter bila banyak client)', 'Ganti ke endpoint lain milik layanan yang sama agar request tidak terkena rate limit', 'Anggap transaksi gagal permanen dan minta user mengulang dari awal'], 'B',
          'Server sudah memberi tahu kapan kapasitas tersedia lagi.'),
      ],
    },
    heading('Section 3 · Data'),
    {
      type: 'qa',
      items: [
        pg('HRD-SIM-11', 'Nominal SUCCESS dari dataset Section 3 diurutkan naik: 100000, 300000, 300000, 400000, … Hasil `SUM(amount) OVER (ORDER BY amount)` untuk **kedua** baris 300000?',
          ['400000 dan 700000', '700000 dan 700000', '300000 dan 300000', '400000 dan 400000'], 'B',
          'Frame default dengan `ORDER BY` adalah `RANGE … CURRENT ROW`, jadi baris seri (peer) dijumlahkan bersama.',
          [paragraph('Dengan `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (dan pemecah seri `id`), hasilnya 400000 lalu 700000. Keduanya diuji di `SqlSemantikTest`.')]),
        pg('HRD-SIM-12', 'Beberapa worker mengambil job dari tabel antrean; setiap job hanya boleh diambil satu worker, dan worker tidak boleh saling menunggu. Query yang tepat?',
          ['`SELECT … FOR UPDATE`', '`SELECT … FOR UPDATE SKIP LOCKED`', '`SELECT …` tanpa lock', '`LOCK TABLE` seluruh tabel'], 'B',
          '`SKIP LOCKED` (PostgreSQL, MySQL 8) melewati baris yang sedang dikunci worker lain.'),
        pg('HRD-SIM-13', 'PostgreSQL membatalkan salah satu transaksi dengan error "deadlock detected". Respons aplikasi yang tepat?',
          ['Abaikan, karena database sudah menyelesaikan kedua transaksi dengan benar setelah deadlock', 'Retry transaksi yang dibatalkan (dengan batas dan backoff), lalu perbaiki urutan lock supaya jarang terjadi', 'Restart database agar semua lock terlepas dan transaksi bisa berjalan kembali', 'Naikkan isolation level ke SERIALIZABLE agar deadlock tidak mungkin terjadi lagi'], 'B',
          'Database memilih satu korban; transaksi itu aman diulang dari awal.'),
        pg('HRD-SIM-14', 'Kolom `status` hanya punya 3 nilai dan 60% baris adalah SUCCESS. Index pada `status` untuk `WHERE status = \'SUCCESS\'`…',
          ['Selalu dipakai optimizer dan selalu lebih cepat daripada full scan', 'Kemungkinan tidak dipilih optimizer: selektivitasnya rendah, full scan lebih murah', 'Membuat query error karena kolom berkardinalitas rendah tidak boleh di-index', 'Menghapus kebutuhan `WHERE`, karena index sudah menyaring baris secara otomatis saat query'], 'B',
          'Index berguna bila menyaring sebagian kecil baris; untuk nilai langka (mis. `FAILED` 1%) index tetap bermanfaat.'),
        pg('HRD-SIM-15', 'Kafka exactly-once semantics (idempotent producer + transactions) menjamin…',
          ['Efek samping ke sistem luar (mis. email atau panggilan API bank) dijamin terjadi tepat sekali', 'Tulis ke topic dan commit offset terjadi atomik di dalam Kafka; efek ke sistem luar tetap butuh consumer idempotent', 'Tidak ada duplikasi paket di jaringan antara producer, broker, dan consumer', 'Consumer tidak perlu menyimpan offset karena broker melacak pesan yang sudah dibaca'], 'B',
          'Jaminannya berhenti di batas Kafka.'),
      ],
    },
    heading('Section 4 · Programming'),
    {
      type: 'qa',
      items: [
        pg('HRD-SIM-16', 'Apa output-nya (dua baris)?', ['`12345` / `b`', '`3345` / `98`', '`3345` / `b`', '`15` / `98`'], 'B',
          'Evaluasi kiri ke kanan: `1 + 2` = 3 (angka), lalu bertemu string sehingga sisanya digabung. `char + int` menghasilkan `int` (98); untuk huruf, cast ke `char`.', [],
          java('J11.java', `public class J11 {
    public static void main(String[] args) {
        System.out.println(1 + 2 + "3" + 4 + 5);
        char c = 'a';
        System.out.println(c + 1);
    }
}`)),
        pg('HRD-SIM-17', 'Apa output-nya (dua baris)?', ['`false 1` / `false 2`', '`false 2` / `false 2`', '`false 1` / `false 1`', '`true 2` / `false 2`'], 'A',
          '`&&` short-circuit: operand kanan tidak dievaluasi bila kiri false. `&` pada boolean selalu mengevaluasi kedua sisi.', [],
          java('J20.java', `public class J20 {
    public static void main(String[] args) {
        int i = 0;
        boolean hasil = (i++ > 0) && (i++ > 0);
        System.out.println(hasil + " " + i);
        int j = 0;
        boolean hasil2 = (j++ > 0) & (j++ > 0);
        System.out.println(hasil2 + " " + j);
    }
}`)),
        pg('HRD-SIM-18', 'Apa output-nya?', ['`buka-a buka-b isi tutup-a tutup-b`', '`buka-a buka-b isi tutup-b tutup-a`', '`buka-a isi tutup-a buka-b tutup-b`', '`isi`'], 'B',
          'Try-with-resources menutup resource dengan urutan terbalik dari pembukaannya.',
          [paragraph('Penting untuk koneksi database: `ResultSet` → `Statement` → `Connection` tertutup dengan urutan yang benar.')],
          java('J22.java', `public class J22 {
    static class Sumber implements AutoCloseable {
        final String nama;

        Sumber(String nama) {
            this.nama = nama;
            System.out.print("buka-" + nama + " ");
        }

        @Override
        public void close() {
            System.out.print("tutup-" + nama + " ");
        }
    }

    public static void main(String[] args) {
        try (Sumber a = new Sumber("a");
             Sumber b = new Sumber("b")) {
            System.out.print("isi ");
        }
        System.out.println();
    }
}`)),
        pg('HRD-SIM-19', 'Apa output-nya?', ['`[{15} {25}]`', '`[{11} {21}]`', '`[{16} {26}]`', '`[{10} {20}]`'], 'B',
          '`for _, a := range` menyalin setiap elemen ke `a`, jadi `+= 5` hanya mengubah salinan; loop kedua mengubah elemen asli lewat indeks.', [],
          code('g09_range_copy.go', `package main

import "fmt"

type Akun struct{ Saldo int }

func main() {
	akun := []Akun{{10}, {20}}
	for _, a := range akun {
		a.Saldo += 5
	}
	for i := range akun {
		akun[i].Saldo += 1
	}
	fmt.Println(akun)
}`, 'go')),
        pg('HRD-SIM-20', 'Apa output-nya?', ['`[1] [1, 2] [1, 3]`', '`[1, 2] [1, 2] [1, 2, 3]`', '`[1, 2, 3] [1, 2, 3] [1, 2, 3]`', '`[1, 2] [1, 2] [1, 3]`'], 'B',
          '`b += [2]` memperluas list yang sama dengan `a` (di tempat); `c = c + [3]` membuat list baru sehingga `a` tidak berubah.', [],
          code('p06_plus_equals.py', `a = [1]
b = a
b += [2]
c = a
c = c + [3]
print(a, b, c)`, 'python')),
      ],
    },
    heading('Coding Phase 1 — Pembayaran merchant & settlement (35 menit)'),
    paragraph('Proses perintah baris per baris, cetak satu hasil per perintah. Nominal dalam rupiah bulat (`long`); jamin `payId` selalu unik di Phase 1.'),
    table(['Perintah', 'Output'], [
      ['`USER user saldo`', '`OK` · `ERROR user exists` · `ERROR invalid amount` (saldo < 0)'],
      ['`MERCHANT merchant mdrBps`', '`OK` · `ERROR merchant exists` · `ERROR invalid fee` (bps < 0 atau > 10000)'],
      ['`PAY payId user merchant amount`', '`OK <fee>` · `ERROR user not found` · `ERROR merchant not found` · `ERROR invalid amount` (≤ 0) · `ERROR insufficient balance` — urutan pengecekan persis seperti ini'],
      ['`SETTLE merchant`', 'Dana belum disettle merchant itu, lalu di-reset ke 0 · `ERROR merchant not found`'],
      ['`BALANCE user`', 'Saldo · `ERROR user not found`'],
    ]),
    ul(
      '`fee = amount × mdrBps / 10000`, dibulatkan **half-up** ke rupiah: `(amount * bps + 5000) / 10000`. Saldo user berkurang `amount`; merchant mendapat `amount − fee` sebagai dana belum disettle.',
      'Input yang tidak bisa diparse → `ERROR invalid input`; perintah tak dikenal → `ERROR unknown command`.',
      'Batas: 2 × 10⁵ perintah, `amount` ≤ 10¹², saldo ≤ 10¹⁵.',
    ),
    teks('kasus/settlement/01-contoh-phase1.in', `USER alice 100000
MERCHANT kopi 70
PAY p1 alice kopi 15000
PAY p2 alice kopi 50
SETTLE kopi
BALANCE alice`),
    teks('kasus/settlement/01-contoh-phase1.out', `OK
OK
OK 105
OK 0
14945
84950`),
    heading('Coding Phase 2 — Idempotency & refund parsial (45 menit)'),
    ul(
      '**PAY menjadi idempotent:** `payId` yang sama dengan detail sama (user, merchant, amount) mengembalikan hasil pertama tanpa memproses ulang, termasuk bila hasil pertama error. Detail berbeda → `ERROR inconsistent request`.',
      '**`REFUND refundId payId amount`** → `OK <sisa yang masih bisa direfund>` · `ERROR payment not found` (payId tidak ada atau PAY-nya gagal) · `ERROR invalid amount` · `ERROR refund exceeds payment`. Refund parsial boleh berkali-kali selama total ≤ nominal PAY. Dana kembali ke user; dana belum disettle merchant berkurang sebesar refund (fee tidak dikembalikan).',
      '**REFUND juga idempotent** berdasarkan `refundId` dengan aturan yang sama.',
      '**`SETTLE` boleh negatif**: merchant berutang, dipotong di settlement berikutnya.',
    ),
    teks('kasus/settlement/02-contoh-phase2.in', `USER budi 200000
MERCHANT toko 150
PAY q1 budi toko 100000
PAY q1 budi toko 100000
PAY q1 budi toko 90000
REFUND r1 q1 30000
REFUND r1 q1 30000
REFUND r2 q1 80000
SETTLE toko
REFUND r3 q1 70000
SETTLE toko
BALANCE budi`),
    teks('kasus/settlement/02-contoh-phase2.out', `OK
OK
OK 1500
OK 1500
ERROR inconsistent request
OK 70000
OK 70000
ERROR refund exceeds payment
68500
OK 0
-70000
200000`),
    {
      type: 'details',
      summary: 'Solusi Java (buka setelah selesai mengerjakan)',
      blocks: [
        paragraph('Struktur sama dengan wallet: aturan Phase 1 di `doPay`, Phase 2 sebagai pembungkus. Satu kelas `Idempoten` dipakai ulang untuk PAY dan REFUND. Perhatikan `amount > p.amount - p.direfund` (bukan `p.direfund + amount > p.amount`) yang tidak bisa overflow.'),
        java('labs/hackerrank-dana/java/src/main/java/id/playbook/hackerrank/settlement/Solution.java', `package id.playbook.hackerrank.settlement; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;
import java.util.function.Supplier;

public class Solution {

    /** Phase 2: satu pembungkus idempotent yang dipakai PAY dan REFUND. */
    static final class Idempoten {
        private final Map<String, String> detail = new HashMap<>(); // id -> detail request pertama
        private final Map<String, String> hasil = new HashMap<>();  // id -> hasil pertama

        String jalankan(String id, String detailBaru, Supplier<String> proses) {
            String lama = detail.get(id);
            if (lama != null) {
                return lama.equals(detailBaru) ? hasil.get(id) : "ERROR inconsistent request";
            }
            String h = proses.get();
            detail.put(id, detailBaru);
            hasil.put(id, h);
            return h;
        }
    }

    static final class Pembayaran {
        final String user;
        final String merchant;
        final long amount;
        long direfund;

        Pembayaran(String user, String merchant, long amount) {
            this.user = user;
            this.merchant = merchant;
            this.amount = amount;
        }
    }

    static class Gateway {
        // Phase 1: state inti
        private final Map<String, Long> saldo = new HashMap<>();        // user -> saldo
        private final Map<String, Integer> mdrBps = new HashMap<>();    // merchant -> fee (basis point)
        private final Map<String, Long> belumSettle = new HashMap<>();  // merchant -> dana belum disettle
        private final Map<String, Pembayaran> sukses = new HashMap<>(); // payId -> pembayaran berhasil
        // Phase 2: state tambahan
        private final Idempoten idemPay = new Idempoten();
        private final Idempoten idemRefund = new Idempoten();

        String user(String user, long awal) {
            if (saldo.containsKey(user)) return "ERROR user exists";
            if (awal < 0) return "ERROR invalid amount";
            saldo.put(user, awal);
            return "OK";
        }

        String merchant(String merchant, int bps) {
            if (mdrBps.containsKey(merchant)) return "ERROR merchant exists";
            if (bps < 0 || bps > 10_000) return "ERROR invalid fee";
            mdrBps.put(merchant, bps);
            return "OK";
        }

        String pay(String payId, String user, String merchant, long amount) {
            return idemPay.jalankan(payId, user + "|" + merchant + "|" + amount,
                    () -> doPay(payId, user, merchant, amount));
        }

        // Phase 1: aturan pembayaran
        private String doPay(String payId, String user, String merchant, long amount) {
            Long s = saldo.get(user);
            if (s == null) return "ERROR user not found";
            Integer bps = mdrBps.get(merchant);
            if (bps == null) return "ERROR merchant not found";
            if (amount <= 0) return "ERROR invalid amount";
            if (s < amount) return "ERROR insufficient balance";
            long fee = (amount * bps + 5_000) / 10_000; // MDR dibulatkan half-up ke rupiah
            saldo.put(user, s - amount);
            belumSettle.merge(merchant, amount - fee, Long::sum);
            sukses.put(payId, new Pembayaran(user, merchant, amount));
            return "OK " + fee;
        }

        String refund(String refundId, String payId, long amount) {
            return idemRefund.jalankan(refundId, payId + "|" + amount, () -> doRefund(payId, amount));
        }

        // Phase 2: refund parsial; fee tidak dikembalikan ke merchant
        private String doRefund(String payId, long amount) {
            Pembayaran p = sukses.get(payId);
            if (p == null) return "ERROR payment not found";
            if (amount <= 0) return "ERROR invalid amount";
            if (amount > p.amount - p.direfund) return "ERROR refund exceeds payment"; // tanpa risiko overflow
            p.direfund += amount;
            saldo.merge(p.user, amount, Long::sum);
            belumSettle.merge(p.merchant, -amount, Long::sum); // boleh negatif: dipotong di settlement berikutnya
            return "OK " + (p.amount - p.direfund);
        }

        String settle(String merchant) {
            if (!mdrBps.containsKey(merchant)) return "ERROR merchant not found";
            Long net = belumSettle.remove(merchant); // remove = reset ke 0
            return String.valueOf(net == null ? 0L : net);
        }

        String balance(String user) {
            Long s = saldo.get(user);
            return s == null ? "ERROR user not found" : String.valueOf(s);
        }
    }

    /** Pisah per spasi/tab tanpa regex: line.split("\\\\s+") meng-compile regex di setiap baris. */
    static String[] pisah(String line) {
        StringTokenizer st = new StringTokenizer(line);
        String[] p = new String[st.countTokens()];
        for (int i = 0; i < p.length; i++) p[i] = st.nextToken();
        return p;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Gateway g = new Gateway();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            String[] p = pisah(line);
            if (p.length == 0) continue;
            String res;
            try {
                switch (p[0]) {
                    case "USER":
                        res = g.user(p[1], Long.parseLong(p[2]));
                        break;
                    case "MERCHANT":
                        res = g.merchant(p[1], Integer.parseInt(p[2]));
                        break;
                    case "PAY":
                        res = g.pay(p[1], p[2], p[3], Long.parseLong(p[4]));
                        break;
                    case "REFUND":
                        res = g.refund(p[1], p[2], Long.parseLong(p[3]));
                        break;
                    case "SETTLE":
                        res = g.settle(p[1]);
                        break;
                    case "BALANCE":
                        res = g.balance(p[1]);
                        break;
                    default:
                        res = "ERROR unknown command";
                }
            } catch (RuntimeException e) {
                res = "ERROR invalid input";
            }
            out.append(res).append('\\n');
        }
        System.out.print(out);
    }
}`),
      ],
    },
    {
      type: 'details',
      summary: 'Solusi Python',
      blocks: [code('labs/hackerrank-dana/python/settlement.py', `"""Soal simulasi: pembayaran merchant & settlement (Phase 1) + idempotency & refund parsial (Phase 2)."""
import sys


class Idempoten:
    """Phase 2: satu pembungkus idempotent untuk PAY dan REFUND."""

    def __init__(self):
        self.detail = {}
        self.hasil = {}

    def jalankan(self, id_, detail_baru, proses):
        if id_ in self.detail:
            if self.detail[id_] == detail_baru:
                return self.hasil[id_]
            return "ERROR inconsistent request"
        h = proses()
        self.detail[id_] = detail_baru
        self.hasil[id_] = h
        return h


class Gateway:
    def __init__(self):
        self.saldo = {}         # user -> saldo
        self.mdr_bps = {}       # merchant -> fee (basis point)
        self.belum_settle = {}  # merchant -> dana belum disettle
        self.sukses = {}        # payId -> [user, merchant, amount, direfund]
        self.idem_pay = Idempoten()
        self.idem_refund = Idempoten()

    def user(self, user, awal):
        if user in self.saldo:
            return "ERROR user exists"
        if awal < 0:
            return "ERROR invalid amount"
        self.saldo[user] = awal
        return "OK"

    def merchant(self, merchant, bps):
        if merchant in self.mdr_bps:
            return "ERROR merchant exists"
        if bps < 0 or bps > 10_000:
            return "ERROR invalid fee"
        self.mdr_bps[merchant] = bps
        return "OK"

    def pay(self, pay_id, user, merchant, amount):
        return self.idem_pay.jalankan(pay_id, (user, merchant, amount),
                                      lambda: self._do_pay(pay_id, user, merchant, amount))

    def _do_pay(self, pay_id, user, merchant, amount):
        if user not in self.saldo:
            return "ERROR user not found"
        if merchant not in self.mdr_bps:
            return "ERROR merchant not found"
        if amount <= 0:
            return "ERROR invalid amount"
        if self.saldo[user] < amount:
            return "ERROR insufficient balance"
        fee = (amount * self.mdr_bps[merchant] + 5_000) // 10_000  # half-up ke rupiah
        self.saldo[user] -= amount
        self.belum_settle[merchant] = self.belum_settle.get(merchant, 0) + amount - fee
        self.sukses[pay_id] = [user, merchant, amount, 0]
        return f"OK {fee}"

    def refund(self, refund_id, pay_id, amount):
        return self.idem_refund.jalankan(refund_id, (pay_id, amount), lambda: self._do_refund(pay_id, amount))

    def _do_refund(self, pay_id, amount):
        p = self.sukses.get(pay_id)
        if p is None:
            return "ERROR payment not found"
        if amount <= 0:
            return "ERROR invalid amount"
        user, merchant, total, direfund = p
        if amount > total - direfund:
            return "ERROR refund exceeds payment"
        p[3] += amount
        self.saldo[user] += amount
        self.belum_settle[merchant] = self.belum_settle.get(merchant, 0) - amount
        return f"OK {total - p[3]}"

    def settle(self, merchant):
        if merchant not in self.mdr_bps:
            return "ERROR merchant not found"
        return str(self.belum_settle.pop(merchant, 0))

    def balance(self, user):
        if user not in self.saldo:
            return "ERROR user not found"
        return str(self.saldo[user])


def proses(lines):
    g = Gateway()
    out = []
    for line in lines:
        p = line.split()
        if not p:
            continue
        try:
            cmd = p[0]
            if cmd == "USER":
                res = g.user(p[1], int(p[2]))
            elif cmd == "MERCHANT":
                res = g.merchant(p[1], int(p[2]))
            elif cmd == "PAY":
                res = g.pay(p[1], p[2], p[3], int(p[4]))
            elif cmd == "REFUND":
                res = g.refund(p[1], p[2], int(p[3]))
            elif cmd == "SETTLE":
                res = g.settle(p[1])
            elif cmd == "BALANCE":
                res = g.balance(p[1])
            else:
                res = "ERROR unknown command"
        except (IndexError, ValueError):
            res = "ERROR invalid input"
        out.append(res)
    return out


if __name__ == "__main__":
    sys.stdout.write("".join(r + "\\n" for r in proses(sys.stdin)))`, 'python')],
    },
    {
      type: 'details',
      summary: 'Kasus uji tersembunyi (pembulatan, angka besar, validasi)',
      blocks: [
        teks('kasus/settlement/03-pembulatan-angka-besar.in', `USER u 1000000000000000
MERCHANT a 100
MERCHANT b 0
MERCHANT c 10000
MERCHANT d 10001
MERCHANT e -1
PAY x1 u a 50
PAY x2 u a 49
PAY x3 u a 150
PAY x4 u b 777
PAY x5 u c 777
PAY x6 u a 1000000000000
SETTLE a
SETTLE b
SETTLE c
SETTLE c
BALANCE u`),
        teks('kasus/settlement/03-pembulatan-angka-besar.out', `OK
OK
OK
OK
ERROR invalid fee
ERROR invalid fee
OK 1
OK 0
OK 2
OK 0
OK 777
OK 10000000000
990000000246
777
0
0
998999999998197`),
        teks('kasus/settlement/04-validasi.in', `USER ani 5000
USER ani 1
USER bob -5
MERCHANT warung 50
MERCHANT warung 60
PAY p1 zed warung 100
PAY p2 ani nowhere 100
PAY p3 ani warung 0
PAY p4 ani warung 6000
PAY p5 ani warung 5000
BALANCE ani
BALANCE bob
SETTLE nowhere
REFUND r1 p4 100
REFUND r2 p9 100
REFUND r3 p5 0
REFUND r4 p5 5001
PAY p4 ani warung 6000
PAY p4 ani warung 1
FOO
PAY p6 ani warung
MERCHANT m abc
SETTLE warung`),
        teks('kasus/settlement/04-validasi.out', `OK
ERROR user exists
ERROR invalid amount
OK
ERROR merchant exists
ERROR user not found
ERROR merchant not found
ERROR invalid amount
ERROR insufficient balance
OK 25
0
ERROR user not found
ERROR merchant not found
ERROR payment not found
ERROR payment not found
ERROR invalid amount
ERROR refund exceeds payment
ERROR insufficient balance
ERROR inconsistent request
ERROR unknown command
ERROR invalid input
ERROR invalid input
4975`),
        paragraph('Semua kasus lulus untuk versi Java (`SettlementTest`) dan Python (`test_golden.py`). Kasus 03 menguji fee 0,5 rupiah yang dibulatkan ke 1, 0,49 ke 0, fee 0% dan 100%, nominal 10¹² dan saldo 10¹⁵; kasus 04 menguji setiap pesan error, refund untuk PAY yang gagal, dan retry PAY yang gagal.'),
      ],
    },
    heading('Kunci dan penilaian'),
    {
      type: 'details',
      summary: 'Kunci jawaban pilihan ganda',
      blocks: [
        table(['Section', 'Soal ke-1', 'ke-2', 'ke-3', 'ke-4', 'ke-5'], [
          barisKunci('1 · CS (SIM-01–05)', 1),
          barisKunci('2 · API & Network (SIM-06–10)', 6),
          barisKunci('3 · Data (SIM-11–15)', 11),
          barisKunci('4 · Programming (SIM-16–20)', 16),
        ]),
      ],
    },
    ul(
      'Pilihan ganda: target ≥ 16 dari 20. Soal yang salah otomatis bertanda *Ulangi*; baca pembahasannya, lalu ulangi baris terkait di cheat sheet section-nya.',
      'Coding: Phase 1 lulus kedua contoh dan kasus 03; Phase 2 lulus contoh Phase 2 dan kasus 04. Catat berapa menit tersisa di setiap phase.',
      'Review 15 menit: tulis tiga hal yang membuang waktu paling banyak, dan satu kebiasaan yang akan diubah di tes sungguhan.',
    ),
    heading('Tambahan untuk posisi Lead (40 menit, hari lain)'),
    paragraph('Kalau tesmu ternyata memuat tipe soal senior, latih juga dua blok ini dengan timer, terpisah dari simulasi 120 menit di atas:'),
    ul(
      '**Code review, 20 menit:** [PR transfer saldo](#interview.hr-dana-code-review). Target: minimal 8 dari 11 temuan rubrik, semua Blocker tertulis.',
      '**Desain tertulis, 20 menit:** soal transfer P2P di [Desain Tertulis](#interview.hr-dana-desain-tertulis) dengan kerangka 8 bagian; bandingkan dengan contoh jawaban.',
      '**Opsional, 50 menit:** [project Wallet API](#interview.hr-dana-spring) dari README soal sampai 14 hidden test lulus.',
    ),
  ],
};

/* ───────────── 15. Rencana belajar & checklist ───────────── */

const rencana: ModulHR = {
  id: 'hr-dana-rencana',
  title: 'Rencana Belajar 2 Hari / 1 Minggu & Checklist Hari-H',
  summary: 'Dua versi rencana sesuai sisa waktu sebelum tes, checklist hari-H yang tersimpan, langkah setelah tes, dan daftar sumber.',
  track: TRACK_HR,
  source: hrDanaSource,
  duration: '15 menit',
  level: 'Easy',
  blocks: [
    paragraph('Prioritaskan coding karena porsi waktunya terbesar, lalu ulang cheat sheet keempat section pilihan ganda. Pilih versi rencana sesuai sisa waktumu sebelum tes.'),
    heading('Kalau waktumu 1–2 hari'),
    { type: 'checklist', id: 'hrd-rencana-2-hari', items: [
      'Hari 1: baca cheat sheet Section 1–4 (±2 jam) dan kerjakan semua soal tanpa melihat jawaban; tandai yang salah sebagai *Ulangi*.',
      'Hari 1: kerjakan Valid Parentheses, LRU Cache, dan Simple Bank System dengan timer 35 menit per soal.',
      'Hari 2: tulis ulang wallet Phase 1 → Phase 2 dari nol dalam 60 menit, lalu cocokkan dengan kasus golden.',
      'Hari 2: kerjakan satu soal REST API (template Java atau Python) dengan paginasi.',
      'Hari 2: coba Sample Test HackerRank dan ulangi soal bertanda *Ulangi*.',
    ] },
    heading('Kalau waktumu sekitar 1 minggu'),
    table(['Hari', 'Fokus', 'Latihan'], [
      ['1', 'CS Knowledge: struktur data, Big-O, OS, concurrency', '[Section 1](#interview.hr-dana-cs) + Two Sum, Valid Parentheses, Top K Frequent Elements'],
      ['2', 'Distributed systems & microservices', 'CAP, quorum, Saga/TCC, outbox, circuit breaker + Longest Substring Without Repeating Characters, Merge Intervals'],
      ['3', 'API & Network', '[Section 2](#interview.hr-dana-api): status code, idempotency, OAuth/JWT, rate limiting + tulis token bucket sendiri'],
      ['4', 'Data', '[Section 3](#interview.hr-dana-data): 10 soal SQL (JOIN, GROUP BY/HAVING, window function), index & isolation level + Kth Largest Element in an Array'],
      ['5', 'Programming', '[Section 4](#interview.hr-dana-programming): jebakan bahasa utamamu + satu bahasa lain, design pattern + LRU Cache, Simple Bank System'],
      ['6', 'Coding bertahap', '[Wallet](#interview.hr-dana-wallet) Phase 1 → Phase 2 dari nol (60 menit), satu soal [REST API](#interview.hr-dana-rest-api), Number of Islands, Coin Change'],
      ['7', 'Simulasi penuh', 'Sample Test HackerRank, lalu [Simulasi Paket B](#interview.hr-dana-simulasi) 120 menit dengan timer; review semua kesalahan'],
    ]),
    { type: 'checklist', id: 'hrd-rencana-1-minggu', items: [
      'Hari 1 selesai', 'Hari 2 selesai', 'Hari 3 selesai (termasuk token bucket sendiri)', 'Hari 4 selesai',
      'Hari 5 selesai', 'Hari 6 selesai', 'Hari 7: simulasi 120 menit + review',
    ] },
    heading('Checklist hari-H'),
    { type: 'checklist', id: 'hrd-hari-h', items: [
      'Laptop terisi penuh, internet stabil, dan ada hotspot cadangan.',
      'Webcam dan mikrofon berfungsi jika tes memakai proctoring.',
      'Browser versi terbaru; tab lain, aplikasi lain, dan notifikasi ditutup.',
      'Sample Test sudah dicoba dan bahasa pemrograman sudah dipilih.',
      'Instruksi dibaca sampai habis: navigasi section, nilai minus, dan alat yang diizinkan.',
      'Kertas dan pulpen siap untuk corat-coret, jika diizinkan.',
      'Ikuti aturan tes: tanpa bantuan orang lain atau AI kecuali diizinkan.',
      'Section 1–4 selesai sekitar menit ke-30; cek sisa waktu tiap pindah section.',
      'Tiap soal coding di-submit begitu lulus sample test, baru dioptimasi.',
    ] },
    heading('Tambahan untuk posisi SDE Lead'),
    paragraph('Kerjakan setelah rencana di atas, atau selipkan di hari 5–6 bila waktumu seminggu.'),
    { type: 'checklist', id: 'hrd-rencana-lead', items: [
      'Baca [ekspektasi Lead dan tipe soal tambahan](#interview.hr-dana-lead), lalu siapkan pembagian waktu untuk tiap skenario.',
      'Kerjakan [code review PR transfer](#interview.hr-dana-code-review) 20 menit tanpa melihat rubrik; target ≥ 8 dari 11 temuan.',
      'Hafalkan lima perilaku `@Transactional` dan kerjakan 7 soal di [Spring & Project API](#interview.hr-dana-spring).',
      'Kerjakan project Wallet API dari README soal dalam 50 menit, lalu jalankan hidden test.',
      'Tulis jawaban desain transfer P2P dalam 20 menit dengan [kerangka 8 bagian](#interview.hr-dana-desain-tertulis).',
      'Siapkan dua cerita STAR kepemimpinan: satu insiden produksi, satu keputusan teknis yang diperdebatkan.',
    ] },
    heading('Setelah tes'),
    ul(
      'Tahap berikutnya: user interview berisi live coding dan system design. Latih menjelaskan solusi sambil menulis: [Strategi Interview](#interview.iv-strategi-behavioral), [System Design: Kerangka 45 Menit](#interview.sd-kerangka-estimasi), [Design Sistem Pembayaran](#interview.sd-sistem-pembayaran).',
      'Untuk posisi Lead, siapkan juga pembahasan kepemimpinan teknis: cara kamu me-review kode dan membimbing engineer ([Code Review](#interview.hr-dana-code-review)), menangani insiden, dan memutuskan trade-off desain ([soal situasional](#interview.hr-dana-desain-tertulis)).',
      'Catat topik soal yang muncul (tanpa menyalin soalnya) untuk bahan review interview berikutnya.',
    ),
  ],
};

export const hackerrankDanaModules: ModulHR[] = [
  petaTes,
  hrLeadModule,
  hrCsModule,
  hrApiModule,
  hrDataModule,
  hrProgrammingModule,
  codingStrategi,
  wallet,
  restApi,
  domain,
  hrCodeReviewModule,
  hrSpringModule,
  hrDesainModule,
  simulasi,
  rencana,
];

/** Kode modul pendek dan tetap (HR1 … HR15) untuk daftar di kurikulum interview. */
export const HR_DANA_CODE: Record<string, string> = Object.fromEntries(hackerrankDanaModules.map((m, i) => [m.id, `HR${i + 1}`]));
