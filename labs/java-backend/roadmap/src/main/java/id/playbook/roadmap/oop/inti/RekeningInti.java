package id.playbook.roadmap.oop.inti;

import java.util.ArrayList;
import java.util.List;

public class RekeningInti {

    private final List<String> mutasi = new ArrayList<>();   // private: hanya class ini
    protected long saldo;                                       // protected: paket ini + subclass di paket mana pun
    String kodeCabang = "001";                                  // package-private (tanpa modifier): hanya paket ini

    protected void catatMutasi(String keterangan) {
        mutasi.add(keterangan + " -> saldo " + saldo);
    }

    public List<String> mutasi() {
        return List.copyOf(mutasi);
    }
}
