/** API kanal pembayaran. Hanya paket yang di-export yang bisa dipakai modul lain saat kompilasi. */
module id.playbook.kanal {
    exports id.playbook.kanal;           // API publik: interface KanalPembayaran
    opens id.playbook.kanal.dto;         // tidak di-export, tetapi boleh direfleksi (mis. oleh JSON mapper)
    // id.playbook.kanal.internal: tidak di-export dan tidak di-opens -> benar-benar tersembunyi
}
