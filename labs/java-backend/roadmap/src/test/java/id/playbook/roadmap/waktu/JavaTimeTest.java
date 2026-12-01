package id.playbook.roadmap.waktu;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JavaTimeTest {

    private static JamOperasional pada(String instantUtc) {
        Clock jamServerUtc = Clock.fixed(Instant.parse(instantUtc), ZoneOffset.UTC);   // server di zona UTC
        return new JamOperasional(jamServerUtc, Set.of(LocalDate.of(2026, 12, 25)));    // libur contoh
    }

    @Test
    void cutOffDihitungDiWibWalauServerUtc() {
        assertThat(pada("2026-12-01T07:59:00Z").tanggalEfektif()).isEqualTo("2026-12-01");   // 14.59 WIB Selasa
        assertThat(pada("2026-12-01T08:00:00Z").tanggalEfektif()).isEqualTo("2026-12-02");   // 15.00 WIB
        assertThat(pada("2026-12-04T09:00:00Z").tanggalEfektif()).isEqualTo("2026-12-07");   // Jumat sore -> Senin
        assertThat(pada("2026-12-24T09:00:00Z").tanggalEfektif()).isEqualTo("2026-12-28");   // 25 libur, lalu akhir pekan
        assertThat(pada("2026-11-30T20:00:00Z").tanggalEfektif()).isEqualTo("2026-12-01");   // 03.00 WIB tgl 1
    }

    @Test
    void satuInstantTigaZonaIndonesia() {
        Instant t = Instant.parse("2026-12-01T08:00:00Z");
        assertThat(t.atZone(ZoneId.of("Asia/Jakarta")).toLocalTime()).hasToString("15:00");    // WIB  +07
        assertThat(t.atZone(ZoneId.of("Asia/Makassar")).toLocalTime()).hasToString("16:00");   // WITA +08
        assertThat(t.atZone(ZoneId.of("Asia/Jayapura")).toLocalTime()).hasToString("17:00");   // WIT  +09
        assertThat(OffsetDateTime.parse("2026-12-01T15:00:00+07:00").toInstant()).isEqualTo(t);
    }

    @Test
    void localDateTimeTidakPunyaZonaSehinggaAmbigu() {
        LocalDateTime tanpaZona = LocalDateTime.parse("2026-12-01T15:00");
        Instant bilaWib = tanpaZona.atZone(ZoneId.of("Asia/Jakarta")).toInstant();
        Instant bilaUtc = tanpaZona.atZone(ZoneOffset.UTC).toInstant();
        assertThat(Duration.between(bilaWib, bilaUtc)).isEqualTo(Duration.ofHours(7));   // beda 7 jam
    }

    @Test
    void plusMonthsMenjepitKeAkhirBulan() {
        LocalDate akad = LocalDate.of(2026, 1, 31);
        assertThat(akad.plusMonths(1)).isEqualTo("2026-02-28");
        assertThat(akad.plusMonths(1).plusMonths(1)).isEqualTo("2026-03-28");   // tanggal 31 hilang
        assertThat(akad.plusMonths(2)).isEqualTo("2026-03-31");                 // hitung dari tanggal akad
        assertThat(Period.between(akad, LocalDate.of(2026, 3, 1))).isEqualTo(Period.of(0, 1, 1));
        assertThat(ChronoUnit.DAYS.between(akad, LocalDate.of(2026, 3, 1))).isEqualTo(29);
    }

    @Test
    void periodKalenderDurationWaktuEksak() {
        ZoneId newYork = ZoneId.of("America/New_York");               // 8 Maret 2026: jam dimajukan (DST)
        ZonedDateTime sabtu = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, newYork);
        ZonedDateTime plusDuration = sabtu.plus(Duration.ofDays(1));   // tepat 24 jam
        ZonedDateTime plusPeriod = sabtu.plus(Period.ofDays(1));       // "besok, jam yang sama"
        assertThat(plusDuration.toLocalDateTime()).isEqualTo("2026-03-08T13:00");
        assertThat(plusPeriod.toLocalDateTime()).isEqualTo("2026-03-08T12:00");
        assertThat(Duration.between(sabtu, plusPeriod)).isEqualTo(Duration.ofHours(23));
        assertThat(Duration.ofMinutes(90)).hasToString("PT1H30M");
    }

    @Test
    void formatTanggalIndonesia() {
        Locale id = Locale.of("id", "ID");
        LocalDate tgl = LocalDate.of(2026, 12, 1);
        assertThat(DateTimeFormatter.ofPattern("EEEE, d MMMM uuuu", id).format(tgl)).isEqualTo("Selasa, 1 Desember 2026");
        assertThat(DateTimeFormatter.ofPattern("dd MMM uuuu", id).format(tgl)).isEqualTo("01 Des 2026");
        assertThat(DateTimeFormatter.ISO_LOCAL_DATE.format(tgl)).isEqualTo("2026-12-01");
    }

    @Test
    void jebakanPolaYyyyDanResolverSmart() {
        LocalDate akhirTahun = LocalDate.of(2026, 12, 28);
        assertThat(DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US).format(akhirTahun)).isEqualTo("2027-12-28");
        assertThat(DateTimeFormatter.ofPattern("uuuu-MM-dd", Locale.US).format(akhirTahun)).isEqualTo("2026-12-28");

        DateTimeFormatter longgar = DateTimeFormatter.ofPattern("dd/MM/uuuu");     // default ResolverStyle.SMART
        assertThat(LocalDate.parse("31/02/2026", longgar)).isEqualTo("2026-02-28"); // diperbaiki diam-diam
        DateTimeFormatter ketat = longgar.withResolverStyle(ResolverStyle.STRICT);
        assertThatThrownBy(() -> LocalDate.parse("31/02/2026", ketat)).isInstanceOf(DateTimeParseException.class);
        DateTimeFormatter ketatYyyy = DateTimeFormatter.ofPattern("dd/MM/yyyy").withResolverStyle(ResolverStyle.STRICT);
        assertThatThrownBy(() -> LocalDate.parse("01/12/2026", ketatYyyy))         // yyyy = year-of-era, butuh era
                .isInstanceOf(DateTimeParseException.class);
    }
}
