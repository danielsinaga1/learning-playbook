module id.playbook.kanal.qris {
    requires id.playbook.kanal;
    provides id.playbook.kanal.KanalPembayaran with id.playbook.kanal.qris.KanalQris;
}
