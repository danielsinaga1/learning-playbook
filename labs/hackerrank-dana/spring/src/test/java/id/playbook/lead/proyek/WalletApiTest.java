package id.playbook.lead.proyek;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import com.jayway.jsonpath.JsonPath;
import id.playbook.lead.proyek.Api.TransferRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MockMvcTester.MockMvcRequestBuilder;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import static org.assertj.core.api.Assertions.assertThat;

/** Gaya "hidden test" soal project HackerRank: skor = jumlah test yang lulus. */
@SpringBootTest
@AutoConfigureMockMvc
class WalletApiTest {

    @Autowired
    MockMvcTester mvc;

    @Autowired
    WalletService service;

    private MockMvcRequestBuilder postJson(String uri, String body) {
        return mvc.post().uri(uri).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockMvcRequestBuilder transfer(String key, long from, long to, long amount) {
        return postJson("/api/transfers", """
                {"fromId": %d, "toId": %d, "amount": %d}""".formatted(from, to, amount))
                .header("Idempotency-Key", key);
    }

    private long wallet(String owner, long saldoAwal) throws Exception {
        String body = postJson("/api/wallets", "{\"owner\": \"" + owner + "\"}")
                .exchange().getResponse().getContentAsString();
        long id = ((Number) JsonPath.read(body, "$.id")).longValue();
        if (saldoAwal > 0) {
            postJson("/api/wallets/" + id + "/topup", "{\"amount\": " + saldoAwal + "}").exchange();
        }
        return id;
    }

    @Test
    void buatWallet201SaldoNolDenganLocation() {
        assertThat(postJson("/api/wallets", "{\"owner\": \"Sari\"}"))
                .hasStatus(HttpStatus.CREATED)
                .headers().containsHeader("Location");
        assertThat(postJson("/api/wallets", "{\"owner\": \"Sari\"}"))
                .bodyJson().extractingPath("$.balance").isEqualTo(0);
    }

    @Test
    void ownerKosong400() {
        assertThat(postJson("/api/wallets", "{\"owner\": \"  \"}"))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.error").isEqualTo("VALIDATION_FAILED");
    }

    @Test
    void walletTidakAda404() {
        assertThat(mvc.get().uri("/api/wallets/999999"))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson().extractingPath("$.error").isEqualTo("WALLET_NOT_FOUND");
    }

    @Test
    void topUpMenambahSaldo() throws Exception {
        long id = wallet("Budi", 50_000);
        assertThat(postJson("/api/wallets/" + id + "/topup", "{\"amount\": 25000}"))
                .hasStatusOk()
                .bodyJson().extractingPath("$.balance").isEqualTo(75_000);
    }

    @Test
    void topUpNolNegatifKosongAtauBukanAngka400() throws Exception {
        long id = wallet("Citra", 0);
        for (String body : List.of("{\"amount\": 0}", "{\"amount\": -5}", "{}", "{\"amount\": \"abc\"}", "{")) {
            assertThat(postJson("/api/wallets/" + id + "/topup", body))
                    .as(body).hasStatus(HttpStatus.BAD_REQUEST)
                    .bodyJson().extractingPath("$.error").isEqualTo("VALIDATION_FAILED");
        }
    }

    @Test
    void exceptionSpringYangDitangkapSesuaiTabelMateri() throws Exception {
        long a = wallet("Umar", 10_000);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{\"amount\": -5}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MethodArgumentNotValidException.class);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{\"amount\": \"abc\"}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(HttpMessageNotReadableException.class);
        assertThat(postJson("/api/wallets/" + a + "/topup", "{").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(HttpMessageNotReadableException.class);
        assertThat(mvc.get().uri("/api/wallets/abc").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MethodArgumentTypeMismatchException.class);
        assertThat(postJson("/api/transfers", "{\"fromId\": 1, \"toId\": 2, \"amount\": 1}").exchange()
                .getMvcResult().getResolvedException()).isInstanceOf(MissingRequestHeaderException.class);
    }

    @Test
    void transferBerhasil201() throws Exception {
        long a = wallet("Dewi", 100_000);
        long b = wallet("Eko", 0);
        assertThat(transfer("k-sukses", a, b, 40_000))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson().extractingPath("$.status").isEqualTo("SUCCESS");
        assertThat(service.get(a).balance()).isEqualTo(60_000);
        assertThat(service.get(b).balance()).isEqualTo(40_000);
    }

    @Test
    void saldoKurang422TanpaPerubahan() throws Exception {
        long a = wallet("Fajar", 10_000);
        long b = wallet("Gita", 0);
        assertThat(transfer("k-kurang", a, b, 10_001))
                .hasStatus(HttpStatus.UNPROCESSABLE_CONTENT)
                .bodyJson().extractingPath("$.error").isEqualTo("INSUFFICIENT_BALANCE");
        assertThat(service.get(a).balance()).isEqualTo(10_000);
    }

    @Test
    void tanpaIdempotencyKey400() throws Exception {
        long a = wallet("Hana", 10_000);
        long b = wallet("Indra", 0);
        assertThat(postJson("/api/transfers", """
                {"fromId": %d, "toId": %d, "amount": 1000}""".formatted(a, b)))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.error").isEqualTo("IDEMPOTENCY_KEY_REQUIRED");
    }

    @Test
    void keySamaBodySamaDiulangTanpaDebitGanda() throws Exception {
        long a = wallet("Joko", 100_000);
        long b = wallet("Kiki", 0);
        String pertama = transfer("k-ulang", a, b, 30_000).exchange().getResponse().getContentAsString();
        assertThat(transfer("k-ulang", a, b, 30_000))
                .hasStatus(HttpStatus.CREATED)
                .hasHeader("Idempotent-Replayed", "true")
                .hasBodyTextEqualTo(pertama);
        assertThat(service.get(a).balance()).isEqualTo(70_000);
    }

    @Test
    void keySamaBodyBeda409() throws Exception {
        long a = wallet("Lina", 100_000);
        long b = wallet("Mira", 0);
        transfer("k-beda", a, b, 30_000).exchange();
        assertThat(transfer("k-beda", a, b, 31_000))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson().extractingPath("$.error").isEqualTo("IDEMPOTENCY_KEY_REUSED");
        assertThat(service.get(a).balance()).isEqualTo(70_000);
    }

    @Test
    void transferKeDiriSendiri400DanWalletTidakAda404() throws Exception {
        long a = wallet("Nina", 100_000);
        assertThat(transfer("k-diri", a, a, 1_000)).hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(transfer("k-hilang", a, 999_999, 1_000)).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(service.get(a).balance()).isEqualTo(100_000);
    }

    @Test
    void riwayatTerbaruDuluDanBerhalaman() throws Exception {
        long a = wallet("Oki", 50_000);                   // TOPUP 50.000
        long b = wallet("Putri", 0);
        transfer("k-r1", a, b, 10_000).exchange();        // TRANSFER_OUT 10.000
        postJson("/api/wallets/" + a + "/topup", "{\"amount\": 5000}").exchange();
        String uri = "/api/wallets/" + a + "/transactions?page=0&size=2";
        assertThat(mvc.get().uri(uri)).hasStatusOk().bodyJson()
                .isLenientlyEqualTo("""
                        {"page": 0, "size": 2, "total": 3, "data": [
                          {"type": "TOPUP", "amount": 5000, "balanceAfter": 45000},
                          {"type": "TRANSFER_OUT", "amount": 10000, "balanceAfter": 40000}]}""");
        assertThat(mvc.get().uri("/api/wallets/" + a + "/transactions?page=1&size=2")).bodyJson()
                .extractingPath("$.data[0].type").isEqualTo("TOPUP");
        assertThat(mvc.get().uri("/api/wallets/" + a + "/transactions?size=0")).hasStatus(HttpStatus.BAD_REQUEST);
    }

    @Test
    void transferParalelTidakMengubahTotalSaldo() throws Exception {
        long a = wallet("Rani", 1_000_000);
        long b = wallet("Sinta", 1_000_000);
        long sebelum = service.totalBalance();
        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<Future<?>> hasil = new ArrayList<>();
        for (int i = 0; i < 2_000; i++) {
            int n = i;
            hasil.add(pool.submit(() -> service.transfer("p-" + n,
                    new TransferRequest(n % 2 == 0 ? a : b, n % 2 == 0 ? b : a, 1L + n % 7))));
        }
        for (Future<?> f : hasil) {
            f.get(30, TimeUnit.SECONDS);
        }
        pool.shutdown();
        assertThat(service.totalBalance()).isEqualTo(sebelum);
        assertThat(service.get(a).balance() + service.get(b).balance()).isEqualTo(2_000_000);
    }
}
