import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

public class J21 {
    static volatile int counter = 0;

    public static void main(String[] args) throws Exception {
        CountDownLatch mulai = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int t = 0; t < 10; t++) {
            Thread th = new Thread(() -> {
                try {
                    mulai.await();
                } catch (InterruptedException e) {
                    return;
                }
                for (int i = 0; i < 100_000; i++) {
                    counter++;
                }
            });
            threads.add(th);
            th.start();
        }
        mulai.countDown();
        for (Thread th : threads) {
            th.join();
        }
        System.out.println(counter);
    }
}
