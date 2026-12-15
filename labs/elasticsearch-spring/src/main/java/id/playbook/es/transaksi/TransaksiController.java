package id.playbook.es.transaksi;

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
}
