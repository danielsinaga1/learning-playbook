import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class J17 {
    public static void main(String[] args) {
        Map<String, String> biasa = new HashMap<>();
        biasa.put("k", null);
        System.out.println(biasa.containsKey("k"));
        Map<String, String> chm = new ConcurrentHashMap<>();
        chm.put("k", null);
        System.out.println("selesai");
    }
}
