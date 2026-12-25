package id.playbook.springai.rekening;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transaksi")
class TransaksiController {

    record Permintaan(@NotBlank @Size(max = 1000) String teks) {}

    record Keputusan(boolean setuju) {}

    private final AsistenTransaksi asisten;

    TransaksiController(AsistenTransaksi asisten) {
        this.asisten = asisten;
    }

    @PostMapping
    AsistenTransaksi.Hasil tanya(@Valid @RequestBody Permintaan p, Principal login) {
        return asisten.tanya(login.getName(), p.teks());
    }

    @PostMapping("/persetujuan/{id}")
    AsistenTransaksi.Hasil putuskan(@PathVariable String id, @RequestBody Keputusan k, Principal login) {
        return asisten.putuskan(login.getName(), id, k.setuju());
    }

    @ExceptionHandler(AsistenTransaksi.PersetujuanTidakBerlaku.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    void tidakBerlaku() {}
}
