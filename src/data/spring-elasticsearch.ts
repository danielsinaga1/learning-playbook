import type { Block, Module } from '../types';
import { callout, code, heading, paragraph, practice, quiz, references, table } from './lesson-kit';

/*
 * Lima modul dari catatan "Elastic Search + Spring Boot: Interview Revision Notes" (Prathamesh Karatkar, Desember 2026).
 * Contoh produk diganti pencarian mutasi rekening dan saran merchant Bank Nusantara (data fiktif). Setiap klaim
 * dibuktikan labs/elasticsearch-spring (58 test terhadap Elasticsearch 9.5.7 sungguhan via Testcontainers).
 * Teks dan kode ditulis ulang, bukan disalin.
 */
export const springElasticsearchSource = 'Elastic Search + Spring Boot: Interview Revision Notes (Prathamesh Karatkar, Desember 2026, 39 halaman; Elasticsearch 9.5.7, Spring Boot 4.2.0); diuji di labs/elasticsearch-spring (58 test, Elasticsearch 9.5.7 via Testcontainers, OpenJDK 21.0.2), 15 Desember 2026';

const TRACK = 'Spring Boot: Data & Persistence';
const list = (items: string[]): Block => ({ type: 'list', items });
const lab = (path: string, isi: string): Block => {
  const lang = path.endsWith('.java') ? 'java' : path.endsWith('.json') ? 'json' : 'properties';
  return code(`labs/elasticsearch-spring/${path}`, isi, lang);
};
const MAIN = 'src/main/java/id/playbook/es';
const TEST = 'src/test/java/id/playbook/es';

