package id.playbook.roadmap.jaringan;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Logika otorisasi kartu (data fiktif). Kode balasan mengikuti field 39 ISO 8583. */
public final class Otorisasi {

    private final Map<String, AtomicLong> saldoPerKartu = new ConcurrentHashMap<>();

    public Otorisasi isi(String kartu, long saldo) {
        saldoPerKartu.put(kartu, new AtomicLong(saldo));
        return this;
    }

    /** Permintaan "AUTH|nomorKartu|nominal". Balasan: 00 disetujui, 14 kartu tidak valid, 30 format salah, 51 saldo kurang. */
    public String proses(String permintaan) {
        String[] bagian = permintaan.split("\\|");
        if (bagian.length != 3 || !bagian[0].equals("AUTH") || !bagian[2].matches("\\d{1,12}")) return "30";
        AtomicLong saldo = saldoPerKartu.get(bagian[1]);
        if (saldo == null) return "14";
        long nominal = Long.parseLong(bagian[2]);
        long sebelum = saldo.getAndUpdate(s -> s >= nominal ? s - nominal : s);   // atomik, tanpa lock
        return sebelum >= nominal ? "00" : "51";
    }

    public long saldo(String kartu) {
        return saldoPerKartu.get(kartu).get();
    }
}
