package id.playbook.springai.mcp;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Map;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Component;

/** Tool untuk aplikasi AI lain lewat protokol MCP. Hanya membaca, angkanya fiktif. */
@Component
class KursMcp {

    record Kurs(String mataUang, BigDecimal beli, BigDecimal jual) {}

    private static final Map<String, Kurs> KURS = Map.of(
            "USD", new Kurs("USD", new BigDecimal("16200"), new BigDecimal("16500")),
            "SGD", new Kurs("SGD", new BigDecimal("12450"), new BigDecimal("12700")));

    @McpTool(name = "kurs_valas", description = "Kurs beli dan jual Bank Nusantara untuk satu mata uang",
            annotations = @McpTool.McpAnnotations(readOnlyHint = true, destructiveHint = false, openWorldHint = false))
    Kurs kursValas(@McpToolParam(description = "Kode ISO 4217, contoh USD") String kode) {
        Kurs kurs = KURS.get(kode.toUpperCase(Locale.ROOT));
        if (kurs == null) {
            throw new IllegalArgumentException("Kurs hanya tersedia untuk USD dan SGD."); // dibaca model
        }
        return kurs;
    }
}
