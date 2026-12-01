package id.playbook.roadmap.jvm;

import id.playbook.roadmap.jvm.KelasContoh.Plugin;
import org.junit.jupiter.api.Test;

import java.net.URL;
import java.net.URLClassLoader;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ClassLoadingTest {

    @Test
    void konstantaWaktuKompilasiTidakMemicuInisialisasi() {
        KelasContoh.LOG.clear();
        assertThat(KelasContoh.Konfigurasi.NAMA_BANK).isEqualTo("Bank Fiktif");
        assertThat(KelasContoh.LOG).isEmpty();                        // nilainya sudah ditempel di class ini
        assertThat(KelasContoh.Konfigurasi.VERSI).isEqualTo("2");
        assertThat(KelasContoh.LOG).containsExactly("Konfigurasi diinisialisasi");
    }

    @Test
    void forNameBisaMemuatTanpaMenginisialisasi() throws Exception {
        KelasContoh.LOG.clear();
        String nama = "id.playbook.roadmap.jvm.KelasContoh$Dimuat";
        Class<?> c = Class.forName(nama, false, getClass().getClassLoader());   // load + link, tanpa <clinit>
        assertThat(c.getSimpleName()).isEqualTo("Dimuat");
        assertThat(KelasContoh.LOG).isEmpty();
        Class.forName(nama);                                                     // versi satu argumen: inisialisasi
        assertThat(KelasContoh.LOG).containsExactly("Dimuat diinisialisasi");
    }

    @Test
    void initGagalSekaliMakaClassRusakSelamanya() {
        assertThatThrownBy(() -> System.out.println(KelasContoh.RusakSaatInit.BATAS))
                .isInstanceOf(ExceptionInInitializerError.class)
                .hasCauseInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> System.out.println(KelasContoh.RusakSaatInit.BATAS))   // percobaan kedua
                .isInstanceOf(NoClassDefFoundError.class)
                .hasMessageContaining("Could not initialize class");
        assertThatThrownBy(() -> Class.forName("id.playbook.roadmap.jvm.TidakAda"))
                .isInstanceOf(ClassNotFoundException.class);
    }

    @Test
    void hierarkiClassLoader() {
        assertThat(String.class.getClassLoader()).isNull();                                    // bootstrap
        assertThat(java.sql.Connection.class.getClassLoader().getName()).isEqualTo("platform");
        ClassLoader app = Plugin.class.getClassLoader();
        assertThat(app.getName()).isEqualTo("app");
        assertThat(app.getParent()).isSameAs(ClassLoader.getPlatformClassLoader());
        assertThat(app.getParent().getParent()).isNull();
    }

    @Test
    void parentDelegationDanIsolasiClassLoader() throws Exception {
        URL kelasKita = Plugin.class.getProtectionDomain().getCodeSource().getLocation();   // target/classes/
        String nama = Plugin.class.getName();

        try (URLClassLoader patuh = new URLClassLoader(new URL[]{kelasKita}, Plugin.class.getClassLoader())) {
            assertThat(patuh.loadClass(nama)).isSameAs(Plugin.class);       // parent menemukan duluan: class yang sama
        }
        try (URLClassLoader a = new URLClassLoader(new URL[]{kelasKita}, null);   // parent = bootstrap
             URLClassLoader b = new URLClassLoader(new URL[]{kelasKita}, null)) {
            Class<?> versiA = a.loadClass(nama);
            Class<?> versiB = b.loadClass(nama);
            assertThat(versiA.getName()).isEqualTo(versiB.getName());
            assertThat(versiA).isNotSameAs(versiB).isNotSameAs(Plugin.class);   // nama sama, class berbeda
            Object objekB = versiB.getDeclaredConstructor().newInstance();
            assertThatThrownBy(() -> {
                Plugin p = (Plugin) objekB;            // Plugin di sini = versi milik loader "app"
            })
                    .isInstanceOf(ClassCastException.class)
                    .hasMessageContaining("cannot be cast to class " + nama)
                    .hasMessageContaining("loader 'app'");
        }
    }

    @Test
    void ukuranStackMenentukanKedalamanRekursi() throws InterruptedException {
        int kecil = kedalamanMaksimum(256 * 1024);
        int besar = kedalamanMaksimum(8 * 1024 * 1024);
        assertThat(besar).isGreaterThan(kecil * 4);
    }

    private static int kedalamanMaksimum(long ukuranStack) throws InterruptedException {
        int[] hasil = new int[1];
        Runnable uji = () -> {
            int[] dalam = {0};
            try {
                turun(dalam);
            } catch (StackOverflowError e) {
                hasil[0] = dalam[0];
            }
        };
        Thread t = new Thread(null, uji, "uji-stack", ukuranStack);   // -Xss untuk satu thread
        t.start();
        t.join();
        return hasil[0];
    }

    private static void turun(int[] kedalaman) {
        kedalaman[0]++;
        turun(kedalaman);
    }
}