const konsep: Omit<Module, 'code'> = {
  id: 'es-konsep-koneksi-mapping',
  title: 'Elasticsearch + Spring Boot (1/5): Konsep, Koneksi HTTPS & Mapping Index',
  summary: 'Pembuka lima modul dari catatan "Elastic Search + Spring Boot": peran Elasticsearch di samping database, koneksi HTTPS dengan CA dan password dari environment (TLS gagal, 401, dan placeholder yang tidak terbaca dibuktikan test), mapping text vs keyword, jebakan mapping dinamis "BI-FAST", nominal long vs float, normalizer, dan analyzer bahasa Indonesia.',
  track: TRACK, source: springElasticsearchSource, duration: '2,5 jam', level: 'Med',
  blocks: [
    paragraph('Catatan "Elastic Search + Spring Boot" (Prathamesh Karatkar, Desember 2026) merangkum proyek pencarian produk dengan Elasticsearch 9.5.7 dan Spring Boot 4.2.0, lalu ditutup 34 soal skenario interview. Di lima modul ini contohnya diganti menjadi pencarian mutasi rekening dan saran merchant Bank Nusantara (data fiktif). Setiap klaim dibuktikan 58 test di `labs/elasticsearch-spring` terhadap Elasticsearch 9.5.7 sungguhan dengan security aktif, dijalankan lewat Testcontainers.'),
    table(['Bagian catatan', 'Topik', 'Dibahas di'], [
      ['1–4', 'Gambaran proyek, koneksi HTTPS, dependensi, entity, dan mapping', 'Modul ini'],
      ['5–7', 'Repository, controller, match/term/bool/range, query dinamis', '[Query DSL & Pencarian Dinamis](#java.es-query-dsl-dinamis)'],
      ['8', 'Data contoh, masalah umum, alur debugging, REST checks', '[Penyimpanan, Refresh & Migrasi](#java.es-penyimpanan-migrasi)'],
      ['9', 'Pageable, Page, sort dinamis, deep pagination', '[Pagination & Kontrak API](#java.es-pagination-api)'],
      ['10–11', 'Fuzzy search dan autocomplete', '[Fuzzy, Autocomplete & Sinkronisasi](#java.es-fuzzy-autocomplete)'],
      ['12–14', 'Perbedaan kunci, jawaban interview, 34 soal skenario', 'Soal ES-01 sampai ES-34, tersebar di kelima modul'],
    ]),
    heading('Peran Elasticsearch di samping database'),
    paragraph('Elasticsearch menyimpan dokumen JSON di sebuah index. Saat dokumen masuk, field text dipecah analyzer menjadi token, lalu setiap token dicatat di inverted index: daftar dokumen yang memuat token itu. Pencarian "kopi" langsung membaca daftar milik token `kopi`, tidak memindai semua baris seperti `LIKE \'%kopi%\'` yang tidak bisa memakai index B-tree karena wildcard di depan. Hasilnya juga punya `_score` (relevansi), dan filter serta agregasi bisa dikerjakan dalam request yang sama.'),
    paragraph('Database tetap sumber kebenaran untuk saldo dan mutasi resmi. Elasticsearch adalah salinan untuk pencarian yang sedikit tertinggal (near-real-time), jadi jangan dipakai untuk menghitung saldo atau memutuskan hak akses.'),
    list([
      'Nasabah memanggil `GET /api/rekening/{rekening}/transaksi?q=kopi`.',
      '`TransaksiController` memvalidasi parameter, lalu `PencarianTransaksi` menyusun bool query.',
      'Spring Data Elasticsearch 6.2 (repository atau `ElasticsearchOperations`) mengirimnya lewat klien elasticsearch-java 9.5 melalui HTTPS ke port 9200.',
      'Index `transaksi_v2` mengembalikan hit JSON, Spring Data memetakannya ke record `Transaksi`, dan controller mengubahnya menjadi DTO `BarisMutasi`.',
    ]),
    heading('Koneksi HTTPS dengan CA dan password dari environment'),
    paragraph('Sejak versi 8, security Elasticsearch aktif secara bawaan: saat pertama start ia membuat CA sendiri, sertifikat HTTPS, dan password untuk user `elastic`. Klien harus memakai `https://`, mengirim kredensial, dan memercayai CA tersebut. Catatan sumber memakai distribusi ZIP; dengan Docker, CA ada di `/usr/share/elasticsearch/config/certs/http_ca.crt` di dalam container (path yang sama dipakai Testcontainers). Uji dulu di luar Spring dengan `curl.exe --cacert http_ca.crt -u elastic https://localhost:9200`; kalau ini berhasil, kegagalan berikutnya ada di konfigurasi Spring.'),
    lab('src/main/resources/application.properties', `spring.application.name=pencarian-transaksi

# Elasticsearch 8.x ke atas: security aktif, jadi wajib HTTPS + login.
spring.elasticsearch.uris=https://localhost:9200
spring.elasticsearch.username=elastic
spring.elasticsearch.password=\${ELASTIC_PASSWORD}

# Percayai CA buatan Elasticsearch (salin http_ca.crt ke src/main/resources/certs).
# Jangan mematikan verifikasi TLS.
spring.ssl.bundle.pem.elasticsearch.truststore.certificate=classpath:certs/http_ca.crt
spring.elasticsearch.restclient.ssl.bundle=elasticsearch

# Produksi: API key dengan hak minimum (bukan user elastic), disimpan di secret manager.
# spring.elasticsearch.api-key=\${ELASTIC_API_KEY}`),
    table(['Properti', 'Fungsi', 'Catatan Boot 4.2'], [
      ['`spring.elasticsearch.uris`', 'Alamat node', 'Bawaan `http://localhost:9200`, jadi `https://` wajib ditulis'],
      ['`spring.elasticsearch.username` / `password`', 'Basic auth', 'Password dari variabel lingkungan, tidak ditulis di kode'],
      ['`spring.ssl.bundle.pem.elasticsearch.truststore.certificate`', 'CA yang dipercaya', 'Lokasi `classpath:` atau `file:`'],
      ['`spring.elasticsearch.restclient.ssl.bundle`', 'Memasang SSL bundle ke klien', 'Nama bundle harus sama dengan di atas'],
      ['`spring.elasticsearch.api-key`', 'Autentikasi dengan API key', 'Pilihan produksi'],
      ['`spring.elasticsearch.connection-timeout` / `socket-timeout`', 'Batas waktu', 'Bawaan 1 detik / 30 detik; test lab memakai 10 dan 60 detik'],
    ]),
    lab(`${MAIN}/CekKoneksi.java`, `package id.playbook.es;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch.core.InfoResponse;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Cek koneksi saat aplikasi start: panggil info() dan catat nama cluster serta versinya.
 * Kalau password salah (401) atau CA tidak dipercaya (TLS), aplikasi gagal start di sini,
 * bukan nanti saat request pertama dari pengguna.
 */
@Component
class CekKoneksi implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CekKoneksi.class);

    private final ElasticsearchClient client;

    CekKoneksi(ElasticsearchClient client) {
        this.client = client;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        InfoResponse info = client.info();
        log.info("Terhubung ke cluster {} (Elasticsearch {})", info.clusterName(), info.version().number());
    }
}`),
    paragraph('Test berikut memakai satu container Elasticsearch 9.5.7 untuk semua kelas (`UjiDenganElasticsearch`). Properti yang diisi sama persis dengan `application.properties`, hanya nilainya yang diganti: alamat container, password bawaan Testcontainers, dan file CA yang disalin dari container.'),
    lab(`${TEST}/UjiDenganElasticsearch.java`, `package id.playbook.es;

import id.playbook.es.merchant.SaranMerchant;
import id.playbook.es.merchant.SaranMerchantRepository;
import id.playbook.es.transaksi.Transaksi;
import id.playbook.es.transaksi.TransaksiRepository;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.elasticsearch.ElasticsearchContainer;

/**
 * Satu container Elasticsearch 9.5.7 (security aktif: HTTPS + password) untuk semua kelas test.
 * Properti koneksinya sama persis dengan application.properties; hanya nilainya yang diganti.
 */
@SpringBootTest
public abstract class UjiDenganElasticsearch {

    static final ElasticsearchContainer ES =
            new ElasticsearchContainer("docker.elastic.co/elasticsearch/elasticsearch:9.5.7")
                    .withEnv("ES_JAVA_OPTS", "-Xms1g -Xmx1g")
                    .withEnv("xpack.ml.enabled", "false")           // fitur ML tidak dipakai lab ini
                    .withStartupTimeout(Duration.ofMinutes(8));     // start pertama 9.x bisa beberapa menit
    static final Path CA;

    static {
        ES.start();   // dihentikan otomatis oleh Testcontainers saat JVM test selesai
        CA = tulisCa(ES.caCertAsBytes().orElseThrow());
    }

    @DynamicPropertySource
    static void koneksi(DynamicPropertyRegistry r) {
        r.add("spring.elasticsearch.uris", () -> "https://" + ES.getHttpHostAddress());
        r.add("spring.elasticsearch.username", () -> "elastic");
        r.add("spring.elasticsearch.password", () -> ElasticsearchContainer.ELASTICSEARCH_DEFAULT_PASSWORD);
        r.add("spring.ssl.bundle.pem.elasticsearch.truststore.certificate", () -> CA.toUri().toString());
        r.add("spring.elasticsearch.restclient.ssl.bundle", () -> "elasticsearch");
        // Bawaan Boot: connect 1 detik, socket 30 detik. Terlalu ketat untuk mesin CI yang sibuk.
        r.add("spring.elasticsearch.connection-timeout", () -> "10s");
        r.add("spring.elasticsearch.socket-timeout", () -> "60s");
    }

    @Autowired
    protected ElasticsearchOperations operations;

    @Autowired
    protected TransaksiRepository transaksiRepository;

    @Autowired
    protected SaranMerchantRepository saranRepository;

    /** Index transaksi_v2 dibuat ulang dari anotasi entity lalu diisi data contoh. */
    protected void siapkanTransaksi() {
        IndexOperations index = operations.indexOps(Transaksi.class);
        index.delete();
        index.createWithMapping();
        transaksiRepository.saveAll(DataContoh.transaksi());   // repository: refresh setelah tulis
    }

    protected void siapkanSaranMerchant() {
        IndexOperations index = operations.indexOps(SaranMerchant.class);
        index.delete();
        index.createWithMapping();
        saranRepository.saveAll(DataContoh.merchant());
    }

    private static Path tulisCa(byte[] isi) {
        try {
            Path file = Files.createTempFile("http_ca", ".crt");
            file.toFile().deleteOnExit();
            return Files.write(file, isi);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}`),
    lab(`${TEST}/KoneksiAmanTest.java`, `package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import javax.net.ssl.SSLHandshakeException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;

@ExtendWith(OutputCaptureExtension.class)
class KoneksiAmanTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Autowired
    CekKoneksi cekKoneksi;

    @Test
    void terhubungLewatHttpsDenganCaYangDipercaya(CapturedOutput output) throws Exception {
        assertThat(client.info().version().number()).isEqualTo("9.5.7");

        cekKoneksi.run(null);
        assertThat(output).contains("Terhubung ke cluster docker-cluster (Elasticsearch 9.5.7)");
    }

    @Test
    void tanpaCaYangDipercayaHandshakeTlsGagal() {
        HttpClient biasa = HttpClient.newHttpClient();   // hanya memercayai CA publik bawaan JDK
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://" + ES.getHttpHostAddress())).build();

        assertThatThrownBy(() -> biasa.send(req, HttpResponse.BodyHandlers.ofString()))
                .isInstanceOf(SSLHandshakeException.class);
    }

    @Test
    void passwordSalahDijawab401() throws Exception {
        HttpClient percayaCa = HttpClient.newBuilder().sslContext(ES.createSslContextFromCa()).build();
        String basic = Base64.getEncoder().encodeToString("elastic:salah".getBytes(StandardCharsets.UTF_8));
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://" + ES.getHttpHostAddress()))
                .header("Authorization", "Basic " + basic).build();

        assertThat(percayaCa.send(req, HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(401);
    }

    @Test
    void placeholderYangTidakDitemukanTidakMenjadiStringKosong() {
        var env = new StandardEnvironment();
        env.getPropertySources().addFirst(new MapPropertySource("uji",
                Map.of("spring.elasticsearch.password", "\${ELASTIC_PASSWORD_UJI_TIDAK_ADA}")));

        // Binder (dipakai @ConfigurationProperties) membiarkan placeholder apa adanya
        assertThat(Binder.get(env).bind("spring.elasticsearch.password", String.class).get())
                .isEqualTo("\${ELASTIC_PASSWORD_UJI_TIDAK_ADA}");
    }

    @Test
    void variabelLingkunganTidakTerbacaAplikasiGagalStartDengan401() {
        // Teks "\${ELASTIC_PASSWORD_UJI_TIDAK_ADA}" itulah yang terkirim sebagai password.
        assertThatThrownBy(() -> new SpringApplicationBuilder(PencarianApplication.class)
                .web(WebApplicationType.NONE)
                .run("--spring.elasticsearch.uris=https://" + ES.getHttpHostAddress(),
                        "--spring.elasticsearch.password=\${ELASTIC_PASSWORD_UJI_TIDAK_ADA}",
                        "--spring.ssl.bundle.pem.elasticsearch.truststore.certificate=" + CA.toUri(),
                        "--spring.elasticsearch.connection-timeout=10s",
                        "--spring.elasticsearch.socket-timeout=60s")
                .close())
                .rootCause()
                .hasMessageContaining("401");
    }
}`),
    callout('warn', 'Koreksi soal 401: placeholder yang tidak terbaca tidak menjadi kosong', 'Catatan sumber menyebut `${ELASTIC_PASSWORD}` "resolved to nothing". Yang terjadi: Binder milik Spring Boot membiarkan placeholder yang tidak ditemukan apa adanya, jadi yang terkirim sebagai password adalah teks `${ELASTIC_PASSWORD}` itu sendiri. Hasilnya tetap 401 dan aplikasi gagal start di `CekKoneksi`, seperti dibuktikan dua test terakhir. Variabel yang diset di satu jendela terminal tidak diwarisi proses IntelliJ yang sudah berjalan; isi di Run Configuration atau di environment OS, lalu jalankan ulang.'),
    heading('Mapping: text, keyword, dan multi-field'),
    lab(`${MAIN}/transaksi/Transaksi.java`, `package id.playbook.es.transaksi;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.InnerField;
import org.springframework.data.elasticsearch.annotations.MultiField;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.annotations.WriteTypeHint;

/**
 * Satu baris mutasi rekening (data fiktif Bank Nusantara).
 * Nominal disimpan sebagai rupiah utuh bertipe long: tidak ada pembulatan float/double.
 */
@Document(indexName = "transaksi_v2", writeTypeHint = WriteTypeHint.FALSE)
@Setting(settingPath = "es/transaksi-setting.json")
public record Transaksi(
        @Id @Field(type = FieldType.Keyword) String id,

        // keyword: dipakai untuk filter persis (term), tidak dianalisis
        @Field(type = FieldType.Keyword) String rekening,

        // text dianalisis analyzer standard; subfield "id" memakai analyzer bahasa Indonesia
        @MultiField(mainField = @Field(type = FieldType.Text),
                otherFields = @InnerField(suffix = "id", type = FieldType.Text, analyzer = "indonesian"))
        String keterangan,

        // text untuk pencarian bebas + keyword ternormalisasi (huruf kecil) untuk filter/agregasi
        @MultiField(mainField = @Field(type = FieldType.Text),
                otherFields = @InnerField(suffix = "kunci", type = FieldType.Keyword, normalizer = "huruf_kecil"))
        String merchant,

        @Field(type = FieldType.Keyword) String kanal,     // QRIS, BI-FAST, VA, ATM, KARTU
        @Field(type = FieldType.Keyword) String status,    // BERHASIL, GAGAL, PENDING
        @Field(type = FieldType.Long) long nominal,
        @Field(type = FieldType.Date) Instant waktu) {
}`),
    lab('src/main/resources/es/transaksi-setting.json', `{
  "index": {
    "number_of_shards": 1,
    "number_of_replicas": 0,
    "analysis": {
      "normalizer": {
        "huruf_kecil": {
          "type": "custom",
          "filter": ["lowercase", "asciifolding"]
        }
      }
    }
  }
}`),
    table(['Field', 'Tipe', 'Alasan'], [
      ['`id`, `rekening`, `kanal`, `status`', 'keyword', 'Nilai persis untuk filter, sort, dan agregasi. `@Id` baru menjadi keyword di mapping bila diberi `@Field`'],
      ['`keterangan`', 'text + subfield `keterangan.id` (analyzer `indonesian`)', 'Pencarian bebas; subfield memotong imbuhan sehingga "bayar" menemukan "Pembayaran"'],
      ['`merchant`', 'text + subfield `merchant.kunci` (keyword, normalizer `huruf_kecil`)', 'Cari bebas di text, filter persis tanpa peduli huruf besar di subfield'],
      ['`nominal`', 'long (rupiah utuh)', 'Tepat; float hanya punya 24 bit presisi'],
      ['`waktu`', 'date', 'Range dan sort waktu; disimpan UTC'],
    ]),
    callout('tip', 'settingPath menggantikan shards dan replicas di anotasi', 'Bila `@Setting(settingPath = ...)` diisi, Spring Data hanya membaca file JSON tersebut. Nilai `shards` dan `replicas` di anotasi yang sama diabaikan (test `settingPathMenggantikanShardsDiAnotasi`), jadi tulis `number_of_shards` dan `number_of_replicas` di file JSON. `writeTypeHint = WriteTypeHint.FALSE` membuang field `_class` yang tidak berguna untuk record tanpa pewarisan.'),
    heading('Jebakan mapping dinamis, nominal uang, dan analyzer'),
    lab(`${TEST}/MappingTest.java`, `package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Refresh;
import co.elastic.clients.elasticsearch.indices.analyze.AnalyzeToken;
import id.playbook.es.transaksi.Transaksi;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.index.AliasAction;
import org.springframework.data.elasticsearch.core.index.AliasActionParameters;
import org.springframework.data.elasticsearch.core.index.AliasActions;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;
import org.springframework.data.elasticsearch.core.reindex.ReindexRequest;

class MappingTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @BeforeEach
    void siapkan() throws IOException {
        siapkanTransaksi();
        for (String nama : List.of("mutasi_lama", "uji_nominal", "uji_dinamis", "uji_setting_path")) {
            operations.indexOps(IndexCoordinates.of(nama)).delete();
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDariAnotasiEntity() {
        Map<String, Object> p = (Map<String, Object>) operations.indexOps(Transaksi.class).getMapping().get("properties");

        assertThat(p.get("rekening")).isEqualTo(Map.of("type", "keyword"));
        assertThat(p.get("nominal")).isEqualTo(Map.of("type", "long"));
        assertThat(p.get("keterangan")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("id", Map.of("type", "text", "analyzer", "indonesian"))));
        assertThat(p.get("merchant")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("kunci", Map.of("type", "keyword", "normalizer", "huruf_kecil"))));
        assertThat(p).containsKey("id").doesNotContainKey("_class");   // writeTypeHint = FALSE
    }

    @Test
    void settingPathMenggantikanShardsDiAnotasi() {
        IndexOperations index = operations.indexOps(UjiSettingPath.class);
        index.createWithMapping();

        // @Setting(shards = 3, replicas = 2) diabaikan: isi file JSON yang dipakai.
        assertThat(index.getSettings().flatten())
                .containsEntry("index.number_of_shards", "1")
                .containsEntry("index.number_of_replicas", "0");
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDinamisMembuatKanalMenjadiText() throws IOException {
        simpanMutasiLama();

        Map<String, Object> p = (Map<String, Object>) operations.indexOps(IndexCoordinates.of("mutasi_lama"))
                .getMapping().get("properties");
        assertThat(p.get("kanal")).isEqualTo(Map.of("type", "text",
                "fields", Map.of("keyword", Map.of("type", "keyword", "ignore_above", 256))));

        // "BI-FAST" dianalisis menjadi token [bi, fast]; term tidak menganalisis input.
        assertThat(jumlahTerm("mutasi_lama", "kanal", "BI-FAST")).isZero();
        assertThat(jumlahTerm("mutasi_lama", "kanal", "bi")).isEqualTo(1);
        assertThat(jumlahTerm("mutasi_lama", "kanal.keyword", "BI-FAST")).isEqualTo(1);
    }

    @Test
    void tipeFieldYangSudahAdaTidakBisaDiubah() throws IOException {
        simpanMutasiLama();
        IndexOperations lama = operations.indexOps(IndexCoordinates.of("mutasi_lama"));

        assertThatThrownBy(() -> lama.putMapping(org.springframework.data.elasticsearch.core.document.Document
                .parse("{\\"properties\\": {\\"kanal\\": {\\"type\\": \\"keyword\\"}}}")))
                .hasMessageContaining("cannot be changed from type [text] to [keyword]");
    }

    @Test
    void reindexKeIndexBaruLaluPindahkanAlias() throws IOException {
        simpanMutasiLama();
        operations.indexOps(Transaksi.class).delete();
        operations.indexOps(Transaksi.class).createWithMapping();   // mapping benar dulu, baru data

        operations.reindex(ReindexRequest.builder(IndexCoordinates.of("mutasi_lama"),
                IndexCoordinates.of("transaksi_v2")).build());
        operations.indexOps(Transaksi.class).refresh();
        assertThat(jumlahTerm("transaksi_v2", "kanal", "BI-FAST")).isEqualTo(1);

        operations.indexOps(Transaksi.class).alias(new AliasActions(new AliasAction.Add(
                AliasActionParameters.builder().withIndices("transaksi_v2").withAliases("transaksi").build())));
        assertThat(jumlahTerm("transaksi", "kanal", "BI-FAST")).isEqualTo(1);   // aplikasi cukup kenal alias
    }

    @Test
    void floatMembulatkanNominalSedangkanLongTepat() throws IOException {
        client.indices().create(c -> c.index("uji_nominal").mappings(m -> m
                .properties("nominal_float", f -> f.float_(x -> x))
                .properties("nominal_long", f -> f.long_(x -> x))));
        for (long n : new long[] {16_777_216L, 16_777_217L}) {   // 2^24 dan 2^24 + 1 rupiah
            client.index(i -> i.index("uji_nominal").document(Map.of("nominal_float", n, "nominal_long", n)));
        }
        client.indices().refresh(r -> r.index("uji_nominal"));

        assertThat(jumlahTerm("uji_nominal", "nominal_long", 16_777_217L)).isEqualTo(1);
        assertThat(jumlahTerm("uji_nominal", "nominal_float", 16_777_217L)).isEqualTo(2);   // dua-duanya jadi 16777216
    }

    @Test
    @SuppressWarnings("unchecked")
    void mappingDinamisMenebakTipeDariDokumenPertama() throws IOException {
        client.index(i -> i.index("uji_dinamis").document(Map.of("nominal", 25_000.5, "biaya", 6_500))
                .refresh(Refresh.True));

        Map<String, Object> p = (Map<String, Object>) operations.indexOps(IndexCoordinates.of("uji_dinamis"))
                .getMapping().get("properties");
        assertThat(p.get("nominal")).isEqualTo(Map.of("type", "float"));   // bukan double
        assertThat(p.get("biaya")).isEqualTo(Map.of("type", "long"));
    }

    @Test
    void analyzerIndonesiaMemotongImbuhan() throws IOException {
        assertThat(token("keterangan", "Pembayaran tagihan listrik"))
                .containsExactly("pembayaran", "tagihan", "listrik");
        assertThat(token("keterangan.id", "Pembayaran tagihan listrik di kantor"))
                .containsExactly("bayar", "tagih", "listrik", "kantor");   // "di" = stopword

        assertThat(jumlahMatch("keterangan", "bayar")).isZero();
        assertThat(jumlahMatch("keterangan.id", "bayar")).isEqualTo(7);
    }

    @Test
    void keywordPekaHurufBesarKecilKecualiDiberiNormalizer() {
        assertThat(jumlahTerm("transaksi_v2", "kanal", "QRIS")).isEqualTo(5);
        assertThat(jumlahTerm("transaksi_v2", "kanal", "qris")).isZero();

        // normalizer huruf_kecil dipakai saat index DAN saat query term
        assertThat(jumlahTerm("transaksi_v2", "merchant.kunci", "KOPI KEBUN KITA")).isEqualTo(3);
        assertThat(jumlahTerm("transaksi_v2", "merchant.kunci", "kopi kebun kita")).isEqualTo(3);
    }

    private void simpanMutasiLama() throws IOException {
        // index lama tanpa mapping eksplisit: semua string ditebak sebagai text + subfield keyword
        client.index(i -> i.index("mutasi_lama").id("TRX-L01").refresh(Refresh.True).document(Map.of(
                "rekening", "1234567890", "keterangan", "Transfer BI-FAST ke Sari", "kanal", "BI-FAST",
                "status", "BERHASIL", "nominal", 1_500_000, "waktu", "2026-10-03T03:00:00Z")));
    }

    private List<String> token(String field, String teks) throws IOException {
        return client.indices().analyze(a -> a.index("transaksi_v2").field(field).text(teks))
                .tokens().stream().map(AnalyzeToken::token).toList();
    }

    private long jumlahTerm(String index, String field, Object nilai) {
        var query = NativeQuery.builder().withQuery(q -> q.term(t -> t.field(field).value(v ->
                nilai instanceof Long n ? v.longValue(n) : v.stringValue(nilai.toString())))).build();
        return operations.count(query, IndexCoordinates.of(index));
    }

    private long jumlahMatch(String field, String teks) {
        var query = NativeQuery.builder().withQuery(q -> q.match(m -> m.field(field).query(teks))).build();
        return operations.count(query, IndexCoordinates.of("transaksi_v2"));
    }

    @Document(indexName = "uji_setting_path")
    @Setting(settingPath = "es/transaksi-setting.json", shards = 3, replicas = 2)
    record UjiSettingPath(@Id String id) {
    }
}`),
    paragraph('Tanpa mapping eksplisit, Elasticsearch menebak tipe dari dokumen pertama. String menjadi text dengan subfield `keyword` (`ignore_above` 256), sehingga "BI-FAST" disimpan sebagai token `bi` dan `fast`: term "BI-FAST" tidak menemukan apa pun, term "bi" justru cocok, dan hanya `kanal.keyword` yang benar. Angka desimal di JSON ditebak sebagai float, bukan double. Tipe field yang sudah ada tidak bisa diubah ("cannot be changed from type [text] to [keyword]"), jadi jalan keluarnya index baru, `_reindex`, lalu alias.'),
    paragraph('Untuk uang, float membulatkan Rp16.777.217 menjadi Rp16.777.216 (2^24 + 1 tidak bisa diwakili), sehingga term 16.777.217 menemukan dua dokumen. Simpan rupiah utuh sebagai long; untuk mata uang dengan pecahan, simpan satuan terkecil (sen) sebagai long plus kode mata uang. `scaled_float` juga menyimpan long di dalamnya, tetapi tetap dibulatkan sesuai faktor skalanya.'),
    paragraph('Analyzer bahasa Indonesia terbukti di `_analyze`: "Pembayaran tagihan listrik di kantor" menjadi `bayar`, `tagih`, `listrik`, `kantor` ("di" dibuang sebagai stopword), sedangkan analyzer standard hanya menghasilkan `pembayaran`, `tagihan`, `listrik`. Akibatnya match "bayar" di `keterangan` tidak menemukan apa pun, sedangkan di `keterangan.id` menemukan 7 mutasi. Normalizer bekerja saat indexing dan saat query term, jadi "KOPI KEBUN KITA" dan "kopi kebun kita" sama-sama menemukan 3 dokumen, sedangkan keyword tanpa normalizer tetap peka huruf ("qris" = 0, "QRIS" = 5).'),
    ...quiz([
      ['ES-01', 'Manajer bertanya mengapa pencarian mutasi jutaan nasabah sebaiknya memakai Elasticsearch, bukan `LIKE \'%kopi%\'` di database. Bagaimana menjelaskannya dengan istilah proyek ini?', 'Setiap mutasi menjadi dokumen JSON di index, dan Elasticsearch membangun inverted index dari token hasil analyzer, jadi "kopi" langsung membaca daftar dokumen yang memuat token itu tanpa memindai semua baris. LIKE dengan wildcard di depan tidak bisa memakai index B-tree. Elasticsearch juga memberi _score serta filter dan agregasi dalam satu request. Database tetap sumber kebenaran; Elasticsearch adalah salinan pencarian yang near-real-time.'],
      ['ES-02', 'Query term kanal = "BI-FAST" di index lama `mutasi_lama` mengembalikan 0 hasil padahal datanya ada. Bagaimana mendiagnosis dan memperbaikinya?', 'Cek `GET mutasi_lama/_mapping`: kanal ternyata text hasil mapping dinamis, jadi "BI-FAST" tersimpan sebagai token bi dan fast, dan term yang tidak menganalisis input tidak pernah cocok. Perbaikan cepat: query `kanal.keyword`. Perbaikan bersih: index baru dengan kanal bertipe keyword, pindahkan data dengan _reindex, lalu arahkan alias ke index baru. Tipe field yang sudah ada tidak bisa diubah di tempat.'],
      ['ES-04', 'Nasabah mencari "bayar" sementara keterangan mutasi berbunyi "Pembayaran tagihan listrik", dan field dengan analyzer standard tidak menemukan apa pun. Apa penyebab dan perbaikannya?', 'Analyzer standard hanya memecah kata dan mengecilkan huruf, tidak memotong imbuhan, jadi token "pembayaran" berbeda dari "bayar". Tambahkan subfield dengan analyzer indonesian lalu cari di kedua field. Analyzer bekerja saat indexing, jadi data lama harus diindex ulang. Cek dengan _analyze: kalimat itu menjadi bayar, tagih, listrik.'],
      ['ES-05', 'Sebagian data merchant tersimpan "KOPI KEBUN KITA", sebagian "Kopi Kebun Kita", dan filter merchant hanya menemukan separuhnya. Mengapa, dan bagaimana mencegahnya?', 'Keyword menyimpan nilai persis, jadi kedua tulisan adalah term berbeda. Pasang normalizer lowercase (plus asciifolding) di subfield keyword: normalizer dipakai saat indexing dan saat query term, sehingga kedua tulisan menemukan dokumen yang sama. Tetap rapikan data di service sebelum disimpan.'],
      ['ES-17', 'Aplikasi berjalan dari terminal, tetapi gagal start dengan 401 Unauthorized saat dijalankan dari tombol Run IntelliJ. Apa penyebab dan perbaikannya?', 'ELASTIC_PASSWORD diset di satu jendela terminal dan tidak diwarisi proses IntelliJ. Placeholder yang tidak ditemukan dibiarkan apa adanya, jadi teks "${ELASTIC_PASSWORD}" terkirim sebagai password dan ditolak 401. Isi variabel di Run Configuration atau environment OS, lalu jalankan ulang; password tetap di luar Git.'],
      ['ES-18', 'Koneksi ke https://localhost:9200 gagal karena sertifikat, dan rekan menyarankan mematikan verifikasi SSL. Apa tindakanmu?', 'Tolak: tanpa verifikasi, koneksi terbuka untuk man-in-the-middle, dan pengaturan itu sering terbawa ke produksi. Salin http_ca.crt ke resources/certs, daftarkan sebagai PEM truststore di SSL bundle, lalu pasang bundle di klien lewat spring.elasticsearch.restclient.ssl.bundle. Klien kemudian hanya memercayai CA itu.'],
      ['ES-19', 'Tim ingin deploy ke produksi memakai user bawaan elastic. Apa rekomendasimu?', 'Buat API key atau user khusus dengan hak minimum, misalnya read dan write hanya pada index transaksi, simpan di secret manager, dan pasang lewat spring.elasticsearch.api-key. Password superuser yang bocor membuka seluruh cluster. Jangan commit kredensial, dan pakai sertifikat TLS yang diterbitkan dengan benar.'],
    ]),
    ...practice('es-konsep', [
      'Jalankan `mvn test` di `labs/elasticsearch-spring` (JDK 21, Docker aktif). Start pertama container bisa beberapa menit; hasil yang diharapkan 58 test hijau.',
      'Jalankan Elasticsearch lokal, salin `http_ca.crt`, uji dengan curl, lalu start aplikasi dengan profil `contoh` dan pastikan log `Terhubung ke cluster ...` muncul.',
      'Panggil `_analyze` untuk tiga keterangan mutasimu sendiri di field `keterangan` dan `keterangan.id`, lalu jelaskan bedanya.',
      'Ubah `nominal` menjadi float di index uji dan cari dua nominal lain yang berbeda tetapi tersimpan sama.',
    ]),
    references(
      ['Elasticsearch: mulai cepat dengan security (Docker)', 'https://www.elastic.co/docs/deploy-manage/deploy/self-managed/install-elasticsearch-docker-basic'],
      ['Elasticsearch: tipe keyword dan normalizer', 'https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/normalizer'],
      ['Elasticsearch: language analyzers (indonesian)', 'https://www.elastic.co/docs/reference/text-analysis/analysis-lang-analyzer'],
      ['Elasticsearch: dynamic field mapping', 'https://www.elastic.co/docs/manage-data/data-store/mapping/dynamic-field-mapping'],
      ['Spring Data Elasticsearch: object mapping', 'https://docs.spring.io/spring-data/elasticsearch/reference/elasticsearch/object-mapping.html'],
      ['Spring Boot: Elasticsearch dan SSL bundles', 'https://docs.spring.io/spring-boot/reference/data/nosql.html#data.nosql.elasticsearch'],
    ),
  ],
};

