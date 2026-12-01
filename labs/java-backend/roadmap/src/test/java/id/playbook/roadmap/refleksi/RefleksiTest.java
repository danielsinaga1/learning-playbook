package id.playbook.roadmap.refleksi;

import id.playbook.roadmap.refleksi.Domain.DataNasabah;
import id.playbook.roadmap.refleksi.Domain.LayananTransfer;
import id.playbook.roadmap.refleksi.Domain.LayananTransferBank;
import id.playbook.roadmap.refleksi.Domain.NasabahPrioritas;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.lang.reflect.InaccessibleObjectException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.lang.reflect.UndeclaredThrowableException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RefleksiTest {

    @Test
    void anotasiDibacaSaatRuntimeUntukMenyamarkanLog() {
        DataNasabah n = new DataNasabah("Siti Rahma", "3273014501900001", "081234567890");
        assertThat(Penyamar.ringkas(n)).isEqualTo("DataNasabah[nama=Siti Rahma, nik=************0001, noPonsel=**********90]");
    }

    @Test
    void retensiMenentukanApaYangTerlihatLewatRefleksi() throws Exception {
        Class<DataNasabah> c = DataNasabah.class;
        assertThat(c.getAnnotation(Anotasi.Domain.class).value()).isEqualTo("nasabah");
        assertThat(c.getAnnotation(Anotasi.JejakBuild.class)).isNull();                   // RetentionPolicy.CLASS
        assertThat(NasabahPrioritas.class.getAnnotation(Anotasi.Domain.class)).isNotNull();   // @Inherited

        Method lama = LayananTransferBank.class.getMethod("transferLama", String.class, String.class);
        Deprecated d = lama.getAnnotation(Deprecated.class);
        assertThat(d.since()).isEqualTo("2.0");
        assertThat(d.forRemoval()).isTrue();
        Method saldo = LayananTransferBank.class.getMethod("saldo", String.class);
        assertThat(saldo.getAnnotationsByType(Anotasi.Jadwal.class))                    // @Repeatable
                .extracting(Anotasi.Jadwal::value).containsExactly("08:00", "16:00");
        assertThat(saldo.getAnnotation(Override.class)).isNull();                         // @Override retensi SOURCE
    }

    @Test
    void declaredFieldsTermasukPrivateFieldsHanyaPublic() {
        assertThat(Arrays.stream(DataNasabah.class.getDeclaredFields()).map(f -> f.getName()))
                .containsExactlyInAnyOrder("SUMBER", "nama", "nik", "noPonsel");
        assertThat(DataNasabah.class.getFields()).isEmpty();                              // tidak ada field public
    }

    @Test
    void enkapsulasiKuatJdkMenolakSetAccessible() throws Exception {
        var value = String.class.getDeclaredField("value");
        assertThatThrownBy(() -> value.setAccessible(true))
                .isInstanceOf(InaccessibleObjectException.class)
                .hasMessageContaining("module java.base does not \"opens java.lang\" to unnamed module");
    }

    @Test
    void methodInvokeMembungkusExceptionTarget() throws Exception {
        Method transfer = LayananTransfer.class.getMethod("transfer", String.class, String.class, BigDecimal.class);
        Object hasil = transfer.invoke(new LayananTransferBank(), "1111112222", "3333334444", new BigDecimal("50000"));
        assertThat(hasil).isEqualTo("TRX-2222-4444");
        assertThatThrownBy(() -> transfer.invoke(new LayananTransferBank(), "1111112222", "3333334444", BigDecimal.ZERO))
                .isInstanceOf(InvocationTargetException.class)
                .hasCauseInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void dynamicProxyMencatatSetiapPanggilan() throws Exception {
        List<String> log = new ArrayList<>();
        LayananTransfer layanan = ProxyAudit.bungkus(LayananTransfer.class, new LayananTransferBank(), log);

        assertThat(Proxy.isProxyClass(layanan.getClass())).isTrue();
        assertThat(layanan).isNotInstanceOf(LayananTransferBank.class);        // proxy hanya mengimplementasikan interface
        assertThat(layanan.transfer("1111112222", "3333334444", new BigDecimal("50000"))).isEqualTo("TRX-2222-4444");
        assertThatThrownBy(() -> layanan.saldo("0000000001")).isInstanceOf(IOException.class);   // exception asli
        assertThat(log).containsExactly(
                "mulai TRANSFER [1111112222, 3333334444, 50000]", "selesai TRANSFER",
                "mulai saldo [0000000001]", "gagal saldo: core banking tidak merespons");
    }

    @Test
    void handlerYangTidakMembukaInvocationTargetException() {
        LayananTransfer salah = ProxyAudit.bungkusSalah(LayananTransfer.class, new LayananTransferBank());
        assertThatThrownBy(() -> salah.saldo("0000000001"))
                .isInstanceOf(UndeclaredThrowableException.class)                   // pemanggil tidak mengira ini
                .hasCauseInstanceOf(InvocationTargetException.class);
    }
}
