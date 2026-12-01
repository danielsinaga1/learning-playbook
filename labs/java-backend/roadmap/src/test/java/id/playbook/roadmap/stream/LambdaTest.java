package id.playbook.roadmap.stream;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LambdaTest {

    record Mutasi(String id, BigDecimal nominal) {
        Mutasi(String id) {
            this(id, BigDecimal.ZERO);
        }
    }

    @Test
    void lambdaHanyaBolehMenangkapVariabelEffectivelyFinal() {
        BigDecimal biaya = new BigDecimal("2500");              // tidak pernah diubah: effectively final
        Function<BigDecimal, BigDecimal> denganBiaya = n -> n.add(biaya);
        // biaya = BigDecimal.ONE;    // bila baris ini ada, lambda di atas error: "must be final or effectively final"
        assertThat(denganBiaya.apply(new BigDecimal("50000"))).isEqualByComparingTo("52500");

        List<Supplier<String>> tunda = new ArrayList<>();
        for (String id : List.of("TRX-1", "TRX-2")) {
            tunda.add(() -> id);                                // for-each: variabel baru per iterasi, aman
        }
        for (int i = 0; i < 2; i++) {
            int salinan = i;                                    // for klasik: i berubah, wajib disalin
            tunda.add(() -> "urutan " + salinan);
        }
        assertThat(tunda).extracting(Supplier::get).containsExactly("TRX-1", "TRX-2", "urutan 0", "urutan 1");
    }

    @Test
    void akalAkalanArraySatuElemenBukanSolusi() {
        List<BigDecimal> nominal = List.of(new BigDecimal("100"), new BigDecimal("250"));
        BigDecimal[] total = {BigDecimal.ZERO};                 // lolos compiler, tetapi state bersama: rawan di paralel
        nominal.forEach(n -> total[0] = total[0].add(n));
        BigDecimal benar = nominal.stream().reduce(BigDecimal.ZERO, BigDecimal::add);   // tanpa state luar
        assertThat(total[0]).isEqualByComparingTo(benar).isEqualByComparingTo("350");
    }

    @Test
    void empatJenisMethodReference() {
        Function<String, Integer> statik = Integer::parseInt;              // ClassName::staticMethod
        String awalan = "REK-";
        Function<String, Boolean> terikat = awalan::equals;                // objek::method (penerima tetap)
        UnaryOperator<String> tidakTerikat = String::toUpperCase;          // ClassName::instanceMethod (penerima = argumen pertama)
        BiFunction<String, BigDecimal, Mutasi> konstruktor = Mutasi::new;  // ClassName::new (overload dipilih dari tipe target)
        Function<String, Mutasi> konstruktorLain = Mutasi::new;

        assertThat(statik.apply("150000")).isEqualTo(150_000);
        assertThat(terikat.apply("REK-")).isTrue();
        assertThat(tidakTerikat.apply("trx")).isEqualTo("TRX");
        assertThat(konstruktor.apply("TRX-9", BigDecimal.TEN).nominal()).isEqualByComparingTo("10");
        assertThat(konstruktorLain.apply("TRX-10").nominal()).isEqualByComparingTo("0");
    }

    @Test
    void penerimaMethodReferenceDievaluasiSaatDibuat() {
        String pemformat = null;
        assertThatThrownBy(() -> {
            Supplier<Integer> ref = pemformat::length;          // NPE SAAT DIBUAT, bukan saat dipanggil
        }).isInstanceOf(NullPointerException.class);
        Supplier<Integer> lambda = () -> pemformat.length();    // lambda: NPE baru saat get()
        assertThatThrownBy(lambda::get).isInstanceOf(NullPointerException.class);
    }
}
