package id.playbook.springai.kebijakan;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/kebijakan")
class KebijakanController {

    record Pertanyaan(@NotBlank @Size(max = 1000) String teks) {}

    private final TanyaKebijakan kebijakan;

    KebijakanController(TanyaKebijakan kebijakan) {
        this.kebijakan = kebijakan;
    }

    @PostMapping("/tanya")
    TanyaKebijakan.Jawaban tanya(@Valid @RequestBody Pertanyaan p, HttpServletRequest request) {
        return kebijakan.tanya(p.teks(), request.isUserInRole("PEGAWAI"));
    }
}
