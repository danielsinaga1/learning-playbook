package id.playbook.roadmap.waktu;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Set;

/**
 * Tanggal efektif transfer: sebelum cut-off di hari kerja berlaku hari ini, selain itu hari kerja berikutnya.
 * Jam cut-off dan daftar libur di sini contoh. Clock disuntikkan supaya bisa diuji dan tidak bergantung zona server.
 */
public final class JamOperasional {

    public static final ZoneId WIB = ZoneId.of("Asia/Jakarta");
    private static final LocalTime CUTOFF = LocalTime.of(15, 0);

    private final Clock clock;
    private final Set<LocalDate> libur;

    public JamOperasional(Clock clock, Set<LocalDate> libur) {
        this.clock = clock;
        this.libur = Set.copyOf(libur);
    }

    public boolean hariKerja(LocalDate tanggal) {
        DayOfWeek hari = tanggal.getDayOfWeek();
        return hari != DayOfWeek.SATURDAY && hari != DayOfWeek.SUNDAY && !libur.contains(tanggal);
    }

    public LocalDate hariKerjaBerikutnya(LocalDate tanggal) {
        LocalDate t = tanggal.plusDays(1);
        while (!hariKerja(t)) t = t.plusDays(1);
        return t;
    }

    public LocalDate tanggalEfektif() {
        ZonedDateTime sekarang = ZonedDateTime.now(clock.withZone(WIB));   // selalu dihitung di WIB
        LocalDate hariIni = sekarang.toLocalDate();
        if (hariKerja(hariIni) && sekarang.toLocalTime().isBefore(CUTOFF)) return hariIni;
        return hariKerjaBerikutnya(hariIni);
    }
}
