package id.playbook.es.merchant;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Menjaga index saran tetap sinkron dengan master merchant.
 * ID dokumen = ID merchant, jadi save() bersifat upsert: event yang terkirim dua kali
 * tidak membuat duplikat. Di produksi: @TransactionalEventListener(AFTER_COMMIT) atau
 * outbox/antrian pesan, ditambah rekonsiliasi terjadwal untuk event yang hilang.
 */
@Component
class PengindeksSaranMerchant {

    private final SaranMerchantRepository repository;

    PengindeksSaranMerchant(SaranMerchantRepository repository) {
        this.repository = repository;
    }

    @EventListener
    void saat(MerchantBerubah event) {
        if (event.dihapus()) {
            repository.deleteById(event.id());
        } else {
            repository.save(new SaranMerchant(event.id(), event.nama(), event.kategori(), event.kota()));
        }
    }
}
