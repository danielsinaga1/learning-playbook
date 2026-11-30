public class J14 {
    public static void main(String[] args) {
        String a = "bank";
        String b = "ba" + "nk";
        String awal = "ba";
        String c = awal + "nk";
        String d = c.intern();
        System.out.println((a == b) + " " + (a == c));
        System.out.println(a.equals(c) + " " + (a == d));
    }
}
