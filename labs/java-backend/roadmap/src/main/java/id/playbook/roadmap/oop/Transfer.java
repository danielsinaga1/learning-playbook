package id.playbook.roadmap.oop;

/** Static nested class sebagai Builder: tidak membawa referensi ke objek luar. */
public final class Transfer {

    private final String dari;
    private final String ke;
    private final long nominal;
    private final String berita;

    private Transfer(Builder b) {
        this.dari = b.dari;
        this.ke = b.ke;
        this.nominal = b.nominal;
        this.berita = b.berita;
    }

    public static Builder dari(String rekening) {
        return new Builder(rekening);
    }

    public String ringkasan() {
        return dari + " -> " + ke + " : " + nominal + (berita.isEmpty() ? "" : " (" + berita + ")");
    }

    public static final class Builder {
        private final String dari;
        private String ke;
        private long nominal;
        private String berita = "";

        private Builder(String dari) {
            this.dari = dari;
        }

        public Builder ke(String rekening) {
            this.ke = rekening;
            return this;
        }

        public Builder nominal(long nominal) {
            this.nominal = nominal;
            return this;
        }

        public Builder berita(String berita) {
            this.berita = berita;
            return this;
        }

        public Transfer bangun() {
            if (ke == null || ke.equals(dari)) throw new IllegalStateException("rekening tujuan tidak valid");
            if (nominal <= 0) throw new IllegalStateException("nominal harus positif");
            return new Transfer(this);              // akses konstruktor private class luar: boleh
        }
    }
}
