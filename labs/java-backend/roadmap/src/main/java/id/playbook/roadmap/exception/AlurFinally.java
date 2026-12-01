package id.playbook.roadmap.exception;

import java.util.ArrayList;
import java.util.List;

/** Aturan finally yang sering mengejutkan. */
public final class AlurFinally {

    public static final List<String> LOG = new ArrayList<>();

    private AlurFinally() {
    }

    public static int returnDariTry() {
        try {
            return 1;
        } finally {
            LOG.add("finally tetap jalan setelah return");
        }
    }

    public static int nilaiReturnSudahDisalin() {
        int saldo = 1;
        try {
            return saldo;                 // nilai 1 disalin sebelum finally berjalan
        } finally {
            saldo = 99;                   // tidak mengubah nilai yang dikembalikan
        }
    }

    @SuppressWarnings("finally")
    public static int returnDiFinallyMenelanException() {
        try {
            throw new IllegalStateException("saldo tidak konsisten");
        } finally {
            return -1;                    // exception di atas hilang tanpa jejak
        }
    }

    public static void throwDiFinallyMenggantiException() {
        try {
            throw new IllegalStateException("penyebab asli");
        } finally {
            throw new IllegalArgumentException("dari finally");   // yang asli hilang, bukan suppressed
        }
    }
}
