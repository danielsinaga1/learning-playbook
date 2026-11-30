package id.playbook.hackerrank.wallet; // hapus baris ini saat menempel ke editor HackerRank

import java.io.*;
import java.util.*;

public class Solution {

    static class Wallet {
        // Phase 1: state inti
        private final Map<String, Long> balances = new HashMap<>();
        // Phase 2: state tambahan, logika Phase 1 tidak diubah
        private final Map<String, String> txRequest = new HashMap<>(); // txId -> detail request
        private final Map<String, String> txResult = new HashMap<>();  // txId -> hasil pertama
        private final Map<String, Long> totalOut = new HashMap<>();    // user -> total transfer keluar

        String create(String user) {
            if (balances.containsKey(user)) return "ERROR user exists";
            balances.put(user, 0L);
            return "OK";
        }

        String topUp(String user, long amount) {
            if (!balances.containsKey(user)) return "ERROR user not found";
            if (amount <= 0) return "ERROR invalid amount";
            long newBalance = balances.merge(user, amount, Long::sum);
            return String.valueOf(newBalance);
        }

        String balance(String user) {
            Long b = balances.get(user);
            if (b == null) return "ERROR user not found";
            return String.valueOf(b);
        }

        // Phase 2: pembungkus idempotent di atas transfer Phase 1
        String transfer(String txId, String from, String to, long amount) {
            String request = from + "|" + to + "|" + amount;
            String previous = txRequest.get(txId);
            if (previous != null) {
                if (previous.equals(request)) return txResult.get(txId);
                return "ERROR inconsistent request";
            }
            String result = doTransfer(from, to, amount);
            txRequest.put(txId, request);
            txResult.put(txId, result);
            if (result.equals("OK")) {
                totalOut.merge(from, amount, Long::sum);
            }
            return result;
        }

        // Phase 1: aturan transfer, urutan validasi jelas
        private String doTransfer(String from, String to, long amount) {
            boolean known = balances.containsKey(from) && balances.containsKey(to);
            if (!known) return "ERROR user not found";
            if (from.equals(to)) return "ERROR same account";
            if (amount <= 0) return "ERROR invalid amount";
            if (balances.get(from) < amount) return "ERROR insufficient balance";
            balances.merge(from, -amount, Long::sum);
            balances.merge(to, amount, Long::sum);
            return "OK";
        }

        // Phase 2: n user dengan transfer keluar terbesar, seri -> nama
        String top(int n) {
            List<Map.Entry<String, Long>> list = new ArrayList<>(totalOut.entrySet());
            list.sort((a, b) -> {
                int byAmount = Long.compare(b.getValue(), a.getValue());
                if (byAmount != 0) return byAmount;
                return a.getKey().compareTo(b.getKey());
            });
            if (list.isEmpty() || n <= 0) return "EMPTY";
            StringJoiner sj = new StringJoiner(", ");
            for (int i = 0; i < Math.min(n, list.size()); i++) {
                Map.Entry<String, Long> e = list.get(i);
                sj.add(e.getKey() + "(" + e.getValue() + ")");
            }
            return sj.toString();
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Wallet w = new Wallet();
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = in.readLine()) != null) {
            line = line.trim();
            if (line.isEmpty()) continue;
            String[] p = line.split("\\s+");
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
