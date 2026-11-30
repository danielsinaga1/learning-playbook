import java.util.HashSet;
import java.util.Set;

public class J05 {
    static class Rekening {
        final String nomor;

        Rekening(String nomor) {
            this.nomor = nomor;
        }

        @Override
        public boolean equals(Object o) {
            return o instanceof Rekening
                    && ((Rekening) o).nomor.equals(nomor);
        }
        // hashCode tidak di-override
    }

    public static void main(String[] args) {
        Set<Rekening> set = new HashSet<>();
        set.add(new Rekening("001"));
        set.add(new Rekening("001"));
        boolean ada = set.contains(new Rekening("001"));
        System.out.println(set.size() + " " + ada);
    }
}
