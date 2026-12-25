package id.playbook.springai;

import static id.playbook.springai.ServerTiruan.teks;
import static id.playbook.springai.ServerTiruan.tool;
import static org.assertj.core.api.Assertions.assertThat;

import id.playbook.springai.ServerTiruan.PanggilanTool;
import id.playbook.springai.kebijakan.PemuatKebijakan;
import id.playbook.springai.kebijakan.PemuatKebijakan.Akses;
import id.playbook.springai.kebijakan.TanyaKebijakan;
import id.playbook.springai.rekening.RekeningTools;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.document.Document;
import org.springframework.ai.rag.advisor.RetrievalAugmentationAdvisor;
import org.springframework.ai.rag.preretrieval.query.expansion.MultiQueryExpander;
import org.springframework.ai.rag.preretrieval.query.transformation.RewriteQueryTransformer;
import org.springframework.ai.rag.retrieval.search.VectorStoreDocumentRetriever;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;

class KebijakanTest extends UjiDenganServerTiruan {

    /** Jawabannya hanya ada di prosedur-fraud.md, yang aksesnya INTERNAL. */
    private static final String TANYA_INTERNAL =
            "Berapa menit transaksi kartu kredit dari negara baru ditahan otomatis?";

    @Autowired PemuatKebijakan pemuat;
    @Autowired TanyaKebijakan kebijakan;
    @Autowired VectorStore penyimpanan;
    @Autowired ChatClient.Builder builder;
    @Autowired RekeningTools rekeningTools;
    @Value("classpath:kebijakan/kartu-kredit.md") Resource kartuKredit;
    @Value("classpath:kebijakan/prosedur-fraud.md") Resource prosedurFraud;

    @BeforeEach
    void muat() {
        pemuat.muat(kartuKredit, "kartu-kredit.md", Akses.PUBLIK);
        pemuat.muat(prosedurFraud, "prosedur-fraud.md", Akses.INTERNAL);
        MODEL.bersihkan();
    }

    @Test
    void jawaban_disertai_sumber_dan_prompt_memuat_kutipan() {
        MODEL.balas(teks("Dendanya 1 persen, paling banyak Rp100.000."));
        var j = kebijakan.tanya("Berapa denda keterlambatan pembayaran kartu kredit?", false);
        assertThat(j.sumber()).containsExactly("kartu-kredit.md");
        assertThat(MODEL.requestChat(0).at("/messages/0/content").asString())
                .contains("<kutipan>", "1 persen dari total tagihan", "Pertanyaan: Berapa denda");
        assertThat(MODEL.requestEmbedding()).hasSize(1); // hanya pertanyaannya; dokumen sudah disimpan
    }

    @Test
    void dokumen_internal_hanya_untuk_pegawai() {
        MODEL.balas(teks("Tidak tahu."), teks("30 menit."));

        assertThat(kebijakan.tanya(TANYA_INTERNAL, false).sumber()).doesNotContain("prosedur-fraud.md");
        assertThat(MODEL.requestChat(0).toString()).doesNotContain("F-17"); // tidak pernah sampai ke model

        assertThat(kebijakan.tanya(TANYA_INTERNAL, true).sumber()).contains("prosedur-fraud.md");
        assertThat(MODEL.requestChat(1).toString()).contains("F-17");
    }

    @Test
    void akses_ditentukan_peran_di_endpoint() {
        MODEL.balas(teks("Tidak tahu."), teks("30 menit."));
        String tanya = "{\"teks\":\"" + TANYA_INTERNAL + "\"}";
        assertThat(kirim("budi", "/kebijakan/tanya", tanya).body()).doesNotContain("prosedur-fraud.md");
        assertThat(kirim("rina", "/kebijakan/tanya", tanya).body()).contains("prosedur-fraud.md");
    }

