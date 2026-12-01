package id.playbook.roadmap.waktu;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Pattern di-compile sekali (static final) lalu dipakai ulang; objek Pattern thread-safe, Matcher tidak. */
public final class PolaTransaksi {

    private static final Pattern NOMOR_REKENING = Pattern.compile("\\d{10}");
    private static final Pattern PONSEL = Pattern.compile("(?:\\+62|62|0)8[1-9]\\d{6,10}");
    private static final Pattern BERITA_TRANSFER =
            Pattern.compile("TRF (?<nominal>\\d{1,12}) KE (?<tujuan>\\d{10}) REF:(?<ref>[A-Z0-9]{6,12})");
    private static final Pattern NOMOR_KARTU = Pattern.compile("\\b(\\d{6})\\d{6}(\\d{4})\\b");

    private PolaTransaksi() {
    }

    public record Instruksi(BigDecimal nominal, String tujuan, String referensi) {
    }

    public static boolean rekeningValid(String nomor) {
        return NOMOR_REKENING.matcher(nomor).matches();          // matches: seluruh string harus cocok
    }

    public static boolean ponselValid(String nomor) {
        return PONSEL.matcher(nomor).matches();
    }

    public static Optional<Instruksi> baca(String berita) {
        Matcher m = BERITA_TRANSFER.matcher(berita);
        if (!m.find()) return Optional.empty();                  // find: cari di bagian mana pun
        return Optional.of(new Instruksi(new BigDecimal(m.group("nominal")), m.group("tujuan"), m.group("ref")));
    }

    public static String samarkanKartu(String teks) {
        return NOMOR_KARTU.matcher(teks).replaceAll("$1******$2");
    }
}
