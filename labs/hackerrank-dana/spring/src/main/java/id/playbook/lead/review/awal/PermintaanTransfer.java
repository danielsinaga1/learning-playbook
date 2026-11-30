package id.playbook.lead.review.awal;

public record PermintaanTransfer(
        String idTransaksi,
        String dari,
        String ke,
        long jumlah,
        String catatan,
        String pin) {
}
