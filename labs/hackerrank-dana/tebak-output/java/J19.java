public class J19 {
    public static void main(String[] args) {
        System.out.println(Math.abs(Integer.MIN_VALUE));
        Long id = 127L;
        Integer idLain = 127;
        boolean sama = id.equals(idLain);
        System.out.println(sama + " " + (id == 127));
    }
}
