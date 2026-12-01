package id.playbook.roadmap.refleksi;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.StringJoiner;

/** Membuat ringkasan objek untuk log: field bertanda @Sensitif disamarkan. Cara kerjanya mirip library logging/serializer. */
public final class Penyamar {

    private Penyamar() {
    }

    public static String ringkas(Object objek) {
        Class<?> tipe = objek.getClass();
        StringJoiner hasil = new StringJoiner(", ", tipe.getSimpleName() + "[", "]");
        for (Field f : tipe.getDeclaredFields()) {                 // semua field yang dideklarasikan, termasuk private
            if (Modifier.isStatic(f.getModifiers())) continue;
            f.setAccessible(true);                                  // boleh: class ini ada di modul (unnamed) yang sama
            Object nilai = baca(f, objek);
            Anotasi.Sensitif sensitif = f.getAnnotation(Anotasi.Sensitif.class);
            hasil.add(f.getName() + "=" + (sensitif == null ? nilai : samarkan(String.valueOf(nilai), sensitif.tampil())));
        }
        return hasil.toString();
    }

    private static Object baca(Field f, Object objek) {
        try {
            return f.get(objek);
        } catch (IllegalAccessException e) {
            throw new IllegalStateException(e);
        }
    }

    static String samarkan(String teks, int tampil) {
        if (teks.length() <= tampil) return "*".repeat(teks.length());
        return "*".repeat(teks.length() - tampil) + teks.substring(teks.length() - tampil);
    }
}
