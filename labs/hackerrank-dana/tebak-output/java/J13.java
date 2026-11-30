public class J13 {
    static void cetak(Object o) {
        System.out.println("Object");
    }

    static void cetak(String s) {
        System.out.println("String");
    }

    public static void main(String[] args) {
        cetak(null);
    }
}
