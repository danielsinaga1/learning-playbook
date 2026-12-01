package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.Locale;

import static org.assertj.core.api.Assertions.assertThat;

class FormatTest {

    private static final Locale INDONESIA = Locale.of("id", "ID");   // Java 19+; sebelumnya new Locale("id", "ID")

    @Test
    void pemisahRibuanMengikutiLocale() {
        assertThat(String.format(Locale.US, "%,d", 1_500_000)).isEqualTo("1,500,000");
        assertThat(String.format(INDONESIA, "%,d", 1_500_000)).isEqualTo("1.500.000");
        assertThat(String.format(INDONESIA, "%,.2f", 1_500_000.5)).isEqualTo("1.500.000,50");
        assertThat("%,d".formatted(1_500_000)).isNotBlank();   // tanpa Locale: memakai locale default JVM
    }

    @Test
    void formatMataUangRupiah() {
        NumberFormat rupiah = NumberFormat.getCurrencyInstance(INDONESIA);
        assertThat(rupiah.format(new BigDecimal("1500000.50"))).isEqualTo("Rp1.500.000,50");
        rupiah.setMaximumFractionDigits(0);
        rupiah.setRoundingMode(RoundingMode.HALF_EVEN);
        assertThat(rupiah.format(new BigDecimal("1500000.50"))).isEqualTo("Rp1.500.000");
        assertThat(rupiah.format(new BigDecimal("1500001.50"))).isEqualTo("Rp1.500.002");
    }

    @Test
    void paddingUntukNomorReferensiDanKolomMutasi() {
        assertThat(String.format("%010d", 12_345)).isEqualTo("0000012345");
        assertThat(String.format("|%-12s|%12s|", "TRF-001", "75.000")).isEqualTo("|TRF-001     |      75.000|");
        assertThat(String.format("%x", 255)).isEqualTo("ff");
    }

    @Test
    void persenFMembulatkanDariRepresentasiDouble() {
        assertThat(String.format("%.2f", 0.125)).isEqualTo("0.13");       // HALF_UP pada nilai desimal
        assertThat(String.format("%.2f", 2.675)).isEqualTo("2.68");
        assertThat(new BigDecimal(2.675).toPlainString()).startsWith("2.67499999");  // nilai biner sebenarnya
        BigDecimal tepat = new BigDecimal("2.675");
        assertThat(tepat.setScale(2, RoundingMode.HALF_EVEN)).isEqualByComparingTo("2.68");
        assertThat(new BigDecimal("2.665").setScale(2, RoundingMode.HALF_EVEN)).isEqualByComparingTo("2.66");
    }
}
