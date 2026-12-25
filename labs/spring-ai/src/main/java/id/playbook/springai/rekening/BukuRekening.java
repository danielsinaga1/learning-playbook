package id.playbook.springai.rekening;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Repository;

/** Pengganti database supaya lab fokus ke Spring AI. Semua rekening fiktif. */
@Repository
public class BukuRekening {

    public record Transfer(String dari, String ke, long nominal) {}

    private final Map<String, Rekening> rekening = new ConcurrentHashMap<>();
    private final List<Transfer> transfer = new CopyOnWriteArrayList<>();

    BukuRekening() {
        isiUlang();
    }

    public void isiUlang() {
        transfer.clear();
        for (var r : List.of(new Rekening("1111000011", "budi", 5_000_000),
                new Rekening("2222000022", "siti", 87_500_000))) {
            rekening.put(r.nomor(), r);
        }
    }

    public Optional<Rekening> cari(String nomor) {
        return Optional.ofNullable(rekening.get(nomor));
    }

    /** Hanya mengembalikan rekening milik nasabah itu; milik orang lain dianggap tidak ada. */
    public Optional<Rekening> cariMilik(String nasabah, String nomor) {
        return cari(nomor).filter(r -> r.pemilik().equals(nasabah));
    }

    public synchronized void pindahkan(String nasabah, String dari, String ke, long nominal) {
        Rekening asal = cariMilik(nasabah, dari).orElseThrow(RekeningTidakDitemukan::new);
        if (nominal <= 0 || asal.saldo() < nominal) {
            throw new TransferDitolak("Nominal tidak valid atau saldo tidak cukup.");
        }
        rekening.put(dari, new Rekening(dari, nasabah, asal.saldo() - nominal));
        rekening.computeIfPresent(ke, (n, r) -> new Rekening(n, r.pemilik(), r.saldo() + nominal));
        transfer.add(new Transfer(dari, ke, nominal));
    }

    public List<Transfer> riwayatTransfer() {
        return List.copyOf(transfer);
    }

    /** Pesannya sampai ke model, jadi jangan memuat detail internal. */
    public static class RekeningTidakDitemukan extends RuntimeException {
        public RekeningTidakDitemukan() {
            super("Rekening tidak ditemukan.");
        }
    }

    public static class TransferDitolak extends RuntimeException {
        public TransferDitolak(String pesan) {
            super(pesan);
        }
    }
}
