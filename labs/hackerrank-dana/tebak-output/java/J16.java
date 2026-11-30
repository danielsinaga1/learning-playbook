import java.util.stream.Stream;

public class J16 {
    public static void main(String[] args) {
        Stream.of(1, 2, 3).map(x -> {
            System.out.print("map" + x + " ");
            return x * 10;
        });
        System.out.print("| ");
        Stream.of(1, 2, 3)
            .peek(x -> System.out.print("cek" + x + " "))
            .filter(x -> x >= 2)
            .findFirst()
            .ifPresent(System.out::println);
    }
}
