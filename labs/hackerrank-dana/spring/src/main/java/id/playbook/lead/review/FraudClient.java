package id.playbook.lead.review;

/** Layanan fraud eksternal: panggilan jaringan, bisa lambat atau gagal. */
public interface FraudClient {

    /** Melempar exception bila transaksi ditolak. */
    void periksa(String akun, long jumlah);
}
