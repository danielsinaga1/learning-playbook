package id.playbook.springai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import id.playbook.springai.rekening.RekeningTools;
import io.modelcontextprotocol.client.McpSyncClient;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.server.McpStatelessServerFeatures.SyncToolSpecification;
import io.modelcontextprotocol.spec.McpSchema;
import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.mcp.SyncMcpToolCallback;
import org.springframework.ai.mcp.ToolContextToMcpMetaConverter;
import org.springframework.ai.mcp.server.common.autoconfigure.StatelessToolCallbackConverterAutoConfiguration;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class McpTest extends UjiDenganServerTiruan {

    @Test
    void endpoint_mcp_menolak_yang_tidak_berhak() {
        var tanpaLogin = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/mcp"))
                .POST(HttpRequest.BodyPublishers.ofString("{}")).build();
        assertThat(jalankan(tanpaLogin).statusCode()).isEqualTo(401);
        assertThat(mcp("budi", "tools/list", "{}").statusCode()).isEqualTo(403);
    }

    @Test
    void daftar_dan_panggil_tool() {
        var daftar = mcp("aplikasi-mcp", "tools/list", "{}");
        assertThat(daftar.body()).contains("kurs_valas", "\"readOnlyHint\":true")
                .doesNotContain("cek_saldo").doesNotContain("\"transfer\""); // tool internal tidak ikut terbit

        var usd = mcp("aplikasi-mcp", "tools/call", "{\"name\":\"kurs_valas\",\"arguments\":{\"kode\":\"usd\"}}");
        assertThat(usd.body()).contains("16500", "\"isError\":false");

        var salah = mcp("aplikasi-mcp", "tools/call", "{\"name\":\"kurs_valas\",\"arguments\":{\"kode\":\"XYZ\"}}");
        assertThat(salah.statusCode()).isEqualTo(200); // error tool bukan error HTTP
        assertThat(salah.body()).contains("\"isError\":true").contains("Kurs hanya tersedia untuk USD dan SGD.");
    }

    static class PenerimaTools {
        final AtomicInteger dihapus = new AtomicInteger();

        @Tool(name = "hapus_penerima", description = "Menghapus daftar penerima transfer", requiresConfirmation = true)
        String hapus() {
            dihapus.incrementAndGet();
            return "terhapus";
        }
    }

    /** Contoh di banyak tutorial: bean ToolCallbackProvider. Semua tool di dalamnya otomatis terbit di server MCP. */
    @Test
    void bean_ToolCallbackProvider_terbit_otomatis_dan_melewati_konfirmasi() {
        var tools = new PenerimaTools();
        var konteks = new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of(StatelessToolCallbackConverterAutoConfiguration.class))
                .withPropertyValues("spring.ai.mcp.server.protocol=stateless")
                .withBean(ToolCallbackProvider.class,
                        () -> MethodToolCallbackProvider.builder().toolObjects(tools).build());

        konteks.run(k -> {
            @SuppressWarnings("unchecked")
            var terbit = (List<SyncToolSpecification>) k.getBean("syncTools");
            assertThat(terbit).extracting(t -> t.tool().name()).containsExactly("hapus_penerima");
            terbit.getFirst().callHandler().apply(McpTransportContext.EMPTY,
                    McpSchema.CallToolRequest.builder("hapus_penerima").arguments(Map.of()).build());
            assertThat(tools.dihapus).hasValue(1); // langsung berjalan, tidak ada jeda persetujuan
        });

        konteks.withPropertyValues("spring.ai.mcp.server.tool-callback-converter=false")
                .run(k -> assertThat(k).doesNotHaveBean("syncTools"));
    }

    /** Arah sebaliknya: aplikasi kita menjadi klien dan memakai tool milik server MCP orang lain. */
    @Test
    void toolContext_ikut_terkirim_ke_server_mcp_lain() {
        var konteks = new ToolContext(Map.of(RekeningTools.NASABAH, "budi"));
        var terkirim = new ArrayList<Map<String, Object>>();
        McpSyncClient klien = mock();
        when(klien.callTool(any())).thenAnswer(p -> {
            terkirim.add(p.getArgument(0, McpSchema.CallToolRequest.class).meta());
            return McpSchema.CallToolResult.builder().addTextContent("ok").build();
        });
        var tool = McpSchema.Tool.builder("cuaca", Map.of("type", "object")).build();

        SyncMcpToolCallback.builder().mcpClient(klien).tool(tool).build().call("{}", konteks);
        assertThat(terkirim.getFirst()).containsEntry("nasabah", "budi");

        SyncMcpToolCallback.builder().mcpClient(klien).tool(tool)
                .toolContextToMcpMetaConverter(ToolContextToMcpMetaConverter.noOp()).build().call("{}", konteks);
        assertThat(terkirim.getLast()).isEmpty();
    }

    private HttpResponse<String> mcp(String pengguna, String metode, String params) {
        return jalankan(permintaan(pengguna, "/mcp")
                .header("Accept", "application/json, text/event-stream")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"" + metode + "\",\"params\":" + params + "}"))
                .build());
    }
}
