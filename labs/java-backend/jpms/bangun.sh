#!/usr/bin/env bash
# Membangun, menjalankan, dan membuat runtime khusus (jlink) untuk contoh JPMS.
# Butuh JDK 21+ (javac, java, jdeps, jlink).  Pemakaian:  JAVA_HOME=/path/ke/jdk ./bangun.sh
set -euo pipefail
cd "$(dirname "$0")"
: "${JAVA_HOME:?Setel JAVA_HOME ke JDK 21 atau lebih baru}"

BIN="$JAVA_HOME/bin"
SEP=":"
JMODS="$JAVA_HOME/jmods"
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) SEP=";"; JMODS="$(cygpath -w "$JMODS")" ;;   # Git Bash di Windows
esac

rm -rf out out-salah runtime

echo "== 1. Kompilasi empat modul sekaligus"
"$BIN/javac" -d out --module-source-path src $(find src -name '*.java')

echo "== 2. Isi deklarasi modul API"
"$BIN/java" --module-path out --describe-module id.playbook.kanal

echo "== 3. Jalankan dari module path"
"$BIN/java" --module-path out -m id.playbook.aplikasi/id.playbook.aplikasi.Utama

echo "== 4. Modul yang mengimpor paket tidak di-export harus gagal dikompilasi"
if "$BIN/javac" -d out-salah --module-path out --module-source-path salah $(find salah -name '*.java') 2> kompilasi-salah.log; then
  echo "TIDAK DIHARAPKAN: kompilasi berhasil"; exit 1
fi
grep "error" kompilasi-salah.log
rm -f kompilasi-salah.log

echo "== 5. Ketergantungan modul (jdeps)"
"$BIN/jdeps" --module-path out -s -m id.playbook.aplikasi

echo "== 6. Runtime khusus dengan jlink"
"$BIN/jlink" --module-path "${JMODS}${SEP}out" \
  --add-modules id.playbook.aplikasi,id.playbook.kanal.qris,id.playbook.kanal.va \
  --strip-debug --no-header-files --no-man-pages --compress zip-6 \
  --launcher bayar=id.playbook.aplikasi/id.playbook.aplikasi.Utama \
  --output runtime
runtime/bin/java --list-modules
echo "Ukuran runtime: $(du -sh runtime | cut -f1)   JDK lengkap: $(du -sh "$JAVA_HOME" | cut -f1)"
runtime/bin/java -m id.playbook.aplikasi/id.playbook.aplikasi.Utama
