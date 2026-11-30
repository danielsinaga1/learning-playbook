public class J02 {
    static int f() {
        try {
            return 1;
        } finally {
            System.out.print("F ");
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}
