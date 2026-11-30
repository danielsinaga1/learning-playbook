package id.playbook.hackerrank.rest; // hapus baris ini saat menempel ke editor HackerRank

import com.google.gson.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

class Result {

    static JsonObject getJson(String url) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) URI.create(url).toURL().openConnection();
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(10000);
        try {
            int status = conn.getResponseCode();
            if (status != 200) throw new IOException("HTTP " + status + " dari " + url);
            try (Reader r = new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)) {
                return new Gson().fromJson(r, JsonObject.class);
            }
        } finally {
            conn.disconnect();
        }
    }

    // Ambil semua halaman, jumlahkan satu field angka (angka boleh berupa string, mis. "2")
    static long sumAllPages(String baseUrl, String field) throws IOException {
        long sum = 0;
        int page = 1, totalPages = 1;
        while (page <= totalPages) {
            String sep = baseUrl.contains("?") ? "&" : "?";
            JsonObject res = getJson(baseUrl + sep + "page=" + page);
            totalPages = res.get("total_pages").getAsInt();
            for (JsonElement item : res.getAsJsonArray("data")) {
                sum += item.getAsJsonObject().get(field).getAsLong();
            }
            page++;
        }
        return sum;
    }

    // "Real Madrid" -> "Real+Madrid"
    static String param(String value) throws UnsupportedEncodingException {
        return URLEncoder.encode(value, "UTF-8");
    }
}
