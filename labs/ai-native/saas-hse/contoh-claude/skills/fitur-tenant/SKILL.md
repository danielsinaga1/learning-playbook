---
name: fitur-tenant
description: Alur menambah fitur yang membaca atau menulis data tenant (API .NET + SPA Vue) lengkap dengan test isolasi. Pakai saat diminta membuat endpoint atau layar baru untuk insiden, risiko, atau tindakan.
disable-model-invocation: true
---

# Menambah fitur bertenant

1. Baca CLAUDE.md dan satu fitur serupa di `src/Hse.Api/Fitur/` sebagai pola. Ringkas polanya dalam tiga baris.
2. Tulis rencana: endpoint, perubahan skema, dan daftar test. Berhenti dan minta persetujuan.
3. Tulis test lebih dulu dan pastikan gagal:
   - jalur sukses
   - validasi input (400 per field)
   - otorisasi peran (403)
   - lintas tenant: tenant B mendapat 404 untuk data tenant A dan tidak ada baris yang berubah
4. Implementasi sekecil mungkin sampai test hijau. Jangan mengubah test yang sudah ada.
5. Jalankan `dotnet test` dan `npm --prefix web run test`. Tempel perintah dan ringkasan hasilnya.
6. Minta subagent `peninjau-tenant` meninjau diff, lalu tanggapi setiap temuan.
