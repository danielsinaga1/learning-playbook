package id.playbook.lead.proyek;

import id.playbook.lead.proyek.Api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/** Semua error keluar dengan bentuk yang sama: {"error": "KODE"}. */
@RestControllerAdvice
public class ApiErrorHandler {

    @ExceptionHandler(WalletException.class)
    ResponseEntity<ApiError> bisnis(WalletException e) {
        return ResponseEntity.status(e.status()).body(new ApiError(e.code()));
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    ResponseEntity<ApiError> tanpaHeader(MissingRequestHeaderException e) {
        return ResponseEntity.badRequest().body(new ApiError("IDEMPOTENCY_KEY_REQUIRED"));
    }

    @ExceptionHandler({
        MethodArgumentNotValidException.class,      // @Valid gagal (@NotBlank, @Positive, ...)
        HttpMessageNotReadableException.class,      // JSON rusak atau tipe salah ("abc" untuk Long)
        MethodArgumentTypeMismatchException.class,  // /wallets/abc atau ?page=x
    })
    ResponseEntity<ApiError> tidakValid(Exception e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ApiError("VALIDATION_FAILED"));
    }
}
