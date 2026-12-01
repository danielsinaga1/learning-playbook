import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const contoh = (p: string) => fileURLToPath(new URL(`../contoh-claude/${p}`, import.meta.url));
let proyek: string;

before(() => {
  proyek = mkdtempSync(join(tmpdir(), 'proyek-hook-'));
  mkdirSync(join(proyek, 'db', 'migrasi'), { recursive: true });
  writeFileSync(join(proyek, 'db', 'migrasi', '001_awal.sql'), 'create table insiden ();');
});
after(() => rmSync(proyek, { recursive: true, force: true }));

function jalankan(hook: string, event: string, toolName: string, toolInput: object) {
  const masukan = { session_id: 's-1', transcript_path: 't.jsonl', cwd: proyek, hook_event_name: event, tool_name: toolName, tool_input: toolInput };
  const r = spawnSync(process.execPath, [contoh(`hooks/${hook}`)], {
    input: JSON.stringify(masukan), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: proyek },
  });
  return { kode: r.status, stderr: r.stderr.trim() };
}
const pre = (toolName: string, file_path: string) => jalankan('lindungi-berkas.mjs', 'PreToolUse', toolName, { file_path, content: 'x' });

test('PreToolUse memblokir rahasia, kunci, migrasi lama, dan berkas di luar proyek (exit 2)', () => {
  for (const berkas of ['.env', 'config/.env.local', 'certs/server.pem', 'db/migrasi/001_awal.sql', '../proyek-lain/app.ts']) {
    const { kode, stderr } = pre('Write', berkas);
    assert.equal(kode, 2, berkas);
    assert.match(stderr, /^lindungi-berkas: /);
  }
  assert.match(pre('Edit', 'db/migrasi/001_awal.sql').stderr, /buat berkas migrasi baru/);
});

test('PreToolUse mengizinkan kode, migrasi baru, dan .env.example (exit 0)', () => {
  for (const berkas of ['src/Hse.Api/Fitur/Insiden.cs', 'db/migrasi/002_tindakan.sql', '.env.example', join(proyek, 'web/src/App.vue')]) {
    assert.deepEqual(pre('Write', berkas), { kode: 0, stderr: '' }, berkas);
  }
});

test('PostToolUse menandai test yang dinonaktifkan agar hijau', () => {
  const edit = jalankan('cek-test-dilemahkan.mjs', 'PostToolUse', 'Edit',
    { file_path: 'web/src/insiden.spec.ts', old_string: "it('menolak tenant lain'", new_string: "it.skip('menolak tenant lain'" });
  assert.equal(edit.kode, 2);
  assert.match(edit.stderr, /\.skip\/\.only\/\.todo/);

  const tulis = jalankan('cek-test-dilemahkan.mjs', 'PostToolUse', 'Write',
    { file_path: 'tests/Hse.Api.Tests/InsidenTests.cs', content: '[Fact(Skip = "flaky")]\npublic async Task TenantLain_404() {}' });
  assert.equal(tulis.kode, 2);
});

test('PostToolUse tidak bereaksi pada berkas non-test atau test yang wajar', () => {
  const dokumen = jalankan('cek-test-dilemahkan.mjs', 'PostToolUse', 'Write', { file_path: 'docs/catatan.md', content: 'contoh: it.skip(...)' });
  const wajar = jalankan('cek-test-dilemahkan.mjs', 'PostToolUse', 'Edit',
    { file_path: 'web/src/insiden.spec.ts', old_string: 'expect(a)', new_string: 'expect(a).toEqual([])' });
  assert.deepEqual([dokumen.kode, wajar.kode], [0, 0]);
});

test('settings.json valid dan setiap hook menunjuk skrip yang ada', () => {
  const settings = JSON.parse(readFileSync(contoh('settings.json'), 'utf8'));
  assert.ok(settings.permissions.deny.includes('Read(./.env)'));
  const perintah = Object.values(settings.hooks as Record<string, { hooks: { command: string }[] }[]>)
    .flat().flatMap((g) => g.hooks.map((h) => h.command));
  assert.equal(perintah.length, 2);
  for (const p of perintah) {
    const nama = p.match(/\.claude\/hooks\/([\w-]+\.mjs)/)![1]!;
    assert.ok(existsSync(contoh(`hooks/${nama}`)), nama);
  }
});

test('frontmatter subagent dan skill memuat field yang dibutuhkan', () => {
  const frontmatter = (p: string) => Object.fromEntries(readFileSync(contoh(p), 'utf8').split('---')[1]!.trim().split('\n')
    .map((baris) => [baris.slice(0, baris.indexOf(':')), baris.slice(baris.indexOf(':') + 1).trim()]));
  const agen = frontmatter('agents/peninjau-tenant.md');
  assert.equal(agen.name, 'peninjau-tenant');
  assert.ok(agen.description!.length > 40);
  const skill = frontmatter('skills/fitur-tenant/SKILL.md');
  assert.equal(skill.name, 'fitur-tenant');
  assert.equal(skill['disable-model-invocation'], 'true');
});
