package id.playbook.hackerrank.wallet.cepat; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;

/** Versi cepat: aturan dan output identik, tetapi TOP tidak mengurutkan ulang dan parsing tanpa regex. */
public class Solution {

    /** Peringkat transfer keluar yang selalu terurut: tambah O(log k), top(n) O(n). */
    static final class Peringkat {
        private final Map<String, Long> total = new HashMap<>();
        private final TreeSet<String> urut = new TreeSet<>((a, b) -> {
            int c = Long.compare(total.get(b), total.get(a)); // terbesar dulu
            return c != 0 ? c : a.compareTo(b);               // seri -> nama
        });

        void tambah(String user, long amount) {
            Long lama = total.get(user);
            if (lama != null) urut.remove(user); // WAJIB sebelum nilai berubah: comparator membaca map ini
            total.put(user, (lama == null ? 0L : lama) + amount);
            urut.add(user);
        }

        String top(int n) {
            if (urut.isEmpty() || n <= 0) return "EMPTY";
            StringJoiner sj = new StringJoiner(", ");
            Iterator<String> it = urut.iterator();
            for (int i = 0; i < n && it.hasNext(); i++) {
                String user = it.next();
                sj.add(user + "(" + total.get(user) + ")");
            }
            return sj.toString();
        }
    }

    static class Wallet {
        private final Map<String, Long> balances = new HashMap<>();
        private final Map<String, String> txRequest = new HashMap<>();
        private final Map<String, String> txResult = new HashMap<>();
        private final Peringkat peringkat = new Peringkat(); // pengganti Map totalOut + sort

        String create(String user) {
            if (balances.containsKey(user)) return "ERROR user exists";
            balances.put(user, 0L);
            return "OK";
        }

        String topUp(String user, long amount) {
            if (!balances.containsKey(user)) return "ERROR user not found";
            if (amount <= 0) return "ERROR invalid amount";
            return String.valueOf(balances.merge(user, amount, Long::sum));
        }

        String balance(String user) {
            Long b = balances.get(user);
            return b == null ? "ERROR user not found" : String.valueOf(b);
        }

        String transfer(String txId, String from, String to, long amount) {
            String request = from + "|" + to + "|" + amount;
            String previous = txRequest.get(txId);
            if (previous != null) {
                return previous.equals(request) ? txResult.get(txId) : "ERROR inconsistent request";
            }
            String result = doTransfer(from, to, amount);
            txRequest.put(txId, request);
            txResult.put(txId, result);
            if (result.equals("OK")) peringkat.tambah(from, amount);
            return result;
        }

        private String doTransfer(String from, String to, long amount) {
            if (!balances.containsKey(from) || !balances.containsKey(to)) return "ERROR user not found";
            if (from.equals(to)) return "ERROR same account";
            if (amount <= 0) return "ERROR invalid amount";
            if (balances.get(from) < amount) return "ERROR insufficient balance";
            balances.merge(from, -amount, Long::sum);
            balances.merge(to, amount, Long::sum);
            return "OK";
        }

        String top(int n) {
            return peringkat.top(n);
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
        Wallet w = new Wallet();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            String[] p = pisah(line);
            if (p.length == 0) continue;
            String res;
            try {
                switch (p[0]) {
                    case "CREATE":
                        res = w.create(p[1]);
                        break;
                    case "TOPUP":
                        res = w.topUp(p[1], Long.parseLong(p[2]));
                        break;
                    case "TRANSFER":
                        res = w.transfer(p[1], p[2], p[3], Long.parseLong(p[4]));
                        break;
                    case "BALANCE":
                        res = w.balance(p[1]);
                        break;
                    case "TOP":
                        res = w.top(Integer.parseInt(p[1]));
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
