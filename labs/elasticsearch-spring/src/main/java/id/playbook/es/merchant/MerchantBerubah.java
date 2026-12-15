package id.playbook.es.merchant;

/** Event dari sistem master merchant: dibuat, diubah, atau dihapus. */
public record MerchantBerubah(String id, String nama, String kategori, String kota, boolean dihapus) {

    public static MerchantBerubah disimpan(String id, String nama, String kategori, String kota) {
        return new MerchantBerubah(id, nama, kategori, kota, false);
    }

    public static MerchantBerubah dihapus(String id) {
        return new MerchantBerubah(id, null, null, null, true);
    }
}
