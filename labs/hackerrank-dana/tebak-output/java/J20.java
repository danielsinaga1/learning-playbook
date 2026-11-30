public class J20 {
    public static void main(String[] args) {
        int i = 0;
        boolean hasil = (i++ > 0) && (i++ > 0);
        System.out.println(hasil + " " + i);
        int j = 0;
        boolean hasil2 = (j++ > 0) & (j++ > 0);
        System.out.println(hasil2 + " " + j);
    }
}
