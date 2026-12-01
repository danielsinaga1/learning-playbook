# HSE Cloud: catatan untuk agent

## Perintah
- Backend: `dotnet build`, `dotnet test` (integration test memakai Testcontainers PostgreSQL, butuh Docker)
- Frontend: `npm --prefix web run lint`, `npm --prefix web run test` (Vitest), `npm --prefix web run e2e` (Playwright)
- Migrasi baru: `dotnet ef migrations add <Nama> -p src/Hse.Infrastructure`

## Peta kode
- `src/Hse.Api`: ASP.NET Core minimal API, satu folder per fitur
- `src/Hse.Infrastructure`: EF Core, migrasi, policy RLS
- `web/`: Vue 3 + Pinia + Vue Router; klien API di `web/src/api/` hasil generate dari OpenAPI, jangan diedit manual

## Aturan yang tidak boleh dilanggar
- Tenant hanya dari klaim token. Tidak pernah dari body, query string, atau header.
- Semua akses data lewat `TenantDbContext`. Jangan matikan filter tenant (`IgnoreQueryFilters`) di kode fitur.
- Setiap endpoint baru wajib punya test lintas tenant: tenant B mendapat 404 untuk data tenant A.
- Jangan ubah migrasi yang sudah ada; buat migrasi baru.
- Laporan insiden bisa memuat data cedera dan medis: jangan log body request.

## Cara bekerja
- Mulai dengan rencana singkat (berkas yang diubah, test yang ditambah). Untuk perubahan lebih dari tiga berkas, tunggu persetujuan.
- Tulis test yang gagal dulu, jalankan, baru implementasi. Jangan mengubah test supaya hijau.
- Selesai berarti `dotnet test` dan `npm --prefix web run test` hijau; tempel perintah dan ringkasan output.
- Jangan menambah dependensi baru tanpa bertanya.
