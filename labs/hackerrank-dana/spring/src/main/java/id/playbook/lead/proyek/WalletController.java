package id.playbook.lead.proyek;

import java.net.URI;

import id.playbook.lead.proyek.Api.CreateWalletRequest;
import id.playbook.lead.proyek.Api.Page;
import id.playbook.lead.proyek.Api.TopUpRequest;
import id.playbook.lead.proyek.Api.TransactionItem;
import id.playbook.lead.proyek.Api.TransferRequest;
import id.playbook.lead.proyek.Api.TransferResponse;
import id.playbook.lead.proyek.Api.WalletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class WalletController {

    private final WalletService service;

    public WalletController(WalletService service) {
        this.service = service;
    }

    @PostMapping("/wallets")
    public ResponseEntity<WalletResponse> create(@Valid @RequestBody CreateWalletRequest req) {
        WalletResponse w = service.create(req.owner());
        return ResponseEntity.created(URI.create("/api/wallets/" + w.id())).body(w);
    }

    @GetMapping("/wallets/{id}")
    public WalletResponse get(@PathVariable long id) {
        return service.get(id);
    }

    @PostMapping("/wallets/{id}/topup")
    public WalletResponse topUp(@PathVariable long id, @Valid @RequestBody TopUpRequest req) {
        return service.topUp(id, req.amount());
    }

    @PostMapping("/transfers")
    public ResponseEntity<TransferResponse> transfer(
            @RequestHeader("Idempotency-Key") String key,
            @Valid @RequestBody TransferRequest req) {
        if (key.isBlank()) {
            throw WalletException.invalid();
        }
        WalletService.TransferResult r = service.transfer(key, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("Idempotent-Replayed", String.valueOf(r.replayed()))
                .body(r.response());
    }

    @GetMapping("/wallets/{id}/transactions")
    public Page<TransactionItem> history(
            @PathVariable long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.history(id, page, size);
    }
}
