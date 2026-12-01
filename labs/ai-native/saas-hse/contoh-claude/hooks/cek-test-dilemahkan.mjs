#!/usr/bin/env node
// PostToolUse (matcher "Edit|Write"): tool sudah berjalan sehingga tidak bisa diblokir;
// exit 2 mengirim stderr ke Claude supaya ia mengembalikan test yang dilemahkan.
import { text } from 'node:stream/consumers';

const { tool_input: input = {} } = JSON.parse(await text(process.stdin));
const berkas = String(input.file_path ?? '');
const isiBaru = String(input.content ?? input.new_string ?? '');
const berkasTest = /(\.test|\.spec)\.[cm]?[jt]sx?$|Tests?\.cs$|(^|[\\/])test_[^\\/]*\.py$/.test(berkas);

const POLA = [
  [/\b(?:it|test|describe)\.(?:skip|only|todo)\s*\(/, '.skip/.only/.todo'],
  [/\bx(?:it|describe)\s*\(/, 'xit/xdescribe'],
  [/\[Fact\s*\(\s*Skip\s*=/, '[Fact(Skip = ...)]'],
  [/@Disabled\b/, '@Disabled'],
  [/@pytest\.mark\.skip\b/, '@pytest.mark.skip'],
  [/assert(?:\.ok)?\(\s*true\s*\)/, 'assert(true)'],
];
const temuan = berkasTest ? POLA.filter(([pola]) => pola.test(isiBaru)).map(([, nama]) => nama) : [];

if (temuan.length > 0) {
  console.error(`cek-test-dilemahkan: ${berkas} sekarang memuat ${temuan.join(', ')}. `
    + 'Jangan menonaktifkan atau mengosongkan test supaya hijau. Kembalikan test-nya, perbaiki kodenya, '
    + 'atau jelaskan ke manusia mengapa test itu memang salah.');
  process.exit(2);
}