    @Test
    void konteks_kosong_tetap_memanggil_model_tapi_tanpa_pertanyaan_asli() {
        MODEL.balas(teks("Maaf, tidak ada di kebijakan kami."), teks("..."));
        var j = kebijakan.tanya("Siapa juara liga tahun lalu?", false);
        assertThat(j.sumber()).isEmpty();
        assertThat(MODEL.requestChat(0).at("/messages/0/content").asString())
                .startsWith("Katakan dengan sopan").doesNotContain("juara liga");

        // QuestionAnswerAdvisor meneruskan pertanyaan dengan konteks kosong.
        var qa = QuestionAnswerAdvisor.builder(penyimpanan)
                .searchRequest(SearchRequest.builder().similarityThreshold(0.3).build()).build();
        builder.build().prompt("Siapa juara liga tahun lalu?").advisors(qa).call().content();
        assertThat(MODEL.requestChat(1).toString()).contains("juara liga", "Context information is below");
    }

    @Test
    void ambang_bawaan_nol_selalu_mengembalikan_potongan_terdekat() {
        var bawaan = SearchRequest.builder().query("juara liga tahun lalu").build();
        assertThat(bawaan.getTopK()).isEqualTo(4);
        assertThat(bawaan.getSimilarityThreshold()).isZero();
        assertThat(penyimpanan.similaritySearch(bawaan)).isNotEmpty(); // tidak relevan, tetap ikut ke prompt

        var disaring = SearchRequest.from(bawaan).similarityThreshold(0.3).build();
        assertThat(penyimpanan.similaritySearch(disaring)).isEmpty();
    }

    @Test
    void filter_dari_teks_yang_disambung_bisa_dibobol() {
        String dariPengguna = "PUBLIK' || akses == 'INTERNAL";
        var sambungan = SearchRequest.builder().query(TANYA_INTERNAL)
                .filterExpression("akses == '" + dariPengguna + "'").build();
        assertThat(sumber(penyimpanan.similaritySearch(sambungan))).contains("prosedur-fraud.md");

        var aman = SearchRequest.builder().query(TANYA_INTERNAL)
                .filterExpression(new FilterExpressionBuilder().eq("akses", dariPengguna).build()).build();
        assertThat(penyimpanan.similaritySearch(aman)).isEmpty(); // dicari nilai yang persis sama, tidak ada
    }

    @Test
    void memuat_ulang_berkas_tidak_menggandakan_potongan() {
        int sebelum = jumlahPotongan();
        pemuat.muat(kartuKredit, "kartu-kredit.md", Akses.PUBLIK);
        assertThat(jumlahPotongan()).isEqualTo(sebelum);

        // Tanpa hapus dulu: id Document dibuat acak, jadi isi yang sama tersimpan dua kali.
        for (int i = 0; i < 2; i++) {
            penyimpanan.add(List.of(new Document("Kurs diperbarui pukul 09.00.", Map.of("sumber", "kurs"))));
        }
        assertThat(jumlahPotongan()).isEqualTo(sebelum + 2);
        penyimpanan.delete("sumber == 'kurs'");
    }

    @Test
    void rag_di_dalam_loop_tool_mencari_ulang_setiap_putaran() {
        var cek = tool(new PanggilanTool("call_1", "cek_saldo", "{\"nomorRekening\":\"1111000011\"}"));

        MODEL.balas(cek, teks("Cukup."));
        tanyaDenganTool(QuestionAnswerAdvisor.builder(penyimpanan).build()); // order bawaan 0
        assertThat(MODEL.requestEmbedding()).hasSize(2);

        MODEL.bersihkan();
        MODEL.balas(cek, teks("Cukup."));
        tanyaDenganTool(QuestionAnswerAdvisor.builder(penyimpanan).order(ToolCallingAdvisor.DEFAULT_ORDER - 50).build());
        assertThat(MODEL.requestEmbedding()).hasSize(1);
    }

    private void tanyaDenganTool(QuestionAnswerAdvisor qa) {
        builder.build().prompt("Cukupkah saldo saya untuk iuran kartu Platinum?").advisors(qa).tools(rekeningTools)
                .toolContext(Map.of(RekeningTools.NASABAH, "budi")).call().content();
    }

