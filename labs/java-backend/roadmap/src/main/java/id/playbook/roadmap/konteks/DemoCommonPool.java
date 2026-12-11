package id.playbook.roadmap.konteks;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ForkJoinPool;

/**
 * Dijalankan di JVM terpisah dengan -XX:ActiveProcessorCount tertentu.
 * supplyAsync tanpa executor memakai common pool hanya bila paralelismenya lebih dari 1;
 * bila tidak, setiap tugas mendapat thread baru.
 */
public final class DemoCommonPool {

    public static void main(String[] args) {
        System.out.println("cpu=" + Runtime.getRuntime().availableProcessors()
                + " paralelisme=" + ForkJoinPool.getCommonPoolParallelism());
        for (int i = 0; i < 3; i++) {
            Thread pelaksana = CompletableFuture.supplyAsync(Thread::currentThread).join();
            System.out.println("supplyAsync di " + pelaksana.getName() + " daemon=" + pelaksana.isDaemon());
        }
    }

    private DemoCommonPool() {
    }
}
