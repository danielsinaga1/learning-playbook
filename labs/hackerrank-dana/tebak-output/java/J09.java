import java.math.BigDecimal;

public class J09 {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("2.0");
        BigDecimal b = new BigDecimal("2.00");
        boolean samaNilai = a.compareTo(b) == 0;
        System.out.println(a.equals(b) + " " + samaNilai);
        System.out.println(new BigDecimal(0.1));
        System.out.println(BigDecimal.valueOf(0.1));
    }
}