    @Test
    void setiap_komponen_modular_menambah_panggilan() {
        MODEL.balas(teks("denda keterlambatan kartu kredit"), // hasil penulisan ulang
                teks("denda telat bayar kartu\nbiaya keterlambatan kartu\nsanksi terlambat bayar"), // hasil perluasan
                teks("Dendanya 1 persen.")); // jawaban
        var rag = RetrievalAugmentationAdvisor.builder()
                .queryTransformers(RewriteQueryTransformer.builder().chatClientBuilder(builder).build())
                .queryExpander(MultiQueryExpander.builder().chatClientBuilder(builder).numberOfQueries(3).build())
                .documentRetriever(VectorStoreDocumentRetriever.builder().vectorStore(penyimpanan).build())
                .build();

        assertThat(builder.build().prompt("telat bayar kena berapa ya?").advisors(rag).call().content())
                .isEqualTo("Dendanya 1 persen.");

        assertThat(MODEL.requestChat()).hasSize(3); // RAG sederhana cukup satu
        assertThat(MODEL.requestEmbedding()).hasSize(4); // pertanyaan hasil tulis ulang + tiga variannya
    }

    /** Potongan yang berakhir di "Rp7." menyimpan angka yang salah; sisanya pindah ke potongan berikutnya. */
    @Test
    void pemotong_bawaan_menganggap_titik_ribuan_sebagai_akhir_kalimat() {
        String tarif = IntStream.rangeClosed(1, 60)
                .mapToObj(i -> "Layanan " + i + " dikenai biaya Rp" + i + ".500 dengan batas harian Rp" + i
                        + "00.000.000 untuk setiap nasabah")
                .collect(Collectors.joining("\n"));
        String berakhirDiTengahAngka = "(?s).*Rp[\\d.]*\\.";

        assertThat(potong(TokenTextSplitter.builder().withChunkSize(205).build(), tarif))
                .anyMatch(p -> p.matches(berakhirDiTengahAngka))
                .anyMatch(p -> p.startsWith("500 dengan batas harian")); // ekornya jadi awal potongan lain
        assertThat(potong(TokenTextSplitter.builder().withChunkSize(205).withPunctuationMarks(List.of('\n')).build(), tarif))
                .hasSizeGreaterThan(1).allMatch(p -> p.startsWith("Layanan ") && p.endsWith(" nasabah"));
    }

    private static List<String> potong(TokenTextSplitter pemotong, String teks) {
        return pemotong.apply(List.of(new Document(teks))).stream().map(Document::getText).toList();
    }

    @Test
    void pdf_menjadi_satu_dokumen_per_halaman() throws Exception {
        var berkas = pdf("Tarif transfer antarbank Rp2.500.", "Batas transfer harian Rp100 juta.");

        var halaman = new PagePdfDocumentReader(berkas).read();
        assertThat(halaman).hasSize(2);
        assertThat(halaman.get(1).getMetadata()).containsEntry("page_number", 2).containsEntry("file_name", "tarif.pdf");
        assertThat(halaman.get(1).getText().strip().split("\\s+")).startsWith("Batas", "transfer", "harian");

        assertThat(pemuat.muat(berkas, "tarif.pdf", Akses.PUBLIK)).isEqualTo(2);
        penyimpanan.delete("sumber == 'tarif.pdf'");
    }

    private static Resource pdf(String... isiHalaman) throws Exception {
        try (var dokumen = new PDDocument(); var out = new ByteArrayOutputStream()) {
            for (String isi : isiHalaman) {
                var halaman = new PDPage();
                dokumen.addPage(halaman);
                try (var tulis = new PDPageContentStream(dokumen, halaman)) {
                    tulis.beginText();
                    tulis.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    tulis.newLineAtOffset(72, 700);
                    tulis.showText(isi);
                    tulis.endText();
                }
            }
            dokumen.save(out);
            return new ByteArrayResource(out.toByteArray()) {
                @Override
                public String getFilename() {
                    return "tarif.pdf";
                }
            };
        }
    }

    private int jumlahPotongan() {
        return penyimpanan.similaritySearch(SearchRequest.builder().query("kartu").topK(1000).build()).size();
    }

    private static List<Object> sumber(List<Document> dokumen) {
        return dokumen.stream().map(d -> d.getMetadata().get("sumber")).toList();
    }
}
