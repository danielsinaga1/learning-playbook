package id.playbook.roadmap.io;

import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InvalidClassException;
import java.io.ObjectInputFilter;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SerialisasiTest {

    static byte[] tulis(Object o) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(o);
        }
        return bytes.toByteArray();
    }

    static Object baca(byte[] data, ObjectInputFilter filter) throws IOException, ClassNotFoundException {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            if (filter != null) in.setObjectInputFilter(filter);
            return in.readObject();
        }
    }

    @Test
    void fieldTransientHilangDanKonstruktorTidakDipanggil() throws Exception {
        SesiNasabah asal = new SesiNasabah("CIF-001", "123456", List.of("1111111111"));
        int sebelum = SesiNasabah.jumlahKonstruktor;

        SesiNasabah hasil = (SesiNasabah) baca(tulis(asal), null);

        assertThat(hasil.idNasabah()).isEqualTo("CIF-001");
        assertThat(hasil.rekening()).containsExactly("1111111111");
        assertThat(hasil.pin()).isNull();                                 // transient: tidak pernah ditulis
        assertThat(SesiNasabah.jumlahKonstruktor).isEqualTo(sebelum);     // objek dibuat tanpa konstruktor
    }

    @Test
    void recordDibangunUlangLewatKonstruktorKanonik() throws Exception {
        SesiNasabah.TokenSesi token = new SesiNasabah.TokenSesi("TOK-1", Instant.parse("2026-12-01T10:00:00Z"));
        int sebelum = SesiNasabah.TokenSesi.jumlahKonstruktor;

        Object hasil = baca(tulis(token), null);

        assertThat(hasil).isEqualTo(token);
        assertThat(SesiNasabah.TokenSesi.jumlahKonstruktor).isEqualTo(sebelum + 1);   // validasi ikut berjalan
    }

    @Test
    void filterDeserialisasiMenolakClassDiLuarDaftar() throws Exception {
        // izinkan yang disebut, tolak sisanya (!*). java.lang.Object wajib ada: ArrayList.readObject membuat
        // Object[] dan untuk array yang dicocokkan filter adalah tipe elemennya.
        ObjectInputFilter hanyaSesi = ObjectInputFilter.Config.createFilter(
                "id.playbook.roadmap.io.SesiNasabah;java.util.ArrayList;java.lang.Object;!*");

        SesiNasabah sesi = new SesiNasabah("CIF-001", "123456", List.of("1111111111"));
        assertThat(baca(tulis(sesi), hanyaSesi)).isInstanceOf(SesiNasabah.class);

        HashMap<String, String> kiriman = new HashMap<>();                         // anggap datang dari luar
        kiriman.put("x", "y");
        byte[] dariLuar = tulis(kiriman);
        assertThatThrownBy(() -> baca(dariLuar, hanyaSesi))
                .isInstanceOf(InvalidClassException.class)
                .hasMessageContaining("REJECTED");
    }
}
