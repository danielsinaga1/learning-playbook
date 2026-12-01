package id.playbook.aplikasi;

import id.playbook.kanal.KanalPembayaran;

import java.lang.reflect.Field;
import java.lang.reflect.InaccessibleObjectException;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.ServiceLoader;

public class Utama {

    public static void main(String[] args) throws Exception {
        BigDecimal nominal = new BigDecimal("150000");
        List<KanalPembayaran> kanal = ServiceLoader.load(KanalPembayaran.class).stream()
                .map(ServiceLoader.Provider::get)
                .sorted(Comparator.comparing(KanalPembayaran::kode))     // urutan provider tidak dijamin
                .toList();
        System.out.println("Kanal ditemukan lewat ServiceLoader: " + kanal.size());
        for (KanalPembayaran k : kanal) {
            System.out.printf("  %-5s biaya untuk %s = %s (modul %s)%n",
                    k.kode(), nominal, k.biaya(nominal), k.getClass().getModule().getName());
        }

        // Paket dto: tidak di-export (tidak bisa di-import), tetapi di-opens -> refleksi dalam boleh
        Object permintaan = Class.forName("id.playbook.kanal.dto.Permintaan")
                .getConstructor(BigDecimal.class).newInstance(nominal);
        Field f = permintaan.getClass().getDeclaredField("nominal");
        f.setAccessible(true);
        System.out.println("Refleksi ke paket yang di-opens: nominal=" + f.get(permintaan));

        // Paket internal: tidak di-export dan tidak di-opens -> ditolak saat runtime
        try {
            Field pola = Class.forName("id.playbook.kanal.internal.Validasi").getDeclaredField("POLA_REKENING");
            pola.setAccessible(true);
        } catch (InaccessibleObjectException e) {
            System.out.println("Refleksi ke paket internal ditolak: " + e.getMessage());
        }
    }
}
