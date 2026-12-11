# Lab Java Backend: Bahasa, Platform, ConcurrentHashMap, 5 API JDK, Strategy, dan Anotasi Spring Boot 4.1

Kode pendamping modul Java di playbook. Setiap klaim di modul dibuktikan dengan test atau skrip.
Saat diuji: OpenJDK 21.0.2, Maven 3.9.9, Spring Boot 4.1.2 (`jdk-api` dan `spring-anotasi`: 18–19 November 2026;
`roadmap` dan `jpms`: 1 Desember 2026; paket `roadmap/pool`: 9 Desember 2026; paket `roadmap/memori`, `monitor`,
`kunci`, `atomik`, dan `konteks`: 10 Desember 2026).

| Folder | Isi | Test |
|---|---|---|
| `jdk-api` | Java 21 tanpa framework: ConcurrentHashMap (`chm`), Strategy (`strategi`), CompletableFuture/ExecutorService/Stream/Files/HttpClient (`api`) | 45 |
| `spring-anotasi` | Aplikasi rekening Spring Boot 4.1.2: properti tervalidasi, security per method, API versioning, transaksi + event after-commit, HTTP interface client + retry + cache, `@Async` di virtual thread, `@ConcurrencyLimit` | 50 |
| `roadmap` | Pelengkap roadmap Java Backend, Java 21 tanpa framework: tipe dan operator (`dasar`), switch/overloading/array/format (`alur`), OOP lanjutan (`oop`), salinan, objek immutable, enum (`objek`), exception (`exception`), koleksi navigable (`koleksi`), I/O, charset, serialisasi (`io`), regex dan java.time (`waktu`), thread dan wait/notify (`thread`), synchronizer (`konkuren`), class loading dan reference (`jvm`), refleksi, proxy, MethodHandle, annotation processor (`refleksi`), framing TCP dan NIO Selector (`jaringan`), AES-GCM (`kripto`), lambda dan stream (`stream`), ThreadPoolExecutor, kebijakan penolakan, ukuran pool, Future, dan scheduler (`pool`), race condition, visibilitas, dan reordering (`memori`), monitor, bytecode synchronized, biased locking, dan pinning (`monitor`), notify vs notifyAll vs Condition, nested monitor, lock eksplisit, dan AQS (`kunci`), CAS, ABA, dan field updater (`atomik`), fakta thread JDK 21, execute vs submit, pembatalan CompletableFuture, common pool, dan ThreadLocal (`konteks`) | 234 |
| `jpms` | Empat modul JPMS: exports vs opens, ServiceLoader, jdeps, jlink | skrip `bangun.sh` |

## Menjalankan

```bash
# JDK 21+ wajib (virtual thread, ExecutorService/HttpClient AutoCloseable)
cd jdk-api && mvn test
java -cp target/classes id.playbook.jdkapi.chm.ChmDemo     # demo race condition; angka berbeda tiap run

cd ../spring-anotasi && mvn test                           # H2 in-memory, tanpa Docker dan tanpa internet

cd ../roadmap && mvn test                                  # tanpa internet; server socket hanya di loopback
java -cp target/classes id.playbook.roadmap.exception.BacaStackTrace   # contoh stack trace dengan Caused by
java -cp target/classes id.playbook.roadmap.thread.DemoDeadlock        # lalu: jstack <pid>; hentikan dengan Ctrl+C
java -XX:+PrintCompilation -cp target/classes id.playbook.roadmap.jvm.PanasJit   # tier JIT dan deoptimization
java -cp target/classes id.playbook.roadmap.memori.Visibilitas biasa    # MACET: loop tidak pernah melihat flag (coba juga: volatile)
java -Djdk.virtualThreadScheduler.parallelism=1 -cp target/classes id.playbook.roadmap.monitor.DemoPinning   # synchronized vs ReentrantLock
java -XX:ActiveProcessorCount=2 -cp target/classes id.playbook.roadmap.konteks.DemoCommonPool   # common pool di mesin 2 CPU

cd ../jpms && JAVA_HOME=/path/ke/jdk21 ./bangun.sh         # kompilasi, jalankan, error akses, jdeps, jlink (Git Bash di Windows)
```

`AnotasiBoot4Test` memeriksa langsung classpath: anotasi yang dihapus di Boot 4 (`@MockBean`, `@Required`,
`@PersistenceConstructor`, `@JsonComponent`, ...), lokasi paket baru (`@WebMvcTest`, `@DataJpaTest`,
`@EntityScan`), dan yang masih ada tetapi deprecated (`@EnableGlobalMethodSecurity`). Jalankan ulang setelah upgrade versi.

Beberapa test di `roadmap` bergantung pada perilaku HotSpot yang bukan bagian spesifikasi Java (OmitStackTraceInFastThrow,
GC yang membersihkan weak reference setelah `System.gc()`, ukuran stack per thread, JIT yang mengangkat pembacaan flag
keluar dari loop). Semuanya lulus di OpenJDK 21.0.2; di JVM lain hasilnya bisa berbeda. Test yang butuh banyak core
dilewati bila core kurang (2 untuk race volatile, 4 untuk uji reordering), dan test pinning virtual thread dilewati di
JDK 24 ke atas karena JEP 491 menghapus pinning oleh `synchronized`.

Data rekening, nasabah, kartu, dan bank di lab ini fiktif.
