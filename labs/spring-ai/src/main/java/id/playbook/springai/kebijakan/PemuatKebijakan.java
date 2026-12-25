package id.playbook.springai.kebijakan;

import java.util.List;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.TextReader;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

/** Baca berkas, potong, beri metadata, lalu simpan. */
@Service
public class PemuatKebijakan {

    public enum Akses { PUBLIK, INTERNAL }

    static final String SUMBER = "sumber";
    static final String AKSES = "akses";

    private final VectorStore penyimpanan;
    private final TokenTextSplitter pemotong = TokenTextSplitter.builder()
            .withChunkSize(300)
            .withChunkOverlap(40) // bawaannya 0: potongan berikutnya kehilangan kalimat sebelumnya
            .withPunctuationMarks(List.of('\n')) // bawaannya ikut titik, jadi Rp200.000 bisa terpotong
            .build();

    PemuatKebijakan(VectorStore penyimpanan) {
        this.penyimpanan = penyimpanan;
    }

    /** Aman diulang: potongan lama dari sumber yang sama dihapus dulu, jadi tidak menumpuk. */
    public int muat(Resource berkas, String sumber, Akses akses) {
        List<Document> dokumen = baca(berkas).stream()
                .map(d -> d.mutate().metadata(SUMBER, sumber).metadata(AKSES, akses.name()).build())
                .toList();
        List<Document> potongan = pemotong.apply(dokumen); // metadata disalin ke setiap potongan
        penyimpanan.delete(new FilterExpressionBuilder().eq(SUMBER, sumber).build());
        penyimpanan.add(potongan);
        return potongan.size();
    }

    private static List<Document> baca(Resource berkas) {
        String nama = String.valueOf(berkas.getFilename());
        return nama.endsWith(".pdf") ? new PagePdfDocumentReader(berkas).read() : new TextReader(berkas).read();
    }
}
