#!/usr/bin/env node
// PreToolUse (matcher "Edit|Write"): tolak perubahan pada berkas yang tidak boleh disentuh agent.
// Exit 2 = tool call diblokir dan isi stderr dikirim ke Claude sebagai alasan.
import { existsSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { text } from 'node:stream/consumers';

const masukan = JSON.parse(await text(process.stdin));
const proyek = process.env.CLAUDE_PROJECT_DIR ?? masukan.cwd;
const target = resolve(proyek, masukan.tool_input?.file_path ?? '');
const rel = relative(proyek, target).replaceAll('\\', '/');

const alasan =
  rel.startsWith('..') || isAbsolute(rel) ? 'di luar folder proyek' :
  /(^|\/)\.env($|\.(?!example$))/.test(rel) ? 'berkas .env berisi rahasia; minta manusia yang mengubahnya' :
  /\.(pem|key|pfx)$/.test(rel) ? 'kunci privat tidak boleh diubah agent' :
  /(^|\/)db\/migrasi\//.test(rel) && existsSync(target) ? 'migrasi yang sudah ada tidak diubah; buat berkas migrasi baru' :
  null;

if (alasan) {
  console.error(`lindungi-berkas: ${rel}: ${alasan}.`);
  process.exit(2);
}
