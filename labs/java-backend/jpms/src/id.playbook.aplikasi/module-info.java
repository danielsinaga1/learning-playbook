module id.playbook.aplikasi {
    requires id.playbook.kanal;                          // hanya API; tidak tahu modul QRIS atau VA sama sekali
    uses id.playbook.kanal.KanalPembayaran;              // wajib untuk ServiceLoader.load(KanalPembayaran.class)
}