const query: Omit<Module, 'code'> = {
  id: 'es-query-dsl-dinamis',
  title: 'Elasticsearch + Spring Boot (2/5): Query DSL, Skor BM25 & Pencarian Dinamis yang Aman',
  summary: 'match vs term, bool must/filter/should/must_not, range inklusif dan "bulan Oktober" versi WIB, skor BM25 yang dihitung ulang sampai 5 desimal, derived query dan @Query posisional (parameter null menjadi exception), filter opsional dengan NativeQuery, serta bukti injeksi: JSON yang disambung membuka mutasi rekening lain, placeholder Spring Data tidak.',
  track: TRACK, source: springElasticsearchSource, duration: '2,5 jam', level: 'Med',
  blocks: [
    paragraph('Bagian 5–7 catatan sumber membahas query dasar lalu menyusun query gabungan dengan `@Query` posisional. Modul ini menjalankan setiap query itu terhadap data mutasi yang sama (10 mutasi rekening Andi, 4 mutasi rekening Sari), lalu menambahkan yang belum ada di catatan: bukti skor BM25, zona waktu, dan bukti injeksi.'),
    table(['Query', 'Menganalisis input?', 'Pengaruh ke _score', 'Catatan'], [
      ['match', 'Ya', 'Ya', 'OR secara bawaan; `operator: and` mewajibkan semua token'],
      ['term', 'Tidak', 'Ya, kecuali di filter', 'Untuk keyword, angka, tanggal; di field text hampir selalu salah'],
      ['bool.must', 'Mengikuti query di dalamnya', 'Ya', 'Wajib cocok dan ikut menentukan peringkat'],
      ['bool.filter', 'Mengikuti query di dalamnya', 'Tidak (0)', 'Ya/tidak, bisa di-cache'],
      ['bool.should', 'Mengikuti query di dalamnya', 'Menambah', 'Menyaring hanya bila tidak ada must/filter atau `minimum_should_match` diisi'],
      ['bool.must_not', 'Mengikuti query di dalamnya', 'Tidak', 'Membuang dokumen'],
      ['range', 'Tidak', 'Tidak di filter', '`gte`/`lte` inklusif, `gt`/`lt` eksklusif; tanggal bisa memakai `time_zone`'],
    ]),
    lab(`${TEST}/QueryDslTest.java`, `package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Refresh;
import co.elastic.clients.elasticsearch._types.query_dsl.Operator;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import id.playbook.es.transaksi.Transaksi;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class QueryDslTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void matchMemakaiOrKecualiOperatorAnd() {
        Query atau = Query.of(q -> q.match(m -> m.field("keterangan").query("kopi kebun")));
        Query dan = Query.of(q -> q.match(m -> m.field("keterangan").query("kebun kopi").operator(Operator.And)));

        assertThat(id(cari(atau))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07", "TRX-B02");
        assertThat(id(cari(dan))).containsExactlyInAnyOrder("TRX-A01", "TRX-A07", "TRX-B02");   // urutan kata bebas
    }

    @Test
    void filterTidakMenambahSkorTetapiHasilnyaSama() {
        Query sebagaiFilter = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.term(t -> t.field("kanal").value("QRIS")))));
        Query sebagaiMust = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.term(t -> t.field("kanal").value("QRIS")))));

        SearchHits<Transaksi> filter = cari(sebagaiFilter);
        SearchHits<Transaksi> must = cari(sebagaiMust);
        assertThat(id(filter)).containsExactlyInAnyOrderElementsOf(id(must));
        assertThat(filter.getSearchHits()).allSatisfy(h -> assertThat(h.getScore()).isZero());
        assertThat(must.getSearchHits()).allSatisfy(h -> assertThat(h.getScore()).isPositive());
    }

    @Test
    void shouldHanyaMenaikkanPeringkatKalauAdaFilter() {
        Query dorong = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .should(s -> s.match(m -> m.field("merchant").query("kopi")))));
        Query wajibSatu = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .should(s -> s.match(m -> m.field("merchant").query("kopi")))
                .minimumShouldMatch("1")));

        List<String> semua = id(cari(dorong));
        assertThat(semua).hasSize(10);                                  // tidak menyaring apa pun
        assertThat(semua.subList(0, 3)).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(id(cari(wajibSatu))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
    }

    @Test
    void mustNotMembuangDokumenTanpaMengubahSkorYangLain() {
        Query tanpaMustNot = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.match(x -> x.field("keterangan").query("kopi")))));
        Query denganMustNot = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .must(m -> m.match(x -> x.field("keterangan").query("kopi")))
                .mustNot(n -> n.term(t -> t.field("status").value("GAGAL")))));

        assertThat(id(cari(tanpaMustNot))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(id(cari(denganMustNot))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02");
        assertThat(skor(cari(denganMustNot), "TRX-A01")).isEqualTo(skor(cari(tanpaMustNot), "TRX-A01"));
    }

    @Test
    void rangeGteLteInklusifSedangkanLtEksklusif() {
        assertThat(transaksiRepository.findByRekeningAndNominalBetween(REKENING_ANDI, 28_000, 150_000))
                .extracting(Transaksi::id)
                .containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A05", "TRX-A07", "TRX-A08", "TRX-A09");

        Query lt = Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.range(r -> r.longNumber(n -> n.field("nominal").gte(28_000L).lt(150_000L))))));
        assertThat(id(cari(lt))).doesNotContain("TRX-A08").hasSize(5);
    }

    @Test
    void bulanOktoberMenurutWibBerbedaDenganUtc() {
        Query utc = oktober("UTC");
        Query wib = oktober("Asia/Jakarta");

        assertThat(id(cari(utc))).hasSize(10).contains("TRX-A10");
        assertThat(id(cari(wib))).hasSize(9).doesNotContain("TRX-A10");   // 1 Nov 01.30 WIB
    }

    @Test
    void skorBm25SamaDenganRumusYangTerlihatDiExplain() throws IOException {
        IndexCoordinates bm25 = IndexCoordinates.of("uji_bm25");
        operations.indexOps(bm25).delete();
        client.indices().create(c -> c.index("uji_bm25")
                .settings(s -> s.numberOfShards("1").numberOfReplicas("0"))
                .mappings(m -> m.properties("teks", p -> p.text(t -> t))));
        List<String> dokumen = List.of("biaya admin transfer", "biaya admin bulanan biaya kartu", "transfer antar bank");
        for (int i = 0; i < dokumen.size(); i++) {
            String teks = dokumen.get(i);
            String id = "D" + (i + 1);
            client.index(x -> x.index("uji_bm25").id(id).document(Map.of("teks", teks)));
        }
        client.indices().refresh(r -> r.index("uji_bm25"));

        SearchHits<Teks> hasil = operations.search(NativeQuery.builder()
                .withQuery(q -> q.match(m -> m.field("teks").query("biaya")))
                .withExplain(true).build(), Teks.class, bm25);

        double n = 2, total = 3, avgdl = 11.0 / 3;                    // 2 dari 3 dokumen memuat "biaya"
        double idf = Math.log(1 + (total - n + 0.5) / (n + 0.5));
        assertThat(skorDokumen(hasil, "D1")).isCloseTo(bm25(idf, 1, 3, avgdl), within(1e-5));
        assertThat(skorDokumen(hasil, "D2")).isCloseTo(bm25(idf, 2, 5, avgdl), within(1e-5));
        assertThat(hasil.getSearchHit(0).getId()).isEqualTo("D2");   // muncul 2 kali menang walau dokumennya lebih panjang
        assertThat(hasil.getSearchHit(0).getExplanation().toString()).contains("computed as boost * idf * tf");
    }

    /** Rumus yang dipakai Elasticsearch: boost x idf x tf, dengan boost = k1 + 1 = 2.2 (query boost 1). */
    private static double bm25(double idf, double freq, double dl, double avgdl) {
        double k1 = 1.2, b = 0.75;
        double tf = freq / (freq + k1 * (1 - b + b * dl / avgdl));
        return (k1 + 1) * idf * tf;
    }

    private Query oktober(String zona) {
        return Query.of(q -> q.bool(b -> b
                .filter(f -> f.term(t -> t.field("rekening").value(REKENING_ANDI)))
                .filter(f -> f.range(r -> r.date(d -> d.field("waktu")
                        .gte("2026-10-01").lt("2026-11-01").timeZone(zona))))));
    }

    private SearchHits<Transaksi> cari(Query query) {
        return operations.search(NativeQuery.builder().withQuery(query).withMaxResults(20).build(), Transaksi.class);
    }

    private static List<String> id(SearchHits<Transaksi> hits) {
        return hits.getSearchHits().stream().map(SearchHit::getId).toList();
    }

    private static float skor(SearchHits<Transaksi> hits, String id) {
        return hits.getSearchHits().stream().filter(h -> h.getId().equals(id)).findFirst().orElseThrow().getScore();
    }

    private static double skorDokumen(SearchHits<Teks> hits, String id) {
        return hits.getSearchHits().stream().filter(h -> h.getId().equals(id)).findFirst().orElseThrow().getScore();
    }

    record Teks(@Id String id, String teks) {
    }
}`),
    paragraph('Hasil yang dibuktikan: "kopi kebun" dengan OR menemukan 4 dokumen (termasuk "Kopi Pagi Cerah"), dengan AND 3. Query yang hanya berisi filter memberi skor 0 untuk semua hit, padahal himpunan dokumennya sama dengan versi must. Should tanpa `minimum_should_match` mengembalikan semua 10 mutasi dengan 3 mutasi kopi di atas; dengan nilai 1 hanya 3. must_not membuang mutasi GAGAL tanpa mengubah skor yang lain. Derived query `Between` inklusif di kedua ujung (Rp28.000 dan Rp150.000 ikut). "Oktober" menurut UTC berisi 10 mutasi, menurut Asia/Jakarta 9, karena TRX-A10 terjadi 1 November pukul 01.30 WIB.'),
    callout('info', 'Rumus BM25 yang benar-benar dipakai Elasticsearch', 'skor = boost × idf × tf, dengan idf = ln(1 + (N − n + 0,5) / (n + 0,5)) dan tf = freq / (freq + k1 × (1 − b + b × dl / avgdl)), k1 = 1,2, b = 0,75. Untuk query tanpa boost, `_explain` menampilkan boost 2,2 = k1 + 1. Lucene versi baru menghapus faktor k1 + 1 dari rumusnya, tetapi peringkatnya sama karena faktor itu hanya mengalikan semua skor. Test menghitung ulang skor dua dokumen dan cocok sampai 5 desimal: dokumen dengan "biaya" dua kali menang walau lebih panjang. Statistik idf dihitung per shard, jadi pada index multi-shard dengan sedikit data skor bisa terasa aneh.'),
    heading('Repository: derived query dan @Query posisional'),
    lab(`${MAIN}/transaksi/TransaksiRepository.java`, `package id.playbook.es.transaksi;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

public interface TransaksiRepository extends ElasticsearchRepository<Transaksi, String> {

    // Derived query: Spring Data menyusun Query DSL dari nama method.
    Page<Transaksi> findByRekeningAndKanal(String rekening, String kanal, Pageable pageable);

    List<Transaksi> findByRekeningAndNominalBetween(String rekening, long min, long max);

    // Gaya @Query di catatan sumber: posisi ?0..?4 diisi argumen secara berurutan.
    // Semua parameter wajib terisi; nilai String di-escape oleh Spring Data.
    @Query("""
            {"bool": {
              "must":   [ {"match": {"keterangan": "?1"}} ],
              "filter": [
                {"term":  {"rekening": "?0"}},
                {"term":  {"kanal": "?2"}},
                {"range": {"nominal": {"gte": "?3", "lte": "?4"}}}
              ]
            }}""")
    List<Transaksi> cariLengkap(String rekening, String kataKunci, String kanal, Long min, Long max);
}`),
    paragraph('Spring Data mengganti `?0`, `?1`, dan seterusnya dengan nilai argumen yang diubah menjadi string; untuk String, tanda kutip dan backslash di-escape. Catatan sumber meminta memeriksa apakah angka di range harus ditulis tanpa kutip: di lab, `"gte": "?3"` dengan argumen Long tetap berjalan karena Elasticsearch membaca string angka. Argumen null tidak diubah menjadi klausa kosong: Spring Data melempar `ConversionException` ("Parameter value can\'t be null for placeholder at index \'2\'"), yang menjadi error 500 bila tidak ditangani.'),
    heading('Filter opsional dengan NativeQuery'),
    lab(`${MAIN}/transaksi/KriteriaPencarian.java`, `package id.playbook.es.transaksi;

import java.time.Instant;
import java.util.Objects;

/**
 * Kriteria pencarian mutasi. Semua field opsional kecuali rekening:
 * setiap pencarian selalu dibatasi ke satu rekening (isolasi data nasabah).
 */
public record KriteriaPencarian(String rekening, String kataKunci, String kanal, String status,
                                Long nominalMin, Long nominalMax, Instant dari, Instant sampai) {

    public KriteriaPencarian {
        Objects.requireNonNull(rekening, "rekening wajib diisi");
    }

    public static KriteriaPencarian untuk(String rekening) {
        return new KriteriaPencarian(rekening, null, null, null, null, null, null, null);
    }

    public KriteriaPencarian kataKunci(String nilai) {
        return new KriteriaPencarian(rekening, nilai, kanal, status, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian kanal(String nilai) {
        return new KriteriaPencarian(rekening, kataKunci, nilai, status, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian status(String nilai) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, nilai, nominalMin, nominalMax, dari, sampai);
    }

    public KriteriaPencarian nominal(Long min, Long max) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, status, min, max, dari, sampai);
    }

    /** Periode setengah terbuka [dari, sampai): batas akhir tidak ikut. */
    public KriteriaPencarian periode(Instant awal, Instant akhir) {
        return new KriteriaPencarian(rekening, kataKunci, kanal, status, nominalMin, nominalMax, awal, akhir);
    }
}`),
    lab(`${MAIN}/transaksi/PencarianTransaksi.java`, `package id.playbook.es.transaksi;

import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.stereotype.Service;

/** Pencarian mutasi dengan filter opsional: klausa hanya ditambahkan kalau nilainya ada. */
@Service
public class PencarianTransaksi {

    private final ElasticsearchOperations operations;

    public PencarianTransaksi(ElasticsearchOperations operations) {
        this.operations = operations;
    }

    public Page<Transaksi> cari(KriteriaPencarian k, Pageable pageable) {
        NativeQuery query = NativeQuery.builder()
                .withQuery(q -> q.bool(b -> susun(b, k)))
                .withPageable(pageable)
                .build();
        SearchHits<Transaksi> hasil = operations.search(query, Transaksi.class);
        List<Transaksi> isi = hasil.getSearchHits().stream().map(SearchHit::getContent).toList();
        return new PageImpl<>(isi, pageable, hasil.getTotalHits());
    }

    static BoolQuery.Builder susun(BoolQuery.Builder b, KriteriaPencarian k) {
        // filter = syarat ya/tidak: tidak menambah _score dan bisa di-cache.
        b.filter(f -> f.term(t -> t.field("rekening").value(k.rekening())));
        if (k.kanal() != null) {
            b.filter(f -> f.term(t -> t.field("kanal").value(k.kanal())));
        }
        if (k.status() != null) {
            b.filter(f -> f.term(t -> t.field("status").value(k.status())));
        }
        if (k.nominalMin() != null || k.nominalMax() != null) {
            b.filter(f -> f.range(r -> r.longNumber(n -> {
                n.field("nominal");
                if (k.nominalMin() != null) n.gte(k.nominalMin());   // inklusif
                if (k.nominalMax() != null) n.lte(k.nominalMax());   // inklusif
                return n;
            })));
        }
        if (k.dari() != null || k.sampai() != null) {
            b.filter(f -> f.range(r -> r.date(d -> {
                d.field("waktu");
                if (k.dari() != null) d.gte(k.dari().toString());
                if (k.sampai() != null) d.lt(k.sampai().toString());  // eksklusif
                return d;
            })));
        }
        // must = teks bebas: ikut menentukan _score (relevansi).
        if (k.kataKunci() != null && !k.kataKunci().isBlank()) {
            b.must(m -> m.multiMatch(mm -> mm.query(k.kataKunci())
                    .fields("keterangan", "keterangan.id", "merchant")));
        }
        return b;
    }
}`),
    paragraph('Filter rekening selalu dipasang di kode, tidak pernah bergantung pada input. Klausa lain hanya ditambahkan bila nilainya ada. Rentang nominal memakai `longNumber` agar batasnya tidak diubah ke double, dan periode memakai [dari, sampai) agar mutasi tepat di batas akhir tidak terhitung dua kali di dua periode berurutan.'),
    heading('Bukti: placeholder vs menyambung string'),
    lab(`${TEST}/PencarianDinamisTest.java`, `package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static id.playbook.es.DataContoh.REKENING_SARI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.es.transaksi.KriteriaPencarian;
import id.playbook.es.transaksi.PencarianTransaksi;
import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.query.StringQuery;

class PencarianDinamisTest extends UjiDenganElasticsearch {

    /** Input jahat: menutup string, menutup klausa must dan bool, lalu sisanya diabaikan. */
    static final String INJEKSI = "kopi\\"}}]}}";

    @Autowired
    PencarianTransaksi pencarian;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void hanyaRekeningBerartiSemuaMutasiRekeningItu() {
        Page<Transaksi> hasil = cari(KriteriaPencarian.untuk(REKENING_ANDI));

        assertThat(hasil.getTotalElements()).isEqualTo(10);
        assertThat(hasil.getContent()).allSatisfy(t -> assertThat(t.rekening()).isEqualTo(REKENING_ANDI));
    }

    @Test
    void klausaDitambahkanHanyaUntukFilterYangDiisi() {
        KriteriaPencarian qris = KriteriaPencarian.untuk(REKENING_ANDI).kanal("QRIS");

        assertThat(id(cari(qris))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A07", "TRX-A08");
        assertThat(id(cari(qris.status("BERHASIL")))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02", "TRX-A08");
        assertThat(id(cari(qris.status("BERHASIL").kataKunci("kopi")))).containsExactlyInAnyOrder("TRX-A01", "TRX-A02");
        assertThat(id(cari(qris.status("BERHASIL").kataKunci("kopi").nominal(30_000L, null)))).containsExactly("TRX-A02");
    }

    @Test
    void periodeOktoberWibDanBatasAkhirTidakIkut() {
        Instant awalOktoberWib = Instant.parse("2026-09-30T17:00:00Z");
        Instant awalNovemberWib = Instant.parse("2026-10-31T17:00:00Z");
        Instant waktuA10 = Instant.parse("2026-10-31T18:30:00Z");

        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(awalOktoberWib, awalNovemberWib))))
                .hasSize(9).doesNotContain("TRX-A10");
        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(null, waktuA10)))).doesNotContain("TRX-A10");
        assertThat(id(cari(KriteriaPencarian.untuk(REKENING_ANDI).periode(waktuA10, null)))).containsExactly("TRX-A10");
    }

    @Test
    void kataKunciIkutMemakaiAnalyzerIndonesia() {
        Page<Transaksi> hasil = pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI).kataKunci("bayar listrik"),
                PageRequest.of(0, 10));   // tanpa sort: urut _score

        assertThat(hasil.getContent().getFirst().id()).isEqualTo("TRX-A04");
    }

    @Test
    void queryPosisionalBekerjaKalauSemuaParameterTerisi() {
        // "?3" dan "?4" ditulis dalam tanda kutip; Elasticsearch tetap membacanya sebagai angka.
        assertThat(transaksiRepository.cariLengkap(REKENING_ANDI, "kopi", "QRIS", 20_000L, 30_000L))
                .extracting(Transaksi::id).containsExactlyInAnyOrder("TRX-A01", "TRX-A07");
    }

    @Test
    void parameterNullDiQueryPosisionalMenjadiException() {
        assertThatThrownBy(() -> transaksiRepository.cariLengkap(REKENING_ANDI, "kopi", null, 0L, 100_000L))
                .hasMessageContaining("Parameter value can't be null for placeholder at index '2'");
    }

    @Test
    void placeholderMenjagaInputTetapSebagaiData() {
        // Tanda kutip di-escape menjadi \\" sehingga input tetap di dalam string "query".
        List<Transaksi> hasil = transaksiRepository.cariLengkap(REKENING_ANDI, INJEKSI, "QRIS", 0L, 10_000_000L);

        assertThat(hasil).isNotEmpty().allSatisfy(t -> assertThat(t.rekening()).isEqualTo(REKENING_ANDI));
    }

    @Test
    void menyambungStringMembukaDataRekeningLain() {
        // JANGAN ditiru: input pengguna disambung langsung ke JSON.
        String json = """
                {"bool": {
                  "must":   [ {"match": {"keterangan": "%s"}} ],
                  "filter": [ {"term": {"rekening": "%s"}} ]
                }}""".formatted(INJEKSI, REKENING_ANDI);

        List<String> rekening = operations.search(new StringQuery(json), Transaksi.class).getSearchHits().stream()
                .map(SearchHit::getContent).map(Transaksi::rekening).toList();

        assertThat(rekening).contains(REKENING_SARI);   // filter rekening ikut terbuang
    }

    private Page<Transaksi> cari(KriteriaPencarian kriteria) {
        return pencarian.cari(kriteria, PageRequest.of(0, 20, Sort.by("waktu")));
    }

    private static List<String> id(Page<Transaksi> page) {
        return page.getContent().stream().map(Transaksi::id).toList();
    }
}`),
    callout('warn', 'Input yang disambung bisa menghapus filter keamanan', 'Dengan input `kopi"}}]}}`, query hasil sambungan string mengembalikan mutasi rekening Sari, artinya filter rekening tidak lagi berlaku. Input yang sama lewat placeholder `@Query` tetap terkurung di dalam string query dan hanya mengembalikan mutasi Andi. Jangan pernah menyusun JSON dari input pengguna, dan taruh filter rekening (dari token login) di kode bertipe, bukan di string.'),
    callout('tip', 'Struktur yang tahan perubahan', 'Controller tipis (validasi dan pemetaan parameter), service menyusun query dan menjaga aturan seperti filter rekening wajib dan min ≤ max, repository hanya untuk query sederhana, dan respons memakai DTO (`BarisMutasi`) agar kontrak API tidak ikut berubah saat mapping index berubah.'),
    ...quiz([
      ['ES-03', 'Nasabah mengetik "kebun kopi" padahal merchant tertulis "Kopi Kebun Kita". Query apa yang dipakai, dan bagaimana memastikan kedua kata ada?', 'match pada field text: analyzer memecah teks tersimpan dan teks pencarian menjadi token, jadi urutan kata tidak berpengaruh. match memakai OR secara bawaan; pasang operator and agar kedua token wajib ada. term gagal karena tidak menganalisis input.'],
      ['ES-06', 'Di halaman mutasi, kanal dan status dipilih dari dropdown, sedangkan teks pencarian menentukan peringkat. Di klausa bool mana masing-masing diletakkan, dan mengapa?', 'Teks bebas di must sebagai match karena relevansi harus memengaruhi urutan. Rekening, kanal, status, dan rentang nominal di filter karena hanya ya/tidak: tidak dihitung skornya dan bisa di-cache. Himpunan dokumennya sama; yang berbeda _score dan kecepatan.'],
      ['ES-07', 'Nasabah memfilter nominal Rp28.000–Rp150.000 dan mengeluh transaksi tepat Rp150.000 tidak muncul. Apa yang dicek?', 'gte dan lte inklusif, dan derived query Between juga inklusif, jadi Rp150.000 seharusnya muncul. Cek mapping nominal benar-benar angka, cek nilai yang benar-benar dikirim frontend, dan cek apakah ada yang memakai lt. Bila bisnis ingin batas atas eksklusif, baru pakai lt; dokumen tepat di batas membuktikan perilakunya.'],
      ['ES-08', 'Bisnis ingin mutasi GAGAL disembunyikan dan transaksi merchant kopi dinaikkan peringkatnya tanpa menyembunyikan yang lain. Bagaimana memperluas bool query?', 'Tambahkan must_not untuk status GAGAL (membuang tanpa mengubah skor yang lain) dan should untuk merchant kopi (menambah skor). Karena sudah ada filter rekening, should hanya menaikkan peringkat; ia baru menyaring bila minimum_should_match diisi.'],
      ['ES-09', 'Dua dokumen tampak mirip, tetapi skornya berbeda. Bagaimana mencari tahu sebabnya?', 'Bandingkan _score lalu jalankan _explain: terlihat idf, tf dengan normalisasi panjang field, dan boost. Filter tidak menyumbang skor, jadi perbedaan datang dari must atau should. Ingat juga statistik idf dihitung per shard, dan dokumen yang dihapus atau diperbarui masih ikut statistik sampai segmen di-merge.'],
      ['ES-11', 'Frontend hanya mengirim kata kunci dan kanal, tetapi endpoint pencarian lanjutan menjawab 400. Mengapa, dan apa yang terjadi bila @RequestParam cukup diubah menjadi required = false?', '@RequestParam wajib secara bawaan, jadi parameter yang hilang membuat 400. Bila hanya diubah menjadi required = false, @Query posisional tetap memuat semua klausa dan Spring Data melempar ConversionException untuk argumen null, yang menjadi 500. Susun bool query di kode, tambahkan klausa hanya untuk nilai yang ada, dan validasi min ≤ max.'],
      ['ES-13', 'Rekan ingin menyusun query dengan menyambung kata kunci nasabah ke string JSON. Apa tanggapanmu?', 'Tolak. Input bisa menutup string dan mengubah struktur query; di lab, input kopi"}}]}} membuat filter rekening hilang sehingga mutasi rekening lain ikut keluar. Pakai placeholder @Query yang meng-escape tanda kutip atau query builder bertipe, pasang filter rekening dari token di kode, dan batasi panjang input.'],
      ['ES-14', 'Controller memanggil repository langsung dan mengembalikan entity index sebagai JSON. Apa yang diperbaiki sebelum aplikasi membesar?', 'Tambahkan service untuk aturan bisnis seperti validasi rentang, filter opsional, dan filter rekening wajib, lalu kembalikan DTO agar kontrak API tidak terikat struktur dokumen index. Test integrasi untuk query dan respons REST menjaga aturan itu, dan controller tetap tipis.'],
    ]),
    ...practice('es-query', [
      'Jalankan `mvn test -Dtest=QueryDslTest,PencarianDinamisTest` dan baca setiap angka yang di-assert.',
      'Tambahkan `KriteriaPencarian.merchant(String)` yang memfilter `merchant.kunci`, beserta test yang membuktikan huruf besar-kecil tidak berpengaruh.',
      'Ubah periode di `periodeOktoberWibDanBatasAkhirTidakIkut` menjadi November dan tentukan dulu jumlah yang benar sebelum menjalankan test.',
      'Coba tiga input injeksi lain pada `menyambungStringMembukaDataRekeningLain` dan catat mana yang error dan mana yang membocorkan data.',
    ]),
    references(
      ['Elasticsearch: bool query', 'https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-bool-query'],
      ['Elasticsearch: range query dan time_zone', 'https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-range-query'],
      ['Elasticsearch: explain API', 'https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-explain'],
      ['Spring Data Elasticsearch: query methods dan @Query', 'https://docs.spring.io/spring-data/elasticsearch/reference/elasticsearch/repositories/elasticsearch-repository-queries.html'],
      ['Spring Data Elasticsearch: NativeQuery', 'https://docs.spring.io/spring-data/elasticsearch/reference/elasticsearch/template.html'],
    ),
  ],
};

