package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import tools.jackson.databind.json.JsonMapper;

@AutoConfigureMockMvc
@ExtendWith(OutputCaptureExtension.class)
class ControllerTest extends UjiDenganElasticsearch {

    static final String MUTASI = "/api/rekening/" + REKENING_ANDI + "/transaksi";

    @Autowired
    MockMvcTester mvc;

    @Autowired
    JsonMapper jsonMapper;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
        siapkanSaranMerchant();
    }

    @Test
    void tanpaFilterOpsionalMengembalikanMutasiTerbaruDulu() {
        var hasil = assertThat(mvc.get().uri(MUTASI + "?ukuran=3")).hasStatusOk().bodyJson();

        hasil.extractingPath("$.content.length()").isEqualTo(3);
        hasil.extractingPath("$.content[0].id").isEqualTo("TRX-A10");
        hasil.extractingPath("$.page.number").isEqualTo(0);
        hasil.extractingPath("$.page.totalElements").isEqualTo(10);
        hasil.extractingPath("$.page.totalPages").isEqualTo(4);
        hasil.doesNotHavePath("$.content[0].rekening");   // DTO, bukan dokumen index
    }

    @Test
    void filterOpsionalBolehDiisiSebagian() {
        assertThat(mvc.get().uri(MUTASI + "?q=kopi&kanal=QRIS")).hasStatusOk()
                .bodyJson().extractingPath("$.page.totalElements").isEqualTo(3);
        assertThat(mvc.get().uri(MUTASI + "?q=kopi&kanal=QRIS&min=30000")).hasStatusOk()
                .bodyJson().extractingPath("$.content[*].id").isEqualTo(List.of("TRX-A02"));
    }

    @Test
    void inputTidakValidDijawab400() {
        assertThat(mvc.get().uri(MUTASI + "?min=500000&max=1000")).hasStatus(400);         // min > max
        assertThat(mvc.get().uri(MUTASI + "?urut=keterangan,asc")).hasStatus(400);         // di luar allowlist
        assertThat(mvc.get().uri(MUTASI + "?urut=nominal,naik")).hasStatus(400);           // arah tidak dikenal
        assertThat(mvc.get().uri(MUTASI + "?ukuran=1000000")).hasStatus(400);              // ukuran maksimal 100
        assertThat(mvc.get().uri(MUTASI + "?halaman=100&ukuran=100")).hasStatus(400);      // melewati 10.000
        assertThat(mvc.get().uri(MUTASI + "?halaman=-1")).hasStatus(400);
    }

    @Test
    void pageYangDikembalikanLangsungMemakaiBentukLamaDanMemicuPeringatan(CapturedOutput output) {
        String json = jsonMapper.writeValueAsString(new PageImpl<>(List.of("a", "b"), PageRequest.of(0, 2), 5));

        assertThat(json).contains("\"pageable\"", "\"totalElements\":5", "\"last\":false", "\"numberOfElements\":2");
        assertThat(output).contains("Serializing PageImpl instances as-is is not supported");
    }

    @Test
    void saranMerchantMinimalDuaHurufDanMaksimalLima() {
        assertThat(mvc.get().uri("/api/merchant/saran?q=k")).hasStatus(400);
        assertThat(mvc.get().uri("/api/merchant/saran?q=kop")).hasStatusOk()
                .bodyJson().extractingPath("$.length()").isEqualTo(5);
    }

    @Test
    void pencarianMerchantToleranSalahKetik() {
        assertThat(mvc.get().uri("/api/merchant/cari?nama=apotik")).hasStatusOk()
                .bodyJson().extractingPath("$[*].nama")
                .asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.LIST)
                .containsExactlyInAnyOrder("Apotek Sehat Selalu", "Apotek Bunda Sejahtera");
    }
}
