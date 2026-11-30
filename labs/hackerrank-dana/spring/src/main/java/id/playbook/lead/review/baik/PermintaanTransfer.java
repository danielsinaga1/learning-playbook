package id.playbook.lead.review.baik;

/** PIN sudah diverifikasi di lapisan autentikasi, jadi tidak ikut masuk ke layanan transfer. */
public record PermintaanTransfer(
        String idTransaksi,
        String dari,
        String ke,
        long jumlah,
        String catatan) {
}
