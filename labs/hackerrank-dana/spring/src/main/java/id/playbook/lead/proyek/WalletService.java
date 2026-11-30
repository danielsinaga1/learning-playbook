package id.playbook.lead.proyek;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import id.playbook.lead.proyek.Api.Page;
import id.playbook.lead.proyek.Api.TransactionItem;
import id.playbook.lead.proyek.Api.TransferRequest;
import id.playbook.lead.proyek.Api.TransferResponse;
import id.playbook.lead.proyek.Api.WalletResponse;
import org.springframework.stereotype.Service;

/**
 * Penyimpanan in-memory seperti di banyak soal project. Satu kunci (synchronized) untuk semua operasi:
 * sederhana dan benar; versi database memakai row lock per akun.
 */
@Service
public class WalletService {

    private static final class Wallet {
        final long id;
        final String owner;
        long balance;
        final List<TransactionItem> history = new ArrayList<>();

        Wallet(long id, String owner) {
            this.id = id;
            this.owner = owner;
        }

        void apply(String type, long delta) {
            balance = Math.addExact(balance, delta);
            history.add(new TransactionItem(type, Math.abs(delta), balance));
        }

        WalletResponse view() {
            return new WalletResponse(id, owner, balance);
        }
    }

    public record TransferResult(TransferResponse response, boolean replayed) {
    }

    private record Stored(TransferRequest request, TransferResponse response) {
    }

    private final Map<Long, Wallet> wallets = new HashMap<>();
    private final Map<String, Stored> byKey = new HashMap<>();
    private long nextWalletId = 1;
    private long nextTransferId = 1;

    public synchronized WalletResponse create(String owner) {
        Wallet w = new Wallet(nextWalletId++, owner.strip());
        wallets.put(w.id, w);
        return w.view();
    }

    public synchronized WalletResponse get(long id) {
        return find(id).view();
    }

    public synchronized WalletResponse topUp(long id, long amount) {
        Wallet w = find(id);
        w.apply("TOPUP", amount);
        return w.view();
    }

    public synchronized TransferResult transfer(String key, TransferRequest req) {
        Stored stored = byKey.get(key);
        if (stored != null) {
            if (!stored.request().equals(req)) {
                throw WalletException.keyReused();
            }
            return new TransferResult(stored.response(), true);
        }
        if (req.fromId().equals(req.toId())) {
            throw WalletException.invalid();
        }
        Wallet from = find(req.fromId());
        Wallet to = find(req.toId());
        if (from.balance < req.amount()) {
            throw WalletException.insufficientBalance();        // kunci tidak dipakai: boleh dicoba lagi
        }
        from.apply("TRANSFER_OUT", -req.amount());
        to.apply("TRANSFER_IN", req.amount());
        TransferResponse res = new TransferResponse(
                "TRF-%06d".formatted(nextTransferId++), from.id, to.id, req.amount(), "SUCCESS");
        byKey.put(key, new Stored(req, res));
        return new TransferResult(res, false);
    }

    public synchronized Page<TransactionItem> history(long id, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw WalletException.invalid();
        }
        List<TransactionItem> all = find(id).history;
        List<TransactionItem> newestFirst = new ArrayList<>(all.reversed());
        int from = (int) Math.min((long) page * size, newestFirst.size());
        int to = Math.min(from + size, newestFirst.size());
        return new Page<>(page, size, newestFirst.size(), List.copyOf(newestFirst.subList(from, to)));
    }

    public synchronized long totalBalance() {
        return wallets.values().stream().mapToLong(w -> w.balance).sum();
    }

    private Wallet find(long id) {
        Wallet w = wallets.get(id);
        if (w == null) {
            throw WalletException.notFound();
        }
        return w;
    }
}
