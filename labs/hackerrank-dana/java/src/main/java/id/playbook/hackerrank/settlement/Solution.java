package id.playbook.hackerrank.settlement; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;
import java.util.function.Supplier;

public class Solution {

    /** Phase 2: satu pembungkus idempotent yang dipakai PAY dan REFUND. */
    static final class Idempoten {
        private final Map<String, String> detail = new HashMap<>(); // id -> detail request pertama
        private final Map<String, String> hasil = new HashMap<>();  // id -> hasil pertama

        String jalankan(String id, String detailBaru, Supplier<String> proses) {
            String lama = detail.get(id);
            if (lama != null) {
                return lama.equals(detailBaru) ? hasil.get(id) : "ERROR inconsistent request";
            }
            String h = proses.get();
            detail.put(id, detailBaru);
            hasil.put(id, h);
            return h;
        }
    }

    static final class Pembayaran {
        final String user;
        final String merchant;
        final long amount;
        long direfund;

        Pembayaran(String user, String merchant, long amount) {
            this.user = user;
            this.merchant = merchant;
            this.amount = amount;
        }
    }

    static class Gateway {
        // Phase 1: state inti
        private final Map<String, Long> saldo = new HashMap<>();        // user -> saldo
        private final Map<String, Integer> mdrBps = new HashMap<>();    // merchant -> fee (basis point)
        private final Map<String, Long> belumSettle = new HashMap<>();  // merchant -> dana belum disettle
        private final Map<String, Pembayaran> sukses = new HashMap<>(); // payId -> pembayaran berhasil
        // Phase 2: state tambahan
        private final Idempoten idemPay = new Idempoten();
        private final Idempoten idemRefund = new Idempoten();

        String user(String user, long awal) {
            if (saldo.containsKey(user)) return "ERROR user exists";
            if (awal < 0) return "ERROR invalid amount";
            saldo.put(user, awal);
            return "OK";
        }

        String merchant(String merchant, int bps) {
            if (mdrBps.containsKey(merchant)) return "ERROR merchant exists";
            if (bps < 0 || bps > 10_000) return "ERROR invalid fee";
            mdrBps.put(merchant, bps);
            return "OK";
        }

        String pay(String payId, String user, String merchant, long amount) {
            return idemPay.jalankan(payId, user + "|" + merchant + "|" + amount,
                    () -> doPay(payId, user, merchant, amount));
        }

        // Phase 1: aturan pembayaran
        private String doPay(String payId, String user, String merchant, long amount) {
            Long s = saldo.get(user);
            if (s == null) return "ERROR user not found";
            Integer bps = mdrBps.get(merchant);
            if (bps == null) return "ERROR merchant not found";
            if (amount <= 0) return "ERROR invalid amount";
            if (s < amount) return "ERROR insufficient balance";
            long fee = (amount * bps + 5_000) / 10_000; // MDR dibulatkan half-up ke rupiah
            saldo.put(user, s - amount);
            belumSettle.merge(merchant, amount - fee, Long::sum);
            sukses.put(payId, new Pembayaran(user, merchant, amount));
            return "OK " + fee;
        }

        String refund(String refundId, String payId, long amount) {
            return idemRefund.jalankan(refundId, payId + "|" + amount, () -> doRefund(payId, amount));
        }

        // Phase 2: refund parsial; fee tidak dikembalikan ke merchant
        private String doRefund(String payId, long amount) {
            Pembayaran p = sukses.get(payId);
            if (p == null) return "ERROR payment not found";
            if (amount <= 0) return "ERROR invalid amount";
            if (amount > p.amount - p.direfund) return "ERROR refund exceeds payment"; // tanpa risiko overflow
            p.direfund += amount;
            saldo.merge(p.user, amount, Long::sum);
            belumSettle.merge(p.merchant, -amount, Long::sum); // boleh negatif: dipotong di settlement berikutnya
            return "OK " + (p.amount - p.direfund);
        }

        String settle(String merchant) {
            if (!mdrBps.containsKey(merchant)) return "ERROR merchant not found";
            Long net = belumSettle.remove(merchant); // remove = reset ke 0
            return String.valueOf(net == null ? 0L : net);
        }

        String balance(String user) {
            Long s = saldo.get(user);
            return s == null ? "ERROR user not found" : String.valueOf(s);
        }
    }

    /** Pisah per spasi/tab tanpa regex: line.split("\\s+") meng-compile regex di setiap baris. */
    static String[] pisah(String line) {
        StringTokenizer st = new StringTokenizer(line);
        String[] p = new String[st.countTokens()];
        for (int i = 0; i < p.length; i++) p[i] = st.nextToken();
        return p;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Gateway g = new Gateway();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            String[] p = pisah(line);
            if (p.length == 0) continue;
            String res;
            try {
                switch (p[0]) {
                    case "USER":
                        res = g.user(p[1], Long.parseLong(p[2]));
                        break;
                    case "MERCHANT":
                        res = g.merchant(p[1], Integer.parseInt(p[2]));
                        break;
                    case "PAY":
                        res = g.pay(p[1], p[2], p[3], Long.parseLong(p[4]));
                        break;
                    case "REFUND":
                        res = g.refund(p[1], p[2], Long.parseLong(p[3]));
                        break;
                    case "SETTLE":
                        res = g.settle(p[1]);
                        break;
                    case "BALANCE":
                        res = g.balance(p[1]);
                        break;
                    default:
                        res = "ERROR unknown command";
                }
            } catch (RuntimeException e) {
                res = "ERROR invalid input";
            }
            out.append(res).append('\n');
        }
        System.out.print(out);
    }
}
