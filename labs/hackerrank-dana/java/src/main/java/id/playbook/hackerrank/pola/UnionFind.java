package id.playbook.hackerrank.pola;

/** Union-Find: path halving + union by size, hampir O(1) per operasi (amortized alpha(n)). Java 8 kompatibel. */
public final class UnionFind {

    private final int[] induk;
    private final int[] ukuran;
    private int komponen;

    public UnionFind(int n) {
        induk = new int[n];
        ukuran = new int[n];
        komponen = n;
        for (int i = 0; i < n; i++) {
            induk[i] = i;
            ukuran[i] = 1;
        }
    }

    public int cari(int x) {
        while (induk[x] != x) {
            induk[x] = induk[induk[x]]; // path halving: pohon makin pendek setiap dicari
            x = induk[x];
        }
        return x;
    }

    /** @return false bila a dan b sudah satu komponen (berguna untuk deteksi siklus). */
    public boolean gabung(int a, int b) {
        int ra = cari(a);
        int rb = cari(b);
        if (ra == rb) return false;
        if (ukuran[ra] < ukuran[rb]) {
            int t = ra;
            ra = rb;
            rb = t;
        }
        induk[rb] = ra; // pohon kecil digantung ke pohon besar
        ukuran[ra] += ukuran[rb];
        komponen--;
        return true;
    }

    public boolean terhubung(int a, int b) {
        return cari(a) == cari(b);
    }

    public int jumlahKomponen() {
        return komponen;
    }
}
