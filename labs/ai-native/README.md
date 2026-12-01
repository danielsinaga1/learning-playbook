# Lab Senior AI Native Software Engineer

Kode pendamping track **Senior AI Native Software Engineer** (kurikulum Interview) dan modul
**Tool Calling Mendalam: LangChain v1 & LangGraph** (kurikulum LLM). Setiap klaim di modul dibuktikan oleh test di sini.
Diuji 1 Desember 2026: Node.js 25.9.0, PGlite 0.6.1 (PostgreSQL 19.0), Python 3.12.13, LangChain 1.5.2,
LangGraph 1.2.24, Claude Code 2.1.316 (flag CLI dicek dari `claude --help`).

Tenant, insiden, izin kerja, dan perusahaan di lab ini **fiktif**.

| Folder | Isi | Test |
|---|---|---|
| `saas-hse/src` | Skema multi-tenant + RLS (`skema.ts`), pintu tenant `SET LOCAL` (`tenant-db.ts`), API HTTP (`api.ts`), token HMAC lab (`token.ts`), klien SPA sadar tenant (`klien-spa.ts`), domain HSE (`risiko.ts`), pencarian yang benar (`insiden.ts`) | 40 (`npm test`) |
| `saas-hse/latihan/pr-agen` | Kode "PR dari agent" yang lulus test bawaannya tetapi bocor; temuannya dibuktikan di `test/review-pr-agen.test.ts` | termasuk di atas |
| `saas-hse/mutasi` | Mutation testing mini: suite gaya agent membunuh 1/10 mutan, suite batas membunuh 10/10 | termasuk di atas, atau `npm run mutasi` |
| `saas-hse/contoh-claude` | Contoh konfigurasi Claude Code: `CLAUDE.contoh.md`, `settings.json` (permission + hooks), dua hook teruji, subagent, dan skill | termasuk di atas |
| `langgraph-tools` | Tool HSE multi-tenant untuk LangChain v1 dan LangGraph: ToolRuntime, ToolNode, error, retry, batas panggilan, persetujuan manusia, model tiruan | 25 (`pytest -q`) |

## Menjalankan

```bash
cd saas-hse
npm install
npm test             # 40 test: RLS di PostgreSQL 19 (PGlite, tanpa Docker), API, hook, klien SPA, mutasi
npm run mutasi       # cetak skor mutasi suite lemah vs suite kuat

cd ../langgraph-tools
uv venv --python 3.12 && source .venv/bin/activate    # Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
pytest -q            # 25 test, tanpa API key (model tiruan)
```

## Memakai contoh konfigurasi Claude Code

Folder `contoh-claude` sengaja **tidak** bernama `.claude` dan berkas memorinya bernama `CLAUDE.contoh.md`,
supaya tidak ikut dimuat saat Claude Code bekerja di repo playbook ini. Untuk proyekmu sendiri:

```bash
mkdir -p .claude/hooks .claude/agents .claude/skills
cp contoh-claude/settings.json .claude/settings.json
cp contoh-claude/hooks/*.mjs .claude/hooks/
cp contoh-claude/agents/*.md .claude/agents/
cp -r contoh-claude/skills/* .claude/skills/
cp contoh-claude/CLAUDE.contoh.md CLAUDE.md          # lalu sesuaikan perintah dan aturannya
```

## Catatan

- PGlite adalah PostgreSQL asli yang dikompilasi ke WebAssembly. Perilaku RLS, role, view, dan foreign key yang diuji
  di sini sama dengan server PostgreSQL. Koneksi pool disimulasikan dengan satu koneksi yang dipakai bergantian.
- `token.ts` hanya untuk lab. Di produksi pakai JWT dari IdP (mis. Amazon Cognito) yang diverifikasi dengan JWKS.
- Potongan C# (EF Core named query filter) di modul diambil dari dokumentasi EF Core 10 dan **tidak** dikompilasi di sini
  karena SDK .NET belum terpasang di mesin uji.
