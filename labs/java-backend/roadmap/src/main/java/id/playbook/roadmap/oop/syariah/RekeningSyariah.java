package id.playbook.roadmap.oop.syariah;

import id.playbook.roadmap.oop.inti.RekeningInti;

public class RekeningSyariah extends RekeningInti {

    public void bagiHasil(long nisbah) {
        saldo += nisbah;                       // boleh: member protected milik objek ini sendiri
        catatMutasi("bagi hasil " + nisbah);
        // kodeCabang = "002";                 // error: package-private tidak terlihat dari paket lain
    }

    public void samakanSaldo(RekeningSyariah lain) {
        saldo = lain.saldo;                    // boleh: referensinya bertipe subclass ini
    }

    // public void samakanSaldo(RekeningInti lain) {
    //     saldo = lain.saldo;                 // error: dari paket lain, protected tidak bisa diakses
    // }                                       //        lewat referensi bertipe class induk
}
