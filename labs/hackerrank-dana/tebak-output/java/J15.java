import java.util.Arrays;
import java.util.List;

public class J15 {
    public static void main(String[] args) {
        List<Integer> a = Arrays.asList(1, 2, 3);
        a.set(0, 9);
        System.out.println(a);
        a.add(4);
        System.out.println(a);
    }
}
