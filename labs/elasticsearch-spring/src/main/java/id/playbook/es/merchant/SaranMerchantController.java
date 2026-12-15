package id.playbook.es.merchant;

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
}
