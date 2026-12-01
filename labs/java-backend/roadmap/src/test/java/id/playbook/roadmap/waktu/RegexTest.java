package id.playbook.roadmap.waktu;

import org.junit.jupiter.api.Test;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;

class RegexTest {

    @Test
    void matchesDanFindBerbeda() {
        assertThat(PolaTransaksi.rekeningValid("1234567890")).isTrue();
        assertThat(PolaTransaksi.rekeningValid("12345678901")).isFalse();      // 11 digit: matches gagal
        assertThat(Pattern.compile("\\d{10}").matcher("12345678901").find()).isTrue();   // find tetap ketemu
        assertThat(PolaTransaksi.ponselValid("+6281234567890")).isTrue();
        assertThat(PolaTransaksi.ponselValid("081234567")).isTrue();
        assertThat(PolaTransaksi.ponselValid("0712345678")).isFalse();
    }

    @Test
    void namedGroupUntukMembacaBeritaTransfer() {
        var instruksi = PolaTransaksi.baca("Mohon diproses: TRF 1500000 KE 1234567890 REF:INV2026A1").orElseThrow();
        assertThat(instruksi.nominal()).isEqualByComparingTo("1500000");
        assertThat(instruksi.tujuan()).isEqualTo("1234567890");
        assertThat(instruksi.referensi()).isEqualTo("INV2026A1");
        assertThat(PolaTransaksi.baca("TRF satu juta KE siti")).isEmpty();
    }

    @Test
    void replaceAllDenganBackreference() {
        assertThat(PolaTransaksi.samarkanKartu("kartu 4111111111111111 berhasil"))
                .isEqualTo("kartu 411111******1111 berhasil");
    }

    @Test
    void jebakanSplit() {
        assertThat("1.500.000".split(".")).isEmpty();                 // "." = sembarang karakter
        assertThat("1.500.000".split("\\.")).containsExactly("1", "500", "000");
        assertThat("1.500.000".split(Pattern.quote("."))).containsExactly("1", "500", "000");
        assertThat("A;B;;".split(";")).containsExactly("A", "B");      // string kosong di akhir dibuang
        assertThat("A;B;;".split(";", -1)).containsExactly("A", "B", "", "");
    }

    @Test
    void greedyDanReluctant() {
        String html = "<b>Rp</b> <b>50.000</b>";
        Matcher rakus = Pattern.compile("<b>(.*)</b>").matcher(html);
        Matcher hemat = Pattern.compile("<b>(.*?)</b>").matcher(html);
        assertThat(rakus.find()).isTrue();
        assertThat(rakus.group(1)).isEqualTo("Rp</b> <b>50.000");     // .* mengambil sebanyak mungkin
        assertThat(hemat.find()).isTrue();
        assertThat(hemat.group(1)).isEqualTo("Rp");                    // .*? sesedikit mungkin
    }

    @Test
    void replaceAllMenafsirkanDolarDiPengganti() {
        String templat = "Biaya: {biaya}";
        assertThat(templat.replace("{biaya}", "$5")).isEqualTo("Biaya: $5");              // replace: literal
        assertThat(templat.replaceAll("\\{biaya}", Matcher.quoteReplacement("$5"))).isEqualTo("Biaya: $5");
        // templat.replaceAll("\\{biaya}", "$5") -> IndexOutOfBoundsException: No group 5
    }
}
