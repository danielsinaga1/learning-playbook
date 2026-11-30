public class J12 {
    static class Induk {
        String nama = "induk";

        static String jenis() {
            return "static-induk";
        }

        String sapa() {
            return "sapa-induk";
        }
    }

    static class Anak extends Induk {
        String nama = "anak";

        static String jenis() {
            return "static-anak";
        }

        @Override
        String sapa() {
            return "sapa-anak";
        }
    }

    public static void main(String[] args) {
        Induk x = new Anak();
        System.out.print(x.nama + " " + x.jenis() + " ");
        System.out.println(x.sapa());
    }
}
