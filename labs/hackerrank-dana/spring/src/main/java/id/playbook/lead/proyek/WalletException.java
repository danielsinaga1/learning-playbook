package id.playbook.lead.proyek;

import org.springframework.http.HttpStatus;

/** Satu exception bisnis dengan status HTTP dan kode error yang dijanjikan README. */
public class WalletException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public WalletException(HttpStatus status, String code) {
        super(code);
        this.status = status;
        this.code = code;
    }

    public HttpStatus status() {
        return status;
    }

    public String code() {
        return code;
    }

    static WalletException notFound() {
        return new WalletException(HttpStatus.NOT_FOUND, "WALLET_NOT_FOUND");
    }

    static WalletException invalid() {
        return new WalletException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED");
    }

    static WalletException insufficientBalance() {
        return new WalletException(HttpStatus.UNPROCESSABLE_CONTENT, "INSUFFICIENT_BALANCE");
    }

    static WalletException keyReused() {
        return new WalletException(HttpStatus.CONFLICT, "IDEMPOTENCY_KEY_REUSED");
    }
}