const penyimpanan: Omit<Module, 'code'> = {
  id: 'es-penyimpanan-migrasi',
  title: 'Elasticsearch + Spring Boot (3/5): Menyimpan Data, Near-Real-Time, Migrasi Index & Kesehatan Cluster',
  summary: 'Kapan dokumen terlihat oleh search (repository save langsung refresh, ElasticsearchOperations tidak), GET by id yang real-time, save yang menimpa seluruh dokumen vs update parsial, loader data contoh yang menimpa edit manual, migrasi dengan _reindex dan alias, status yellow di cluster satu node, dan alur debugging saat pencarian kosong.',
  track: TRACK, source: springElasticsearchSource, duration: '2 jam', level: 'Med',
  blocks: [
    paragraph('Bagian 8 catatan sumber berisi data contoh, masalah umum, dan alur debugging. Modul ini membuktikan perilaku menulis data, termasuk satu klaim catatan yang tidak berlaku untuk repository Spring Data versi sekarang.'),
    table(['Cara menulis atau membaca', 'Langsung terlihat oleh search?', 'Dibuktikan oleh'], [
      ['`ElasticsearchRepository.save` / `saveAll`', 'Ya: repository memanggil refresh setelah menulis bila RefreshPolicy template tidak diatur', '`saveLewatRepositoryLangsungBisaDicari`'],
      ['`ElasticsearchOperations.save`', 'Tidak, sampai refresh berikutnya (bawaan sekitar 1 detik; `-1` mematikannya)', '`saveLewatOperationsBelumTerlihatOlehSearchSampaiRefresh`'],
      ['`findById` / `operations.get`', 'Ya, GET by id real-time', 'Test yang sama'],
    ]),
    lab(`${TEST}/PenyimpananTest.java`, `package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;

import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.document.Document;
import org.springframework.data.elasticsearch.core.index.Settings;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.data.elasticsearch.core.query.UpdateQuery;

class PenyimpananTest extends UjiDenganElasticsearch {

    static final IndexCoordinates TANPA_REFRESH = IndexCoordinates.of("uji_tanpa_refresh");

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
        operations.indexOps(TANPA_REFRESH).delete();
    }

    @Test
    void saveLewatRepositoryLangsungBisaDicari() {
        transaksiRepository.save(baru("TRX-A11"));

        // SimpleElasticsearchRepository memanggil refresh setelah save bila RefreshPolicy tidak diatur
        assertThat(operations.count(milikAndi(), Transaksi.class)).isEqualTo(11);
    }

    @Test
    void saveLewatOperationsBelumTerlihatOlehSearchSampaiRefresh() {
        IndexOperations index = operations.indexOps(TANPA_REFRESH);
        Settings settings = index.createSettings(Transaksi.class).flatten();   // termasuk normalizer
        settings.put("index.refresh_interval", "-1");                           // refresh otomatis mati
        index.create(settings, index.createMapping(Transaksi.class));

        operations.save(baru("TRX-A11"), TANPA_REFRESH);

        assertThat(operations.count(milikAndi(), TANPA_REFRESH)).isZero();                       // search: near-real-time
        assertThat(operations.get("TRX-A11", Transaksi.class, TANPA_REFRESH)).isNotNull();       // GET by id: real-time
        index.refresh();
        assertThat(operations.count(milikAndi(), TANPA_REFRESH)).isEqualTo(1);
    }

    @Test
    void saveDenganIdYangSamaMenggantiSeluruhDokumen() {
        Transaksi lama = transaksiRepository.findById("TRX-A09").orElseThrow();

        transaksiRepository.save(new Transaksi(lama.id(), lama.rekening(), null, null, lama.kanal(),
                "BERHASIL", lama.nominal(), lama.waktu()));

        Transaksi sekarang = transaksiRepository.findById("TRX-A09").orElseThrow();
        assertThat(sekarang.status()).isEqualTo("BERHASIL");
        assertThat(sekarang.keterangan()).isNull();   // field yang tidak dikirim ikut hilang
        assertThat(transaksiRepository.count()).isEqualTo(14);   // bukan dokumen baru
    }

    @Test
    void updateParsialHanyaMengubahFieldYangDikirim() {
        tandaiBerhasil("TRX-A09");

        Transaksi sekarang = transaksiRepository.findById("TRX-A09").orElseThrow();
        assertThat(sekarang.status()).isEqualTo("BERHASIL");
        assertThat(sekarang.keterangan()).isEqualTo("Top up dompet digital");
    }

    @Test
    void loaderNaifMenimpaPerubahanManualSetiapStart() {
        tandaiBerhasil("TRX-A09");

        transaksiRepository.saveAll(DataContoh.transaksi());   // seperti CommandLineRunner di catatan sumber

        assertThat(transaksiRepository.findById("TRX-A09").orElseThrow().status()).isEqualTo("PENDING");
    }

    @Test
    void loaderYangMemeriksaIsiIndexTidakMenimpa() {
        tandaiBerhasil("TRX-A09");

        new MuatDataContoh(transaksiRepository, saranRepository).run(null);

        assertThat(transaksiRepository.findById("TRX-A09").orElseThrow().status()).isEqualTo("BERHASIL");
    }

    private void tandaiBerhasil(String id) {
        operations.update(UpdateQuery.builder(id)
                .withDocument(Document.create().append("status", "BERHASIL")).build(),
                IndexCoordinates.of("transaksi_v2"));
    }

    private static Query milikAndi() {
        return NativeQuery.builder().withQuery(q -> q.term(t -> t.field("rekening").value(REKENING_ANDI))).build();
    }

    private static Transaksi baru(String id) {
        return new Transaksi(id, REKENING_ANDI, "Pembayaran QRIS Kopi Kelana", "Kopi Kelana", "QRIS",
                "BERHASIL", 25_000, Instant.parse("2026-11-02T01:00:00Z"));
    }
}`),
    callout('warn', 'Koreksi soal near-real-time', 'Catatan sumber menyebut dokumen yang disimpan lewat repository belum terlihat oleh search sampai refresh. Di Spring Data Elasticsearch 6.2, `SimpleElasticsearchRepository` justru memanggil refresh setelah setiap save bila RefreshPolicy pada template tidak diatur, jadi search langsung menemukannya. Penjelasan near-real-time tetap benar untuk `ElasticsearchOperations`, bulk, dan penulis lain. Refresh di setiap tulis memperlambat indexing massal; untuk beban tinggi, atur RefreshPolicy pada template dan biarkan refresh berkala bekerja.'),
    paragraph('`save` dengan ID yang sudah ada menggantikan seluruh dokumen: field yang tidak dikirim ikut hilang. Untuk mengubah sebagian field, pakai update parsial (`UpdateQuery` dengan `Document` berisi field yang berubah). Karena itu loader yang menyimpan data contoh di setiap start akan menimpa perubahan manual; loader di lab hanya aktif di profil `contoh` dan berhenti bila index sudah berisi.'),
    lab(`${MAIN}/MuatDataContoh.java`, `package id.playbook.es;

import id.playbook.es.merchant.SaranMerchantRepository;
import id.playbook.es.transaksi.TransaksiRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Pengisi data contoh, hanya aktif di profil "contoh".
 * save() dengan ID yang sudah ada MENGGANTI dokumen, jadi loader yang jalan di setiap start
 * akan menimpa perubahan manual. Karena itu: lewati kalau index sudah berisi.
 */
@Component
@Profile("contoh")
class MuatDataContoh implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(MuatDataContoh.class);

    private final TransaksiRepository transaksi;
    private final SaranMerchantRepository saran;

    MuatDataContoh(TransaksiRepository transaksi, SaranMerchantRepository saran) {
        this.transaksi = transaksi;
        this.saran = saran;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (transaksi.count() > 0) {
            log.info("Data contoh dilewati: index sudah berisi {} dokumen", transaksi.count());
            return;
        }
        transaksi.saveAll(DataContoh.transaksi());
        saran.saveAll(DataContoh.merchant());
        log.info("Data contoh dimuat: {} transaksi, {} merchant", transaksi.count(), saran.count());
    }
}`),
    heading('Migrasi index tanpa downtime'),
    list([
      'Buat index baru (`transaksi_v2`) dengan mapping yang benar sebelum data masuk.',
      'Salin data dengan `_reindex` dari index lama, atau muat ulang dari database sumber.',
      'Verifikasi `GET transaksi_v2/_count` dan `GET transaksi_v2/_mapping`.',
      'Pindahkan alias (misalnya `transaksi`) ke index baru dalam satu aksi alias, sehingga aplikasi yang membaca alias tidak perlu deploy ulang.',
      'Simpan index lama untuk rollback, hapus setelah semuanya terverifikasi.',
    ]),
    paragraph('Test `reindexKeIndexBaruLaluPindahkanAlias` di modul 1 menjalankan langkah ini: term "BI-FAST" yang gagal di `mutasi_lama` berhasil di `transaksi_v2` dan lewat alias `transaksi`. Mengganti `@Document(indexName)` saja tidak memindahkan data apa pun.'),
    heading('Shard, replika, dan status cluster'),
    lab(`${TEST}/KlusterTest.java`, `package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.HealthStatus;
import id.playbook.es.merchant.SaranMerchant;
import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class KlusterTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Test
    void replikaTidakPernahDitaruhDiNodeYangSamaDenganPrimary() throws IOException {
        operations.indexOps(IndexCoordinates.of("uji_replika")).delete();
        client.indices().create(c -> c.index("uji_replika"));   // bawaan: 1 primary + 1 replica

        assertThat(status("uji_replika", HealthStatus.Yellow)).isEqualTo(HealthStatus.Yellow);
        assertThat(client.cat().shards(s -> s.index("uji_replika")).shards())
                .extracting(r -> r.prirep() + ":" + r.state())
                .containsExactlyInAnyOrder("p:STARTED", "r:UNASSIGNED");

        client.indices().putSettings(p -> p.index("uji_replika").settings(s -> s.numberOfReplicas("0")));
        assertThat(status("uji_replika", HealthStatus.Green)).isEqualTo(HealthStatus.Green);
    }

    @Test
    void indexAplikasiHijauKarenaReplikaNol() throws IOException {
        siapkanTransaksi();
        siapkanSaranMerchant();

        assertThat(status("transaksi_v2", HealthStatus.Green)).isEqualTo(HealthStatus.Green);   // dari file JSON
        assertThat(operations.indexOps(SaranMerchant.class).getSettings().flatten())
                .containsEntry("index.number_of_replicas", "0");                                  // dari anotasi
    }

    private HealthStatus status(String index, HealthStatus tunggu) throws IOException {
        return client.cluster().health(h -> h.index(index).waitForStatus(tunggu).timeout(t -> t.time("30s")))
                .status();
    }
}`),
    paragraph('Index baru tanpa pengaturan mendapat 1 primary dan 1 replika. Elasticsearch tidak pernah menaruh replika di node yang sama dengan primary-nya, jadi di cluster satu node replika berstatus UNASSIGNED dan kesehatan index yellow; replika 0 membuatnya green. Replika memberi failover dan kapasitas baca, tetapi ikut menyalin penghapusan yang salah: backup yang sesungguhnya adalah snapshot.'),
    heading('Alur debugging saat pencarian kosong'),
    table(['Pertanyaan', 'Cek', 'Dibuktikan di'], [
      ['Aplikasi membaca index yang benar?', '`GET _cat/indices?v`, `@Document(indexName)`, alias', 'Modul ini'],
      ['Dokumennya ada?', '`GET transaksi_v2/_count`, `GET transaksi_v2/_doc/TRX-A01` (real-time)', '`PenyimpananTest`'],
      ['Tipe field cocok dengan query?', '`GET transaksi_v2/_mapping`: term butuh keyword', '`MappingTest`'],
      ['Nilai dan huruf persis sama?', 'Keyword peka huruf besar-kecil kecuali diberi normalizer', '`MappingTest`'],
      ['Dokumen baru saja ditulis?', 'Near-real-time: tunggu refresh atau `POST transaksi_v2/_refresh` di dev/test', '`PenyimpananTest`'],
      ['Token apa yang tersimpan?', '`POST transaksi_v2/_analyze`', '`MappingTest`'],
      ['Mengapa cocok atau tidak, dan dari mana skornya?', '`GET transaksi_v2/_explain/TRX-A01`, `_validate/query?explain`', '`QueryDslTest`'],
    ]),
    ...quiz([
      ['ES-10', 'Mutasi yang disimpan lewat TransaksiRepository langsung ditemukan search, sedangkan rekan yang menulis lewat ElasticsearchOperations.save tidak menemukannya. Mengapa berbeda?', 'Elasticsearch near-real-time: dokumen terlihat oleh search setelah refresh. SimpleElasticsearchRepository memanggil refresh setelah setiap save bila RefreshPolicy template tidak diatur, sedangkan ElasticsearchOperations.save tidak. GET by id selalu real-time. Di produksi jangan memaksa refresh di setiap tulis; di test, refresh secara eksplisit.'],
      ['ES-15', 'Loader data contoh berjalan di setiap start, dan status TRX-A09 yang diubah manual menjadi BERHASIL selalu kembali PENDING. Mengapa?', 'save dengan ID yang sudah ada menggantikan seluruh dokumen, jadi loader menimpa perubahan manual di setiap start. Jalankan loader hanya di profil dev, lewati bila index sudah berisi atau cek existsById per dokumen, atau pakai job seed terpisah. ID menentukan apakah save membuat atau mengganti dokumen.'],
      ['ES-16', 'Setelah @Document diganti ke transaksi_v2, findAll hanya menemukan satu dokumen dan data lama seolah hilang. Apa yang terjadi?', 'Anotasi hanya mengubah index yang dibaca dan ditulis entity; Elasticsearch tidak menyalin data, dan index lama tetap utuh. Pindahkan data dengan _reindex atau muat ulang dari database sumber, verifikasi _count dan _mapping, lalu arahkan alias. Simpan index lama untuk rollback.'],
      ['ES-20', 'Cluster dev satu node berstatus yellow, dan stakeholder bertanya apakah replika sama dengan backup. Bagaimana menjawabnya?', 'Yellow berarti semua primary aktif tetapi ada replika yang tidak bisa ditempatkan, karena replika tidak pernah ditaruh di node yang sama dengan primary-nya. Replika memberi failover dan kapasitas baca, tetapi ikut menyalin penghapusan yang salah, jadi bukan backup; backup adalah snapshot. Shard adalah index Lucene yang memegang satu partisi data.'],
    ]),
    ...practice('es-penyimpanan', [
      'Jalankan `mvn test -Dtest=PenyimpananTest,KlusterTest` dan jelaskan mengapa test kedua di PenyimpananTest memakai `refresh_interval` -1.',
      'Tulis test yang membuktikan update parsial tidak menghapus `merchant`, sedangkan save dengan `merchant` null menghapusnya.',
      'Praktikkan migrasi: ubah `kanal` menjadi multi-field, buat `transaksi_v3`, reindex, pindahkan alias, dan pastikan test lama tetap hijau.',
    ]),
    references(
      ['Elasticsearch: near real-time search', 'https://www.elastic.co/docs/manage-data/data-store/near-real-time-search'],
      ['Elasticsearch: reindex API', 'https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-reindex'],
      ['Elasticsearch: aliases', 'https://www.elastic.co/docs/manage-data/data-store/aliases'],
      ['Elasticsearch: cluster health', 'https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-cluster-health'],
      ['Elasticsearch: snapshot and restore', 'https://www.elastic.co/docs/deploy-manage/tools/snapshot-and-restore'],
    ),
  ],
};

