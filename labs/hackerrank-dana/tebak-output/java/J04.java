public class J04 {
    static void ubah(StringBuilder sb) {
        sb.append("B");
        sb = new StringBuilder("C");
        sb.append("D");
    }

    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("A");
        ubah(sb);
        System.out.println(sb);
    }
}
