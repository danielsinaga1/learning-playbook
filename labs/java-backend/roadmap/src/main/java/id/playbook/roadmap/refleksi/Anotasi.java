package id.playbook.roadmap.refleksi;

import java.lang.annotation.ElementType;
import java.lang.annotation.Inherited;
import java.lang.annotation.Repeatable;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Kumpulan anotasi buatan sendiri untuk lab; masing-masing menunjukkan satu meta-anotasi. */
public final class Anotasi {

    private Anotasi() {
    }

    /** Disimpan sampai runtime dan hanya boleh di field. */
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.FIELD)
    public @interface Sensitif {
        int tampil() default 4;          // elemen anotasi: primitif, String, Class, enum, anotasi, atau array-nya
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface Audit {
        String aksi();
    }

    /** Retensi CLASS (default): ada di file .class, tetapi tidak terlihat lewat refleksi. */
    @Retention(RetentionPolicy.CLASS)
    @Target(ElementType.TYPE)
    public @interface JejakBuild {
    }

    /** @Inherited: anotasi di class induk ikut terbaca di subclass (hanya untuk anotasi class, bukan interface). */
    @Inherited
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.TYPE)
    public @interface Domain {
        String value();
    }

    @Repeatable(DaftarJadwal.class)
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface Jadwal {
        String value();
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface DaftarJadwal {
        Jadwal[] value();
    }
}
