public class J22 {
    static class Sumber implements AutoCloseable {
        final String nama;

        Sumber(String nama) {
            this.nama = nama;
            System.out.print("buka-" + nama + " ");
        }

        @Override
        public void close() {
            System.out.print("tutup-" + nama + " ");
        }
    }

    public static void main(String[] args) {
        try (Sumber a = new Sumber("a");
             Sumber b = new Sumber("b")) {
            System.out.print("isi ");
        }
        System.out.println();
    }
}
