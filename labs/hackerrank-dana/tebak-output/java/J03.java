public class J03 {
    static int f() {
        try {
            throw new IllegalStateException("gagal");
        } finally {
            return 2;
        }
    }

    public static void main(String[] args) {
        System.out.println(f());
    }
}
