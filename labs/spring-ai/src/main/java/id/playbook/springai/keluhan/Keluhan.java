package id.playbook.springai.keluhan;

import com.fasterxml.jackson.annotation.JsonPropertyDescription;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

/**
 * Hasil terstruktur dari satu email keluhan. Nama dan deskripsi field ikut dikirim ke model sebagai
 * JSON Schema, sedangkan anotasi validasi diperiksa kode kita setelah jawaban datang.
 */
public record Keluhan(
        @JsonPropertyDescription("Kategori yang paling cocok") Kategori kategori,

        // Wajib ada, tetapi nilainya boleh null. Dengan @Nullable saja field ini keluar dari daftar
        // "required", dan mode strict OpenAI menolak skema seperti itu.
        @Schema(description = "Nominal dalam rupiah penuh; null kalau email tidak menyebut angka",
                nullable = true, requiredMode = Schema.RequiredMode.REQUIRED)
        @Nullable @Positive Long nominal,

        @JsonPropertyDescription("Ringkasan satu kalimat dalam Bahasa Indonesia")
        @NotBlank @Size(max = 200) String ringkasan) {

    public enum Kategori { KARTU, TRANSFER, APLIKASI, LAINNYA }
}