const pagination: Omit<Module, 'code'> = {
  id: 'es-pagination-api',
  title: 'Elasticsearch + Spring Boot (4/5): Pagination, Sorting & Kontrak API',
  summary: 'Pageable berbasis nol, metadata Page dan bentuk JSON-nya di Boot 4.2 (PagedModel vs serialisasi langsung yang memicu peringatan), sort dinamis dengan allowlist dan tiebreaker, validasi ukuran dan kedalaman halaman, batas 10.000 hasil, dan search_after yang menelusuri 10.050 dokumen.',
  track: TRACK, source: springElasticsearchSource, duration: '2 jam', level: 'Med',
  blocks: [
    paragraph('Bagian 9 catatan sumber memakai `Pageable`, `PageRequest`, dan `Page`, lalu mengingatkan bahwa API produksi tidak boleh memercayai input klien. Modul ini menuliskan gerbang validasi itu di controller dan menguji batas-batas Elasticsearch yang sebenarnya.'),
    lab(`${MAIN}/transaksi/TransaksiController.java`, `package id.playbook.es.transaksi;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/rekening/{rekening}/transaksi")
public class TransaksiController {

    /** Allowlist kolom urut: hanya angka/tanggal. Field text tidak bisa diurutkan. */
    private static final Set<String> KOLOM_URUT = Set.of("waktu", "nominal");

    /** Sama dengan index.max_result_window bawaan: from + size tidak boleh melewatinya. */
    private static final int BATAS_JENDELA = 10_000;

    private final PencarianTransaksi pencarian;

    public TransaksiController(PencarianTransaksi pencarian) {
        this.pencarian = pencarian;
    }

    // Di produksi rekening diambil dari token login, bukan dari path, agar nasabah
    // tidak bisa membaca rekening orang lain (IDOR).
    @GetMapping
    public PagedModel<BarisMutasi> cari(
            @PathVariable String rekening,
            @RequestParam(required = false) @Size(max = 100) String q,
            @RequestParam(required = false) String kanal,
            @RequestParam(required = false) @PositiveOrZero Long min,
            @RequestParam(required = false) @PositiveOrZero Long max,
            @RequestParam(defaultValue = "0") @PositiveOrZero int halaman,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int ukuran,
            @RequestParam(defaultValue = "waktu,desc") String urut) {

        if (min != null && max != null && min > max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "min tidak boleh lebih besar dari max");
        }
        if ((long) (halaman + 1) * ukuran > BATAS_JENDELA) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "halaman terlalu dalam, persempit filter");
        }
        Sort sort = urutan(urut).and(Sort.by("id"));   // id = tiebreaker agar urutan stabil antarhalaman
        var kriteria = KriteriaPencarian.untuk(rekening).kataKunci(q).kanal(kanal).nominal(min, max);
        return new PagedModel<>(pencarian.cari(kriteria, PageRequest.of(halaman, ukuran, sort))
                .map(BarisMutasi::dari));
    }

    private static Sort urutan(String urut) {
        String[] bagian = urut.split(",");
        String kolom = bagian[0];
        String arah = bagian.length > 1 ? bagian[1] : "asc";
        if (!KOLOM_URUT.contains(kolom) || !Set.of("asc", "desc").contains(arah)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "urut harus waktu|nominal,asc|desc");
        }
        return Sort.by(Sort.Direction.fromString(arah), kolom);
    }
}`),
    lab(`${MAIN}/transaksi/BarisMutasi.java`, `package id.playbook.es.transaksi;

import java.time.Instant;

/** DTO respons API: kontrak API tidak ikut berubah kalau struktur dokumen index berubah. */
public record BarisMutasi(String id, String keterangan, String merchant, String kanal,
                          String status, long nominal, Instant waktu) {

    static BarisMutasi dari(Transaksi t) {
        return new BarisMutasi(t.id(), t.keterangan(), t.merchant(), t.kanal(),
                t.status(), t.nominal(), t.waktu());
    }
}`),
    table(['Kebutuhan UI', 'Sumber angka', 'Catatan'], [
      ['Isi halaman', '`content`', 'DTO, bukan dokumen index'],
      ['"Halaman 2 dari 4"', '`page.number` + 1 dan `page.totalPages`', '`number` berbasis nol'],
      ['Tombol Berikutnya', '`page.number + 1 < page.totalPages`', 'PagedModel tidak punya field `last`'],
      ['"10 mutasi"', '`page.totalElements`', 'Bukan jumlah isi halaman ini'],
    ]),
    lab(`${TEST}/ControllerTest.java`, `package id.playbook.es;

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

        assertThat(json).contains("\\"pageable\\"", "\\"totalElements\\":5", "\\"last\\":false", "\\"numberOfElements\\":2");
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
}`),
    callout('warn', 'Koreksi bentuk JSON Page', 'Tabel di bagian 9.4 catatan sumber (`pageable`, `numberOfElements`, `first`, `last`, `empty`) adalah hasil serialisasi `PageImpl` apa adanya. Di Boot 4.2 itu masih perilaku bawaan (`spring.data.web.pageable.serialization-mode=direct`), tetapi Spring Data mencatat peringatan "Serializing PageImpl instances as-is is not supported" karena strukturnya tidak dijamin stabil. Kembalikan `PagedModel` (seperti controller lab) atau set mode `via-dto`: bentuknya `{content, page: {size, number, totalElements, totalPages}}`.'),
    lab(`${TEST}/PaginationTest.java`, `package id.playbook.es;

import static id.playbook.es.DataContoh.REKENING_ANDI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import id.playbook.es.transaksi.KriteriaPencarian;
import id.playbook.es.transaksi.PencarianTransaksi;
import id.playbook.es.transaksi.Transaksi;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.TotalHitsRelation;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class PaginationTest extends UjiDenganElasticsearch {

    static final IndexCoordinates BESAR = IndexCoordinates.of("transaksi_besar");
    static final int JUMLAH_BESAR = 10_050;

    @Autowired
    PencarianTransaksi pencarian;

    @BeforeEach
    void siapkan() {
        siapkanTransaksi();
    }

    @Test
    void nomorHalamanDimulaiDariNol() {
        Sort urut = Sort.by("waktu");
        Page<Transaksi> pertama = transaksiRepository.findByRekeningAndKanal(REKENING_ANDI, "QRIS", PageRequest.of(0, 3, urut));
        Page<Transaksi> kedua = transaksiRepository.findByRekeningAndKanal(REKENING_ANDI, "QRIS", PageRequest.of(1, 3, urut));

        assertThat(pertama.getContent()).extracting(Transaksi::id).containsExactly("TRX-A01", "TRX-A02", "TRX-A07");
        assertThat(pertama.getTotalElements()).isEqualTo(4);
        assertThat(pertama.getTotalPages()).isEqualTo(2);
        assertThat(pertama.isFirst()).isTrue();
        assertThat(pertama.hasNext()).isTrue();
        assertThat(kedua.getContent()).extracting(Transaksi::id).containsExactly("TRX-A08");
        assertThat(kedua.getNumberOfElements()).isEqualTo(1);   // berbeda dari ukuran halaman (3)
        assertThat(kedua.isLast()).isTrue();
    }

    @Test
    void nilaiUrutKembarDiurutkanLagiOlehTiebreaker() {
        // A01 dan A07 sama-sama Rp28.000; id membuat urutannya pasti di setiap halaman
        Page<Transaksi> termurah = pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI),
                PageRequest.of(0, 2, Sort.by("nominal").and(Sort.by("id"))));

        assertThat(termurah.getContent()).extracting(Transaksi::id).containsExactly("TRX-A01", "TRX-A07");
    }

    @Test
    void mengurutkanFieldTextDitolakElasticsearch() {
        assertThatThrownBy(() -> pencarian.cari(KriteriaPencarian.untuk(REKENING_ANDI),
                PageRequest.of(0, 5, Sort.by("keterangan"))))
                .hasMessageContaining("Fielddata is disabled on [keterangan]");
    }

    @Test
    void lebihDariSepuluhRibuHasil() {
        isiIndexBesar();
        NativeQuery semua = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(0, 10)).build();

        // 1. Jumlah total bawaan berhenti di 10.000 ("paling sedikit 10.000")
        SearchHits<Transaksi> bawaan = operations.search(semua, Transaksi.class, BESAR);
        assertThat(bawaan.getTotalHits()).isEqualTo(10_000);
        assertThat(bawaan.getTotalHitsRelation()).isEqualTo(TotalHitsRelation.GREATER_THAN_OR_EQUAL_TO);

        // 2. track_total_hits=true menghitung tepat, dengan biaya lebih besar
        NativeQuery tepat = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(0, 10)).withTrackTotalHits(true).build();
        assertThat(operations.search(tepat, Transaksi.class, BESAR).getTotalHits()).isEqualTo(JUMLAH_BESAR);

        // 3. from + size melewati index.max_result_window (10.000) ditolak
        NativeQuery terlaluDalam = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                .withPageable(PageRequest.of(1_000, 10)).build();
        assertThatThrownBy(() -> operations.search(terlaluDalam, Transaksi.class, BESAR))
                .hasMessageContaining("Result window is too large");
    }

    @Test
    void searchAfterMenelusuriSemuaDokumenTanpaBatasJendela() {
        isiIndexBesar();
        Sort urut = Sort.by("waktu").and(Sort.by("id"));   // id unik = tiebreaker
        Set<String> terlihat = new HashSet<>();
        List<Object> setelah = null;
        int permintaan = 0;

        while (true) {
            var builder = NativeQuery.builder().withQuery(q -> q.matchAll(m -> m))
                    .withPageable(PageRequest.of(0, 1_000, urut));
            if (setelah != null) {
                builder.withSearchAfter(setelah);
            }
            SearchHits<Transaksi> halaman = operations.search(builder.build(), Transaksi.class, BESAR);
            permintaan++;
            if (!halaman.hasSearchHits()) {
                break;
            }
            halaman.getSearchHits().forEach(h -> terlihat.add(h.getId()));
            SearchHit<Transaksi> terakhir = halaman.getSearchHit(halaman.getSearchHits().size() - 1);
            setelah = terakhir.getSortValues();
        }

        assertThat(terlihat).hasSize(JUMLAH_BESAR);   // tanpa duplikat, tanpa yang terlewat
        assertThat(permintaan).isEqualTo(12);         // 11 halaman berisi + 1 halaman kosong
    }

    private void isiIndexBesar() {
        IndexOperations index = operations.indexOps(BESAR);
        if (index.exists()) {
            return;
        }
        index.create(index.createSettings(Transaksi.class), index.createMapping(Transaksi.class));
        Instant awal = Instant.parse("2026-01-01T00:00:00Z");
        List<Transaksi> data = IntStream.range(0, JUMLAH_BESAR)
                .mapToObj(i -> new Transaksi("TRX-%05d".formatted(i), REKENING_ANDI, "Pembayaran QRIS",
                        "Kopi Kebun Kita", "QRIS", "BERHASIL", 10_000 + i, awal.plusSeconds(60L * (i / 2))))
                .toList();   // setiap dua transaksi berbagi waktu yang sama
        operations.save(data, BESAR);
        index.refresh();
    }
}`),
    paragraph('Yang dibuktikan dengan 10.050 dokumen: jumlah total bawaan berhenti di 10.000 dengan relasi "paling sedikit" (gte), dan baru tepat 10.050 dengan `track_total_hits=true`, yang lebih mahal. Halaman 1.000 dengan ukuran 10 (from + size = 10.010) ditolak "Result window is too large" karena melewati `index.max_result_window`. `search_after` dengan sort waktu lalu id menelusuri semua dokumen dalam 11 halaman berisi plus 1 halaman kosong, tanpa duplikat, padahal setiap dua dokumen berbagi waktu yang sama. Mengurutkan field text ditolak ("Fielddata is disabled on [keterangan]").'),
    callout('tip', 'Saat data terus bertambah', '`search_after` saja melihat index yang berubah di antara halaman. Untuk ekspor yang konsisten, buka point in time (PIT) lalu kirim id PIT bersama `search_after` (`withPointInTime` di NativeQuery), dan tutup PIT setelah selesai.'),
    ...quiz([
      ['ES-12', 'Pencarian "transfer" di satu merchant besar menghasilkan 50.000 dokumen dan browser membeku. Apa yang ditambahkan, dan batas apa yang perlu diketahui?', 'Pagination: terima halaman, ukuran, dan urutan, lalu kembalikan satu halaman beserta metadata. from + size dibatasi index.max_result_window (bawaan 10.000), dan jumlah total bawaan berhenti di 10.000 dengan relasi gte kecuali track_total_hits=true. Untuk penelusuran sangat dalam seperti ekspor, pakai search_after.'],
      ['ES-21', 'Frontend meminta page=1 untuk halaman pertama mutasi, tetapi yang datang halaman kedua. Apa yang terjadi?', 'Nomor halaman Spring Data berbasis nol: page 0 adalah halaman pertama karena from = nomor halaman × ukuran. Dokumentasikan di API atau konversi dari nomor berbasis satu di controller. PageRequest.of(0, 5) berarti halaman pertama berisi paling banyak 5 data, bukan halaman ke-5.'],
      ['ES-22', 'Halaman mutasi harus menampilkan "halaman 2 dari 4" dan mengaktifkan tombol Berikutnya. Data apa yang dikembalikan endpoint di Boot 4.2, dan dari mana angkanya?', 'Kembalikan PagedModel: content plus page berisi number, size, totalElements, totalPages. Halaman yang ditampilkan = number + 1, tombol Berikutnya aktif bila number + 1 < totalPages. Field first dan last hanya ada di serialisasi PageImpl langsung yang tidak dijamin stabil dan memicu peringatan.'],
      ['ES-23', 'Rekan membuat satu method repository untuk setiap kombinasi urutan dan halaman. Bagaimana menyederhanakannya?', 'Satu method yang menerima Pageable, karena Pageable membawa nomor halaman, ukuran, dan Sort sekaligus. Controller membaca parameter urut (misalnya nominal,desc), memvalidasinya, lalu membangun PageRequest.of(halaman, ukuran, Sort.by(arah, kolom).and(Sort.by("id"))). Klien bisa mengubah halaman dan urutan tanpa kode repository baru.'],
      ['ES-24', 'Klien memanggil /transaksi?urut=rahasia,asc&ukuran=1000000. Mengapa berbahaya, dan apa yang diubah?', 'Input yang dipercaya begitu saja bisa mengurutkan field sembarang (error atau membuka struktur internal), dan ukuran raksasa membebani cluster serta respons. Pakai allowlist kolom urut, validasi arah asc/desc, batasi ukuran (misalnya 100) dan kedalaman halaman, lalu jawab 400 untuk input tidak valid. Field text tidak bisa diurutkan, jadi butuh subfield keyword.'],
      ['ES-25', 'Nasabah terus menekan Berikutnya dan API melambat di halaman ribuan lalu gagal. Mengapa, dan apa alternatifnya?', 'Dengan from + size setiap shard mengumpulkan lalu membuang semua hit yang dilewati, jadi biaya tumbuh bersama offset, dan Elasticsearch menolak bila from + size melewati 10.000. Untuk penelusuran dalam pakai search_after dengan sort values hit terakhir dan tiebreaker unik, ditambah point in time bila datanya terus berubah. Untuk daftar mutasi biasa, batasi kedalaman dan dorong filter tanggal.'],
    ]),
    ...practice('es-pagination', [
      'Jalankan `mvn test -Dtest=ControllerTest,PaginationTest` dan cocokkan setiap angka dengan penjelasan di modul ini.',
      'Ubah endpoint agar menerima nomor halaman berbasis satu tanpa mengubah repository, beserta test-nya.',
      'Tulis versi `searchAfterMenelusuriSemuaDokumenTanpaBatasJendela` yang memakai point in time.',
    ]),
    references(
      ['Elasticsearch: paginate search results (from/size, search_after, PIT)', 'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results'],
      ['Elasticsearch: The search API (track_total_hits)', 'https://www.elastic.co/docs/solutions/search/the-search-api'],
      ['Spring Data Commons: dukungan web dan PagedModel', 'https://docs.spring.io/spring-data/commons/reference/repositories/core-extensions.html'],
      ['Spring Framework: MockMvcTester', 'https://docs.spring.io/spring-framework/reference/testing/mockmvc/assertj.html'],
    ),
  ],
};

