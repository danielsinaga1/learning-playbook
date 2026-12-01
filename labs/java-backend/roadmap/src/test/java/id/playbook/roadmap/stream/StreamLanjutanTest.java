package id.playbook.roadmap.stream;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

class StreamLanjutanTest {

    record Transaksi(String rekening, String kanal, BigDecimal nominal) {
    }

    static final List<Transaksi> DATA = List.of(
            new Transaksi("1111111111", "MOBILE", new BigDecimal("50000")),
            new Transaksi("2222222222", "ATM", new BigDecimal("300000")),
            new Transaksi("1111111111", "ATM", new BigDecimal("100000")),
            new Transaksi("3333333333", "MOBILE", new BigDecimal("2500000")));

    @Test
    void elemenMengalirSatuPerSatuMelewatiSeluruhPipeline() {
        List<String> log = new ArrayList<>();
        List<String> hasil = Stream.of("A", "B", "C")
                .filter(s -> { log.add("filter " + s); return !s.equals("B"); })
                .map(s -> { log.add("map " + s); return s.toLowerCase(); })
                .toList();
        assertThat(hasil).containsExactly("a", "c");
        assertThat(log).containsExactly("filter A", "map A", "filter B", "filter C", "map C");   // vertikal, bukan per tahap
    }

    @Test
    void sortedAdalahPenghalangYangMenampungSemuaElemen() {
        List<String> log = new ArrayList<>();
        Stream.of("C", "A", "B")
                .peek(s -> log.add("masuk " + s))
                .sorted()                                       // stateful: harus melihat semua elemen dulu
                .forEach(s -> log.add("keluar " + s));
        assertThat(log).containsExactly("masuk C", "masuk A", "masuk B", "keluar A", "keluar B", "keluar C");
    }

    @Test
    void countBolehMelewatiPipelineBilaUkuranSumberDiketahui() {
        List<String> log = new ArrayList<>();
        long jumlah = List.of("TRX-1", "TRX-2", "TRX-3").stream().peek(log::add).count();
        assertThat(jumlah).isEqualTo(3);
        assertThat(log).isEmpty();                              // peek tidak pernah dijalankan (sejak Java 9)
        long setelahFilter = List.of("TRX-1", "TRX-2", "TRX-3").stream().peek(log::add).filter(s -> !s.endsWith("2")).count();
        assertThat(setelahFilter).isEqualTo(2);
        assertThat(log).hasSize(3);                             // filter membuat ukuran tidak pasti: elemen ditelusuri
    }

    @Test
    void toMapGagalSaatKeyGanda() {
        assertThatThrownBy(() -> DATA.stream().collect(Collectors.toMap(Transaksi::rekening, Transaksi::nominal)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Duplicate key 1111111111");
        Map<String, BigDecimal> totalPerRekening = DATA.stream()
                .collect(Collectors.toMap(Transaksi::rekening, Transaksi::nominal, BigDecimal::add, TreeMap::new));
        assertThat(totalPerRekening).containsExactly(
                Map.entry("1111111111", new BigDecimal("150000")),
                Map.entry("2222222222", new BigDecimal("300000")),
                Map.entry("3333333333", new BigDecimal("2500000")));
    }

    @Test
    void groupingByDenganDownstreamDanTeeing() {
        Map<String, BigDecimal> totalPerKanal = DATA.stream().collect(Collectors.groupingBy(
                Transaksi::kanal, TreeMap::new,
                Collectors.reducing(BigDecimal.ZERO, Transaksi::nominal, BigDecimal::add)));
        assertThat(totalPerKanal).containsExactly(
                Map.entry("ATM", new BigDecimal("400000")), Map.entry("MOBILE", new BigDecimal("2550000")));

        Map<String, Set<String>> rekeningPerKanal = DATA.stream().collect(Collectors.groupingBy(
                Transaksi::kanal, Collectors.mapping(Transaksi::rekening, Collectors.toSet())));
        assertThat(rekeningPerKanal.get("ATM")).containsExactlyInAnyOrder("1111111111", "2222222222");

        String ringkasan = DATA.stream().map(Transaksi::nominal).collect(Collectors.teeing(   // Java 12
                Collectors.reducing(BigDecimal.ZERO, BigDecimal::add),
                Collectors.counting(),
                (total, jumlah) -> total + " dari " + jumlah + " transaksi"));
        assertThat(ringkasan).isEqualTo("2950000 dari 4 transaksi");

        Map<Boolean, Long> besarKecil = DATA.stream().collect(Collectors.partitioningBy(
                t -> t.nominal().compareTo(new BigDecimal("1000000")) >= 0, Collectors.counting()));
        assertThat(besarKecil).containsEntry(true, 1L).containsEntry(false, 3L);

        List<String> tidakBisaDiubah = DATA.stream().map(Transaksi::kanal).distinct()
                .collect(Collectors.collectingAndThen(Collectors.toList(), Collections::unmodifiableList));
        assertThatThrownBy(() -> tidakBisaDiubah.add("TELLER")).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void parallelBenarUntukOperasiAsosiatifTanpaState() {
        long seri = LongStream.rangeClosed(1, 2_000_000).sum();
        long paralel = LongStream.rangeClosed(1, 2_000_000).parallel().sum();
        assertThat(paralel).isEqualTo(seri);

        Set<String> namaThread = ConcurrentHashMap.newKeySet();
        IntStream.range(0, 50_000).parallel().forEach(i -> namaThread.add(Thread.currentThread().getName()));
        String pemanggil = Thread.currentThread().getName();
        assertThat(namaThread).allMatch(n -> n.equals(pemanggil) || n.startsWith("ForkJoinPool.commonPool-worker-"));
    }

    @Test
    void parallelSalahUntukReduceYangTidakAsosiatifAtauIdentitasPalsu() {
        assumeTrue(ForkJoinPool.getCommonPoolParallelism() > 1, "butuh lebih dari 1 core");
        int seri = IntStream.rangeClosed(1, 1_000).reduce(0, (a, b) -> a - b);
        int paralel = IntStream.rangeClosed(1, 1_000).parallel().reduce(0, (a, b) -> a - b);
        assertThat(seri).isEqualTo(-500_500);
        assertThat(paralel).isNotEqualTo(seri);                 // pengurangan tidak asosiatif

        int identitasSalah = IntStream.rangeClosed(1, 1_000).parallel().reduce(10, Integer::sum);
        assertThat(identitasSalah).isGreaterThan(500_500 + 10);   // 10 ditambahkan sekali per potongan
    }
}
