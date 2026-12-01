package id.playbook.roadmap.refleksi;

import id.playbook.roadmap.refleksi.Domain.LayananTransferBank;
import id.playbook.roadmap.refleksi.Handle.KonversiKurs;
import id.playbook.roadmap.refleksi.Handle.RekeningAtomik;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.WrongMethodTypeException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static java.lang.invoke.MethodType.methodType;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class HandleDanProcessorTest {

    @Test
    void methodHandleDanInvokeExact() throws Throwable {
        MethodHandles.Lookup lookup = MethodHandles.lookup();
        MethodHandle keRupiah = lookup.findVirtual(KonversiKurs.class, "keRupiah",
                methodType(BigDecimal.class, BigDecimal.class));
        KonversiKurs kurs = new KonversiKurs();

        BigDecimal hasil = (BigDecimal) keRupiah.invokeExact(kurs, new BigDecimal("2"));   // tipe harus persis
        assertThat(hasil).isEqualByComparingTo("32700");
        assertThatThrownBy(() -> {
            Object salahTipe = keRupiah.invokeExact(kurs, new BigDecimal("2"));          // dipanggil sebagai (..)Object
        }).isInstanceOf(WrongMethodTypeException.class);
        assertThat((Object) keRupiah.invoke(kurs, new BigDecimal("2"))).isEqualTo(new BigDecimal("32700"));   // invoke menyesuaikan

        MethodHandle kode = lookup.findStatic(KonversiKurs.class, "kodeMataUang", methodType(String.class));
        assertThat((String) kode.invokeExact()).isEqualTo("IDR");

        MethodHandle bacaKurs = MethodHandles.privateLookupIn(KonversiKurs.class, lookup)
                .findGetter(KonversiKurs.class, "kursTerakhir", BigDecimal.class);
        assertThat((BigDecimal) bacaKurs.invokeExact(kurs)).isEqualByComparingTo("16350");
    }

    @Test
    void methodHandleMelemparExceptionAsliTanpaPembungkus() throws Throwable {
        MethodHandle transfer = MethodHandles.publicLookup().findVirtual(LayananTransferBank.class, "transfer",
                methodType(String.class, String.class, String.class, BigDecimal.class));
        assertThatThrownBy(() -> {
            String id = (String) transfer.invokeExact(new LayananTransferBank(), "1111112222", "3333334444", BigDecimal.ZERO);
        }).isInstanceOf(IllegalArgumentException.class);          // bukan InvocationTargetException
    }

    @Test
    void varHandleCasMencegahSaldoMinus() throws InterruptedException {
        RekeningAtomik rekening = new RekeningAtomik(1_000_000);
        AtomicInteger berhasil = new AtomicInteger();
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 1_000; i++) {
                pool.submit(() -> { if (rekening.debit(5_000)) berhasil.incrementAndGet(); });
            }
        }
        assertThat(berhasil.get()).isEqualTo(200);                  // 1.000.000 / 5.000
        assertThat(rekening.saldo()).isZero();
    }

    @Test
    void annotationProcessorMenggagalkanKompilasi(@TempDir Path dir) throws Exception {
        Path sumber = dir.resolve("Rekening.java");
        Files.writeString(sumber, """
                package uji;
                import id.playbook.roadmap.refleksi.Anotasi.Sensitif;
                public class Rekening {
                    @Sensitif String nik;
                    @Sensitif long saldo;
                }
                """);
        String kelasLab = Path.of(PemeriksaSensitifProcessor.class.getProtectionDomain().getCodeSource().getLocation().toURI()).toString();
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        DiagnosticCollector<JavaFileObject> diagnostik = new DiagnosticCollector<>();
        try (StandardJavaFileManager berkas = javac.getStandardFileManager(diagnostik, null, StandardCharsets.UTF_8)) {
            List<String> opsi = List.of("-d", dir.toString(), "-classpath", kelasLab,
                    "-processorpath", kelasLab, "-processor", PemeriksaSensitifProcessor.class.getName());
            boolean sukses = javac.getTask(null, berkas, diagnostik, opsi, null, berkas.getJavaFileObjects(sumber)).call();
            assertThat(sukses).isFalse();
        }
        assertThat(diagnostik.getDiagnostics())
                .filteredOn(d -> d.getKind() == Diagnostic.Kind.ERROR)
                .extracting(d -> d.getMessage(null) + " @baris " + d.getLineNumber())
                .containsExactly("@Sensitif hanya untuk field String, bukan long @baris 5");
    }
}
