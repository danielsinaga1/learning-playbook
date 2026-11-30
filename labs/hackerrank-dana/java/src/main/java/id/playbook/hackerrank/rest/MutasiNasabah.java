package id.playbook.hackerrank.rest; // hapus baris ini saat menempel ke editor HackerRank

import com.google.gson.*;
import java.io.*;
import java.math.BigDecimal;
import java.util.*;

/**
 * Soal latihan (data fiktif, format seperti jsonmock): GET {base}/api/transactions?userId=..&page=..
 * data[i] = {id, userId, userName, txnType: "debit"|"credit", amount: "$1,670.57", location: {city}}
 */
class MutasiNasabah {

    /** 1) Total debit dan kredit satu nasabah dari SEMUA halaman. Nominal string -> BigDecimal, bukan double. */
    static BigDecimal[] totalDebitKredit(String baseUrl, int userId) throws IOException {
        BigDecimal debit = BigDecimal.ZERO;
        BigDecimal kredit = BigDecimal.ZERO;
        for (JsonObject tx : semuaData(baseUrl + "/api/transactions?userId=" + userId)) {
            BigDecimal nominal = uang(tx.get("amount").getAsString());
            if ("debit".equals(tx.get("txnType").getAsString())) debit = debit.add(nominal);
            else kredit = kredit.add(nominal);
        }
        return new BigDecimal[] {debit, kredit};
    }

    /** 2) Kota dengan transaksi terbanyak untuk satu nasabah; seri -> nama kota terkecil; "" bila kosong. */
    static String kotaTeratas(String baseUrl, int userId) throws IOException {
        Map<String, Integer> jumlah = new HashMap<>();
        for (JsonObject tx : semuaData(baseUrl + "/api/transactions?userId=" + userId)) {
            String kota = tx.getAsJsonObject("location").get("city").getAsString();
            jumlah.merge(kota, 1, Integer::sum);
        }
        String terbaik = "";
        int maks = 0;
        for (Map.Entry<String, Integer> e : jumlah.entrySet()) {
            int n = e.getValue();
            if (n > maks || (n == maks && e.getKey().compareTo(terbaik) < 0)) {
                terbaik = e.getKey();
                maks = n;
            }
        }
        return terbaik;
    }

    /** Kumpulkan data semua halaman; total_pages dibaca dari respons, bukan ditebak. */
    static List<JsonObject> semuaData(String url) throws IOException {
        List<JsonObject> hasil = new ArrayList<>();
        int page = 1, totalPages = 1;
        while (page <= totalPages) {
            String sep = url.contains("?") ? "&" : "?";
            JsonObject res = Result.getJson(url + sep + "page=" + page);
            totalPages = res.get("total_pages").getAsInt();
            for (JsonElement item : res.getAsJsonArray("data")) hasil.add(item.getAsJsonObject());
            page++;
        }
        return hasil;
    }

    /** "$1,670.57" -> 1670.57 */
    static BigDecimal uang(String teks) {
        return new BigDecimal(teks.replace("$", "").replace(",", ""));
    }
}
