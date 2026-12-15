package id.playbook.es;

import id.playbook.es.merchant.SaranMerchantRepository;
import id.playbook.es.transaksi.TransaksiRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Pengisi data contoh, hanya aktif di profil "contoh".
 * save() dengan ID yang sudah ada MENGGANTI dokumen, jadi loader yang jalan di setiap start
 * akan menimpa perubahan manual. Karena itu: lewati kalau index sudah berisi.
 */
@Component
@Profile("contoh")
class MuatDataContoh implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(MuatDataContoh.class);

    private final TransaksiRepository transaksi;
    private final SaranMerchantRepository saran;

    MuatDataContoh(TransaksiRepository transaksi, SaranMerchantRepository saran) {
        this.transaksi = transaksi;
        this.saran = saran;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (transaksi.count() > 0) {
            log.info("Data contoh dilewati: index sudah berisi {} dokumen", transaksi.count());
            return;
        }
        transaksi.saveAll(DataContoh.transaksi());
        saran.saveAll(DataContoh.merchant());
        log.info("Data contoh dimuat: {} transaksi, {} merchant", transaksi.count(), saran.count());
    }
}
