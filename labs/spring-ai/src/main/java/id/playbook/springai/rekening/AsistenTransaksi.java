package id.playbook.springai.rekening;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.model.tool.ToolCallDecision;
import org.springframework.ai.model.tool.ToolCallDecisions;
import org.springframework.ai.model.tool.ToolCallingChatOptions;
import org.springframework.ai.model.tool.ToolCallingManager;
import org.springframework.ai.support.ToolCallbacks;
import org.springframework.ai.tool.ToolCallback;
import org.springframework.stereotype.Service;

/** Tanya jawab dengan tool. Transfer berhenti dulu sampai nasabah menyetujuinya. */
@Service
public class AsistenTransaksi {

    /** Salah satu terisi: jawaban, atau idPersetujuan beserta tindakan yang menunggu. */
    public record Hasil(String jawaban, String idPersetujuan, List<Tindakan> menunggu) {}

    public record Tindakan(String tool, String argumen) {}

    /** Balasan model yang dijeda. Disimpan di server: klien hanya memegang id-nya. */
    private record Tertunda(String nasabah, List<Message> percakapan, ChatResponse balasan) {}

    private final ChatClient klien;
    private final ToolCallingManager manager;
    private final ToolCallback[] tools;
    private final Map<String, Tertunda> tertunda = new ConcurrentHashMap<>(); // produksi: tabel dengan masa berlaku

    AsistenTransaksi(ChatClient.Builder builder, ToolCallingManager manager, RekeningTools rekeningTools) {
        this.manager = manager;
        this.tools = ToolCallbacks.from(rekeningTools);
        this.klien = builder
                .defaultSystem("Anda asisten transaksi Bank Nusantara. Pakai tool untuk data rekening, jangan menebak.")
                .build();
    }

    public Hasil tanya(String nasabah, String teks) {
        return lanjutkan(nasabah, List.of(new UserMessage(teks)));
    }

    public Hasil putuskan(String nasabah, String idPersetujuan, boolean setuju) {
        Tertunda t = tertunda.get(idPersetujuan);
        // remove(key, value) hanya berhasil sekali, jadi klik ganda tidak mentransfer dua kali.
        if (t == null || !t.nasabah().equals(nasabah) || !tertunda.remove(idPersetujuan, t)) {
            throw new PersetujuanTidakBerlaku();
        }
        // Setiap panggilan di balasan itu butuh keputusan, termasuk yang tidak ditandai.
        var keputusan = ToolCallDecisions.toolCallKeys(t.balasan().getResult().getOutput()).stream()
                .map(k -> setuju ? ToolCallDecision.allow(k) : ToolCallDecision.deny(k, "Nasabah membatalkan."))
                .toArray(ToolCallDecision[]::new);
        var opsi = ToolCallingChatOptions.builder().toolCallbacks(tools)
                .toolContext(Map.of(RekeningTools.NASABAH, nasabah)).build();
        var hasil = manager.executeToolCalls(new Prompt(t.percakapan(), opsi), t.balasan(),
                ToolCallDecisions.of(keputusan));
        return lanjutkan(nasabah, hasil.conversationHistory());
    }

    private Hasil lanjutkan(String nasabah, List<Message> percakapan) {
        ChatResponse balasan = klien.prompt().messages(percakapan)
                .tools((Object[]) tools)
                .toolContext(Map.of(RekeningTools.NASABAH, nasabah))
                .call().chatResponse(); // content() tidak memberi tanda bahwa loop sedang dijeda
        if (!ToolCallDecisions.isAwaitingDecision(balasan)) {
            return new Hasil(balasan.getResult().getOutput().getText(), null, List.of());
        }
        String id = UUID.randomUUID().toString();
        tertunda.put(id, new Tertunda(nasabah, percakapan, balasan));
        List<AssistantMessage.ToolCall> panggilan = balasan.getResult().getOutput().getToolCalls();
        return new Hasil(null, id, panggilan.stream().map(p -> new Tindakan(p.name(), p.arguments())).toList());
    }

    public static class PersetujuanTidakBerlaku extends RuntimeException {}
}