const fuzzy: Omit<Module, 'code'> = {
  id: 'es-fuzzy-autocomplete',
  title: 'Elasticsearch + Spring Boot (5/5): Fuzzy Search, Autocomplete & Sinkronisasi Index',
  summary: 'Jarak edit dan fuzziness AUTO yang dibuktikan per panjang kata (pertukaran dua huruf dihitung satu edit), prefix_length, search_as_you_type dan subfield shingle-nya, bool_prefix yang memakai OR, batas lima saran, sinkronisasi index saran lewat event idempoten, alternatif tanpa index kedua, dan jawaban interview 60 detik.',
  track: TRACK, source: springElasticsearchSource, duration: '2,5 jam', level: 'Med',
  blocks: [
    paragraph('Bagian 10–11 catatan sumber menambahkan pencarian yang toleran salah ketik dan saran saat mengetik. Lab memakai index `saran_merchant` berisi 14 merchant fiktif, enam di antaranya berawalan "Kopi".'),
    table(['', 'Fuzzy search', 'Autocomplete'], [
      ['Masalah', 'Kata salah ketik: "apotik"', 'Kata belum selesai: "kop"'],
      ['Mapping', 'Field text biasa', '`search_as_you_type`'],
      ['Query', 'match + `fuzziness`', 'multi_match `type: bool_prefix`'],
      ['Biaya', 'Memeriksa banyak term mirip', 'Subfield tambahan saat indexing'],
    ]),
    heading('Fuzzy search: jarak edit dan AUTO'),
    paragraph('Jarak edit menghitung operasi satu huruf untuk mengubah satu kata menjadi kata lain: sisip, hapus, ganti, dan (yang tidak disebut catatan sumber) tukar dua huruf bersebelahan, karena `fuzzy_transpositions` bernilai true secara bawaan. Tanpa itu "kpoi" berjarak 2 dari "kopi" dan tidak ditemukan.'),
    table(['Panjang kata yang diketik', 'Edit yang diizinkan AUTO', 'Bukti di lab'], [
      ['1–2 huruf', '0', '"ba" tidak menemukan "Bu"; dengan fuzziness 1 baru ditemukan'],
      ['3–5 huruf', '1', '"apatk" (2 edit dari "apotek") tidak ditemukan; "kpoi" (1 tukar) ditemukan'],
      ['6 huruf atau lebih', '2', '"apatik" (2 edit) menemukan kedua apotek'],
    ]),
    lab(`${MAIN}/merchant/SaranMerchantRepository.java`, `package id.playbook.es.merchant;

import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.elasticsearch.annotations.Query;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

public interface SaranMerchantRepository extends ElasticsearchRepository<SaranMerchant, String> {

    // Autocomplete: kata-kata awal dicocokkan utuh, kata terakhir sebagai prefix.
    @Query("""
            {"multi_match": {
              "query": "?0",
              "type": "bool_prefix",
              "fields": ["nama", "nama._2gram", "nama._3gram"]
            }}""")
    List<SaranMerchant> saran(String ketikan, Pageable batas);

    // Toleran salah ketik: jarak edit mengikuti panjang kata (AUTO),
    // huruf pertama harus benar (prefix_length 1) agar lebih murah dan tidak ngawur.
    @Query("""
            {"match": {
              "nama": {"query": "?0", "fuzziness": "AUTO", "prefix_length": 1}
            }}""")
    List<SaranMerchant> cariMirip(String nama, Pageable batas);
}`),
    lab(`${TEST}/FuzzyTest.java`, `package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch._types.query_dsl.MatchQuery;
import id.playbook.es.merchant.SaranMerchant;
import java.util.List;
import java.util.function.UnaryOperator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.SearchHit;

class FuzzyTest extends UjiDenganElasticsearch {

    @BeforeEach
    void siapkan() {
        siapkanSaranMerchant();
    }

    @Test
    void matchBiasaTidakMemperbaikiSalahKetik() {
        assertThat(nama("apotik", m -> m)).isEmpty();
    }

    @Test
    void fuzzinessAutoMenemukanKataYangMirip() {
        assertThat(saranRepository.cariMirip("apotik", PageRequest.of(0, 10)))   // i -> e: 1 edit
                .extracting(SaranMerchant::nama)
                .containsExactlyInAnyOrder("Apotek Sehat Selalu", "Apotek Bunda Sejahtera");
    }

    @Test
    void autoMemberiJatahEditMenurutPanjangKata() {
        // 1-2 huruf: 0 edit. "ba" tidak menemukan "bu" kecuali fuzziness dinaikkan manual.
        assertThat(nama("ba", m -> m.fuzziness("AUTO"))).isEmpty();
        assertThat(nama("ba", m -> m.fuzziness("1"))).containsExactly("Warung Makan Bu Sri");
        // 3-5 huruf: 1 edit. "apatk" berjarak 2 dari "apotek" (o -> a, sisipkan e).
        assertThat(nama("apatk", m -> m.fuzziness("AUTO"))).isEmpty();
        // 6 huruf atau lebih: 2 edit. "apatik" berjarak 2 dari "apotek" (o -> a, i -> e).
        assertThat(nama("apatik", m -> m.fuzziness("AUTO"))).hasSize(2);
    }

    @Test
    void pertukaranDuaHurufBersebelahanDihitungSatuEdit() {
        assertThat(nama("kpoi", m -> m.fuzziness("AUTO"))).hasSize(6);                                // "kopi"
        assertThat(nama("kpoi", m -> m.fuzziness("AUTO").fuzzyTranspositions(false))).isEmpty();    // jadi 2 edit
    }

    @Test
    void prefixLengthMewajibkanHurufAwalBenar() {
        assertThat(nama("opotek", m -> m.fuzziness("AUTO"))).hasSize(2);                // a -> o di huruf pertama
        assertThat(saranRepository.cariMirip("opotek", PageRequest.of(0, 10))).isEmpty();   // prefix_length 1
    }

    private List<String> nama(String teks, UnaryOperator<MatchQuery.Builder> atur) {
        var query = NativeQuery.builder()
                .withQuery(q -> q.match(m -> atur.apply(m.field("nama").query(teks))))
                .withMaxResults(20).build();
        return operations.search(query, SaranMerchant.class).getSearchHits().stream()
                .map(SearchHit::getContent).map(SaranMerchant::nama).toList();
    }
}`),
    paragraph('`prefix_length` mewajibkan beberapa huruf pertama sama persis: lebih murah dan lebih sedikit hasil aneh, dengan harga salah ketik di huruf pertama ("opotek") tidak tertolong. `max_expansions` (bawaan 50) membatasi berapa term mirip yang diperiksa.'),
    heading('Autocomplete dengan search_as_you_type'),
    lab(`${MAIN}/merchant/SaranMerchant.java`, `package id.playbook.es.merchant;

import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.Setting;
import org.springframework.data.elasticsearch.annotations.WriteTypeHint;

/**
 * Index khusus saran merchant (autocomplete). search_as_you_type membuat subfield
 * nama._2gram, nama._3gram, dan nama._index_prefix secara otomatis.
 */
@Document(indexName = "saran_merchant", writeTypeHint = WriteTypeHint.FALSE)
@Setting(shards = 1, replicas = 0)
public record SaranMerchant(
        @Id @Field(type = FieldType.Keyword) String id,
        @Field(type = FieldType.Search_As_You_Type) String nama,
        @Field(type = FieldType.Keyword) String kategori,
        @Field(type = FieldType.Keyword) String kota) {
}`),
    table(['Subfield', 'Isi untuk "Kopi Kebun Kita"', 'Dipakai untuk'], [
      ['`nama`', 'kopi | kebun | kita', 'Kata utuh'],
      ['`nama._2gram`', 'kopi kebun | kebun kita', 'Urutan dua kata'],
      ['`nama._3gram`', 'kopi kebun kita', 'Urutan tiga kata'],
      ['`nama._index_prefix`', 'Awalan dari shingle', 'Dipakai otomatis untuk prefix; tidak perlu ditulis di query'],
    ]),
    paragraph('Mapping hanya berisi satu field `nama` (Elasticsearch 9.5.7 menampilkannya dengan `max_shingle_size` 3); subfield dibuat sendiri oleh Elasticsearch. `bool_prefix` mencocokkan kata-kata awal sebagai term utuh dan kata terakhir sebagai prefix, digabung OR. Akibatnya "kopi ke" juga memunculkan "Kebun Buah Segar" dan "Kopi Pagi Cerah" di bawah dua hasil teratas; `operator: and` menyisakan "Kopi Kebun Kita" dan "Kopi Kelana".'),
    lab(`${MAIN}/merchant/SaranMerchantController.java`, `package id.playbook.es.merchant;

import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/merchant")
public class SaranMerchantController {

    private final SaranMerchantRepository repository;

    public SaranMerchantController(SaranMerchantRepository repository) {
        this.repository = repository;
    }

    /** Dropdown saran: minimal 2 huruf, maksimal 5 hasil (halaman 0, ukuran 5). */
    @GetMapping("/saran")
    public List<SaranMerchant> saran(@RequestParam @Size(min = 2, max = 50) String q) {
        return repository.saran(q, PageRequest.of(0, 5));
    }

    @GetMapping("/cari")
    public List<SaranMerchant> cari(@RequestParam @Size(min = 3, max = 50) String nama) {
        return repository.cariMirip(nama, PageRequest.of(0, 10));
    }
}`),
    heading('Menjaga index saran tetap sinkron'),
    paragraph('Catatan sumber mengisi index autocomplete sekali lewat CommandLineRunner (306 produk), sehingga perubahan berikutnya tidak pernah sampai. Di lab, sistem master merchant menerbitkan event, dan pengindeks melakukan upsert atau hapus. ID dokumen sama dengan ID merchant, jadi event yang terkirim dua kali tidak membuat duplikat.'),
    lab(`${MAIN}/merchant/MerchantBerubah.java`, `package id.playbook.es.merchant;

/** Event dari sistem master merchant: dibuat, diubah, atau dihapus. */
public record MerchantBerubah(String id, String nama, String kategori, String kota, boolean dihapus) {

    public static MerchantBerubah disimpan(String id, String nama, String kategori, String kota) {
        return new MerchantBerubah(id, nama, kategori, kota, false);
    }

    public static MerchantBerubah dihapus(String id) {
        return new MerchantBerubah(id, null, null, null, true);
    }
}`),
    lab(`${MAIN}/merchant/PengindeksSaranMerchant.java`, `package id.playbook.es.merchant;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Menjaga index saran tetap sinkron dengan master merchant.
 * ID dokumen = ID merchant, jadi save() bersifat upsert: event yang terkirim dua kali
 * tidak membuat duplikat. Di produksi: @TransactionalEventListener(AFTER_COMMIT) atau
 * outbox/antrian pesan, ditambah rekonsiliasi terjadwal untuk event yang hilang.
 */
@Component
class PengindeksSaranMerchant {

    private final SaranMerchantRepository repository;

    PengindeksSaranMerchant(SaranMerchantRepository repository) {
        this.repository = repository;
    }

    @EventListener
    void saat(MerchantBerubah event) {
        if (event.dihapus()) {
            repository.deleteById(event.id());
        } else {
            repository.save(new SaranMerchant(event.id(), event.nama(), event.kategori(), event.kota()));
        }
    }
}`),
    lab(`${TEST}/AutocompleteTest.java`, `package id.playbook.es;

import static org.assertj.core.api.Assertions.assertThat;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.Conflicts;
import co.elastic.clients.elasticsearch._types.query_dsl.Operator;
import co.elastic.clients.elasticsearch._types.query_dsl.TextQueryType;
import co.elastic.clients.elasticsearch.indices.analyze.AnalyzeToken;
import id.playbook.es.merchant.MerchantBerubah;
import id.playbook.es.merchant.SaranMerchant;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;

class AutocompleteTest extends UjiDenganElasticsearch {

    @Autowired
    ElasticsearchClient client;

    @Autowired
    ApplicationEventPublisher events;

    @BeforeEach
    void siapkan() {
        siapkanSaranMerchant();
        siapkanTransaksi();
    }

    @Test
    void searchAsYouTypeMembuatSubfieldShingleSendiri() throws IOException {
        assertThat(token("nama", "Kopi Kebun Kita")).containsExactly("kopi", "kebun", "kita");
        assertThat(token("nama._2gram", "Kopi Kebun Kita")).containsExactly("kopi kebun", "kebun kita");
        assertThat(token("nama._3gram", "Kopi Kebun Kita")).containsExactly("kopi kebun kita");
        // di mapping hanya tertulis satu field; subfield tidak didefinisikan manual
        assertThat(operations.indexOps(SaranMerchant.class).getMapping().get("properties"))
                .isEqualTo(Map.of("id", Map.of("type", "keyword"), "kategori", Map.of("type", "keyword"),
                        "kota", Map.of("type", "keyword"),
                        "nama", Map.of("type", "search_as_you_type", "max_shingle_size", 3)));   // bawaan: 3
    }

    @Test
    void kataTerakhirMenjadiPrefixDanHasilDibatasiLima() {
        assertThat(saranRepository.saran("kop", PageRequest.of(0, 20))).hasSize(7);   // kopi x6 + kopitiam
        assertThat(saranRepository.saran("kop", PageRequest.of(0, 5))).hasSize(5);
    }

    @Test
    void boolPrefixMemakaiOrSehinggaMerchantLainIkutMuncul() {
        List<String> atau = saranRepository.saran("kopi ke", PageRequest.of(0, 20)).stream()
                .map(SaranMerchant::nama).toList();

        assertThat(atau.subList(0, 2)).containsExactlyInAnyOrder("Kopi Kebun Kita", "Kopi Kelana");
        assertThat(atau).contains("Kebun Buah Segar", "Kopi Pagi Cerah");   // cocok sebagian saja
        assertThat(saranDan("kopi ke")).containsExactlyInAnyOrder("Kopi Kebun Kita", "Kopi Kelana");
    }

    @Test
    void eventMenjagaIndexSaranTetapSinkron() {
        MerchantBerubah ganti = MerchantBerubah.disimpan("M02", "Kopi Fajar Cerah", "Kafe", "Jakarta");
        events.publishEvent(ganti);
        events.publishEvent(ganti);   // event terkirim dua kali: tetap satu dokumen

        assertThat(saranRepository.count()).isEqualTo(14);
        assertThat(saranDan("kopi faj")).containsExactly("Kopi Fajar Cerah");
        assertThat(saranDan("kopi pag")).isEmpty();

        events.publishEvent(MerchantBerubah.dihapus("M02"));
        assertThat(saranRepository.existsById("M02")).isFalse();
    }

    @Test
    void alternatifTanpaIndexKedua_tambahSubfieldLaluUpdateByQuery() throws IOException {
        // Menambah subfield baru ke field yang sudah ada diperbolehkan (mengubah tipe tidak).
        operations.indexOps(IndexCoordinates.of("transaksi_v2")).putMapping(
                org.springframework.data.elasticsearch.core.document.Document.parse("""
                        {"properties": {"merchant": {"type": "text",
                          "fields": {"saran": {"type": "search_as_you_type"}}}}}"""));
        assertThat(jumlahSaranTransaksi("kopi ke")).isZero();   // dokumen lama belum masuk subfield baru

        client.updateByQuery(u -> u.index("transaksi_v2").conflicts(Conflicts.Proceed).refresh(true));

        assertThat(jumlahSaranTransaksi("kopi ke")).isEqualTo(3);   // A01, A07, B02: Kopi Kebun Kita
        assertThat(token("merchant.kunci", "Kopi Kebun Kita", "transaksi_v2"))
                .containsExactly("kopi kebun kita");   // subfield lama tetap ada
    }

    private List<String> saranDan(String ketikan) {
        var query = NativeQuery.builder().withQuery(q -> q.multiMatch(m -> m.query(ketikan)
                        .type(TextQueryType.BoolPrefix).operator(Operator.And)
                        .fields("nama", "nama._2gram", "nama._3gram")))
                .withMaxResults(5).build();
        return operations.search(query, SaranMerchant.class).getSearchHits().stream()
                .map(h -> h.getContent().nama()).toList();
    }

    private long jumlahSaranTransaksi(String ketikan) {
        var query = NativeQuery.builder().withQuery(q -> q.multiMatch(m -> m.query(ketikan)
                .type(TextQueryType.BoolPrefix).operator(Operator.And)
                .fields("merchant.saran", "merchant.saran._2gram", "merchant.saran._3gram"))).build();
        return operations.count(query, IndexCoordinates.of("transaksi_v2"));
    }

    private List<String> token(String field, String teks) throws IOException {
        return token(field, teks, "saran_merchant");
    }

    private List<String> token(String field, String teks, String index) throws IOException {
        return client.indices().analyze(a -> a.index(index).field(field).text(teks))
                .tokens().stream().map(AnalyzeToken::token).toList();
    }
}`),
    callout('tip', 'Alternatif tanpa index kedua', 'Catatan sumber (soal 29) membuat index terpisah karena tipe field tidak bisa diubah. Ada jalan yang lebih sederhana: menambah subfield baru ke field yang sudah ada diperbolehkan. Test terakhir menambahkan `merchant.saran` bertipe search_as_you_type ke `transaksi_v2`, membuktikan dokumen lama belum masuk subfield baru (0 hasil), lalu `_update_by_query` mengindeks ulang di tempat (3 hasil) tanpa mengganggu subfield `merchant.kunci`. Index terpisah tetap masuk akal bila datanya punya siklus hidup sendiri, seperti master merchant.'),
    heading('Typeahead di frontend'),
    list([
      'Debounce: kirim request setelah pengguna berhenti mengetik sebentar (misalnya 250–300 ms).',
      'Panjang minimum 2 huruf di UI; backend tetap menolak input yang lebih pendek dengan 400.',
      'Batalkan request lama (AbortController) agar respons yang datang terlambat tidak menimpa hasil yang lebih baru.',
      'Tampilkan paling banyak 5 saran, dukung navigasi keyboard, dan simpan hasil per awalan di cache memori.',
    ]),
    heading('Jawaban interview 60 detik'),
    paragraph('"Saya membangun pencarian mutasi dengan Spring Boot 4.2 dan Elasticsearch 9.5.7 yang security-nya aktif: HTTPS dengan CA sendiri yang didaftarkan sebagai SSL bundle, dan password dari environment. Rekening, kanal, dan status saya petakan keyword untuk filter, keterangan text dengan subfield analyzer bahasa Indonesia, dan nominal long agar tidak ada pembulatan. Query disusun di service: teks bebas di must agar menentukan peringkat, filter rekening dan filter opsional di filter, dan tidak ada JSON yang disambung dari input. API mengembalikan PagedModel dengan allowlist sort dan batas ukuran, search_after untuk ekspor, fuzziness AUTO dengan prefix_length 1 untuk salah ketik, serta search_as_you_type dengan bool_prefix untuk saran merchant yang disinkronkan lewat event. Semua perilaku itu saya buktikan dengan test terhadap Elasticsearch sungguhan di Testcontainers."'),
    ...quiz([
      ['ES-26', 'Nasabah mengetik "apotik" dan match biasa tidak menemukan "Apotek Sehat Selalu". Apa yang diubah?', 'Tambahkan fuzziness: "AUTO" pada match di field nama. Elasticsearch lalu mencocokkan term dalam jarak edit kecil (sisip, hapus, ganti, dan tukar dua huruf bersebelahan), sehingga "apotik" yang berjarak 1 edit menemukan "Apotek". Ejaan parameternya fuzziness.'],
      ['ES-27', 'Setelah fuzzy diaktifkan di semua field dan semua request, pencarian melambat dan kata pendek memberi hasil aneh. Apa tindakanmu?', 'Fuzzy membuat Elasticsearch memeriksa banyak term mirip, jadi lebih mahal dan menambah noise. Batasi ke field nama, wajibkan panjang input minimum, batasi jumlah hasil, pertahankan filter persis, dan pasang prefix_length. AUTO sudah memberi 0 edit untuk kata 1–2 huruf.'],
      ['ES-28', 'PM bilang fuzzy search dan autocomplete adalah fitur yang sama. Bagaimana menjelaskan bedanya?', 'Fuzzy menoleransi salah ketik ("apotik" ke "Apotek") memakai jarak edit pada match biasa. Autocomplete melengkapi awalan saat mengetik ("kop" ke "Kopi Kebun Kita") memakai field search_as_you_type dan multi_match bool_prefix. Masalah, query, dan mapping-nya berbeda; keduanya bisa digabung belakangan.'],
      ['ES-29', 'Kamu ingin autocomplete nama merchant di index transaksi_v2, padahal merchant di sana bertipe text biasa. Bagaimana caranya tanpa merusak pencarian yang ada?', 'Tipe field yang ada tidak bisa diubah, tetapi subfield baru boleh ditambahkan: put mapping merchant.saran bertipe search_as_you_type, lalu _update_by_query agar dokumen lama ikut terindeks. Query lama tidak berubah dan tidak ada index kedua yang harus disinkronkan. Index terpisah masuk akal bila datanya punya siklus hidup sendiri.'],
      ['ES-30', 'Rekan ingin mendefinisikan nama._2gram dan nama._3gram secara manual di mapping. Apa tanggapanmu?', 'Subfield itu dibuat otomatis oleh tipe search_as_you_type (bersama nama._index_prefix), jadi jangan didefinisikan sendiri. Query cukup menyebut nama, nama._2gram, dan nama._3gram. Shingle dua dan tiga kata membantu mencocokkan urutan kata seperti "kopi kebun".'],
      ['ES-31', 'Mengetik "kopi ke" juga memunculkan "Kebun Buah Segar", dan PM menyebutnya bug. Bagaimana menjawabnya?', 'bool_prefix mencocokkan kata awal sebagai term utuh dan kata terakhir sebagai prefix, digabung OR secara bawaan, jadi dokumen yang cocok sebagian ikut muncul di peringkat bawah. Bila terlalu longgar, pasang operator and lalu bandingkan peringkatnya dengan kueri nyata. Intinya meninjau relevansi, bukan menganggap query salah.'],
      ['ES-32', 'Dropdown saran hanya muat 5 item, tetapi API mengembalikan semua yang cocok. Apa yang diubah?', 'Tambahkan parameter Pageable di method repository dan kirim PageRequest.of(0, 5) dari controller: halaman pertama, paling banyak 5 hasil. Batas hanya mengatur ukuran respons, jadi tetap uji bahwa lima teratas memang yang paling berguna.'],
      ['ES-33', 'Nama merchant berubah di sistem master, tetapi saran autocomplete masih menampilkan nama lama. Mengapa, dan bagaimana memperbaikinya?', 'Index saran yang diisi sekali oleh loader saat start tidak pernah menerima perubahan berikutnya. Sinkronkan create, update, dan delete lewat event, antrean pesan, atau outbox, ditambah rekonsiliasi terjadwal untuk yang terlewat. ID dokumen sama dengan ID merchant membuat save bersifat upsert, sehingga event ganda tidak membuat duplikat.'],
      ['ES-34', 'Kotak pencarian React disambungkan ke endpoint saran dan setiap ketukan tombol mengirim request. Apa yang ditambahkan?', 'Debounce agar request dikirim setelah jeda singkat, panjang input minimum, dan pembatalan request lama agar respons lambat tidak menimpa yang baru. UI menampilkan paling banyak 5 saran dan menangani pilihan pengguna; backend tetap memvalidasi panjang input.'],
    ]),
    ...practice('es-fuzzy', [
      'Jalankan `mvn test -Dtest=FuzzyTest,AutocompleteTest` dan jelaskan setiap angka yang di-assert.',
      'Gabungkan bool_prefix dengan fuzziness AUTO untuk saran merchant, lalu buktikan "kpoi keb" menemukan "Kopi Kebun Kita".',
      'Tambahkan rekonsiliasi terjadwal: bandingkan semua ID master merchant dengan index saran, lalu upsert yang beda dan hapus yang yatim.',
      'Ucapkan jawaban interview 60 detik tanpa membaca, lalu jawab ES-01 sampai ES-34 dalam dua atau tiga kalimat masing-masing.',
    ]),
    references(
      ['Elasticsearch: fuzziness', 'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/common-options#fuzziness'],
      ['Elasticsearch: match query (fuzzy_transpositions, prefix_length)', 'https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query'],
      ['Elasticsearch: search_as_you_type', 'https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/search-as-you-type'],
      ['Elasticsearch: update by query', 'https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-update-by-query'],
      ['Transactional outbox pattern', '#devops.transactional-outbox-pattern-cdc'],
    ),
  ],
};

export const springElasticsearchModules: Omit<Module, 'code'>[] = [konsep, query, penyimpanan, pagination, fuzzy];
