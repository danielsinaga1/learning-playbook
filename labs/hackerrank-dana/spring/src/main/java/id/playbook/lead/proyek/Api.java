package id.playbook.lead.proyek;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Kontrak JSON sesuai README soal. Nominal dalam rupiah (bilangan bulat). */
public final class Api {

    private Api() {
    }

    public record CreateWalletRequest(@NotBlank String owner) {
    }

    public record TopUpRequest(@NotNull @Positive Long amount) {
    }

    public record TransferRequest(@NotNull Long fromId, @NotNull Long toId, @NotNull @Positive Long amount) {
    }

    public record WalletResponse(long id, String owner, long balance) {
    }

    public record TransferResponse(String transferId, long fromId, long toId, long amount, String status) {
    }

    public record TransactionItem(String type, long amount, long balanceAfter) {
    }

    public record Page<T>(int page, int size, int total, List<T> data) {
    }

    public record ApiError(String error) {
    }
}
