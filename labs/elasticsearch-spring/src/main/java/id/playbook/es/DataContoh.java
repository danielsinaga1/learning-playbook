package id.playbook.es;

import id.playbook.es.merchant.SaranMerchant;
import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import java.util.List;

/** Data fiktif Bank Nusantara. Rekening, nama, dan merchant tidak nyata. */
public final class DataContoh {

    public static final String REKENING_ANDI = "1234567890";
    public static final String REKENING_SARI = "9876543210";

    private DataContoh() {
    }

    public static List<Transaksi> transaksi() {
        return List.of(
                trx("TRX-A01", REKENING_ANDI, "Pembayaran QRIS Kopi Kebun Kita", "Kopi Kebun Kita", "QRIS", "BERHASIL", 28_000, "2026-10-01T01:15:00Z"),
                trx("TRX-A02", REKENING_ANDI, "Pembayaran QRIS Kopi Pagi Cerah", "Kopi Pagi Cerah", "QRIS", "BERHASIL", 35_000, "2026-10-02T00:30:00Z"),
                trx("TRX-A03", REKENING_ANDI, "Transfer BI-FAST ke Sari", null, "BI-FAST", "BERHASIL", 1_500_000, "2026-10-03T03:00:00Z"),
                trx("TRX-A04", REKENING_ANDI, "Pembayaran tagihan listrik prabayar", "Token Listrik Nusantara", "VA", "BERHASIL", 200_000, "2026-10-05T12:00:00Z"),
                trx("TRX-A05", REKENING_ANDI, "Pembelian obat di Apotek Sehat Selalu", "Apotek Sehat Selalu", "KARTU", "BERHASIL", 87_500, "2026-10-07T09:45:00Z"),
                trx("TRX-A06", REKENING_ANDI, "Tarik tunai ATM", null, "ATM", "BERHASIL", 500_000, "2026-10-10T04:20:00Z"),
                trx("TRX-A07", REKENING_ANDI, "Pembayaran QRIS Kopi Kebun Kita", "Kopi Kebun Kita", "QRIS", "GAGAL", 28_000, "2026-10-12T01:10:00Z"),
                trx("TRX-A08", REKENING_ANDI, "Pembayaran QRIS Warung Makan Bu Sri", "Warung Makan Bu Sri", "QRIS", "BERHASIL", 150_000, "2026-10-15T05:00:00Z"),
                trx("TRX-A09", REKENING_ANDI, "Top up dompet digital", "Dompet Nusa", "VA", "PENDING", 100_000, "2026-10-31T16:59:59Z"),
                trx("TRX-A10", REKENING_ANDI, "Transfer BI-FAST dari Budi", null, "BI-FAST", "BERHASIL", 750_000, "2026-10-31T18:30:00Z"),   // 1 Nov 01.30 WIB
                trx("TRX-B01", REKENING_SARI, "Transfer BI-FAST ke Andi", null, "BI-FAST", "BERHASIL", 2_500_000, "2026-10-04T02:00:00Z"),
                trx("TRX-B02", REKENING_SARI, "Pembayaran QRIS Kopi Kebun Kita", "Kopi Kebun Kita", "QRIS", "BERHASIL", 30_000, "2026-10-06T01:00:00Z"),
                trx("TRX-B03", REKENING_SARI, "Pembelian obat di Apotek Bunda Sejahtera", "Apotek Bunda Sejahtera", "KARTU", "BERHASIL", 64_000, "2026-10-08T10:00:00Z"),
                trx("TRX-B04", REKENING_SARI, "Pembayaran tagihan listrik pascabayar", "Token Listrik Nusantara", "VA", "BERHASIL", 350_000, "2026-10-20T03:00:00Z"));
    }

    public static List<SaranMerchant> merchant() {
        return List.of(
                new SaranMerchant("M01", "Kopi Kebun Kita", "Kafe", "Bandung"),
                new SaranMerchant("M02", "Kopi Pagi Cerah", "Kafe", "Jakarta"),
                new SaranMerchant("M03", "Kopi Kelana", "Kafe", "Medan"),
                new SaranMerchant("M04", "Kopi Senja Raya", "Kafe", "Surabaya"),
                new SaranMerchant("M05", "Kopi Tepi Sawah", "Kafe", "Yogyakarta"),
                new SaranMerchant("M06", "Kopi Daun Hijau", "Kafe", "Bogor"),
                new SaranMerchant("M07", "Kopitiam Nusa", "Kafe", "Pontianak"),
                new SaranMerchant("M08", "Apotek Sehat Selalu", "Apotek", "Jakarta"),
                new SaranMerchant("M09", "Apotek Bunda Sejahtera", "Apotek", "Bekasi"),
                new SaranMerchant("M10", "Warung Makan Bu Sri", "Restoran", "Semarang"),
                new SaranMerchant("M11", "Token Listrik Nusantara", "Utilitas", "Jakarta"),
                new SaranMerchant("M12", "Bengkel Maju Jaya", "Otomotif", "Depok"),
                new SaranMerchant("M13", "Toko Buku Pena", "Buku", "Malang"),
                new SaranMerchant("M14", "Kebun Buah Segar", "Toko Buah", "Malang"));
    }

    private static Transaksi trx(String id, String rekening, String keterangan, String merchant,
                                 String kanal, String status, long nominal, String waktu) {
        return new Transaksi(id, rekening, keterangan, merchant, kanal, status, nominal, Instant.parse(waktu));
    }
}
