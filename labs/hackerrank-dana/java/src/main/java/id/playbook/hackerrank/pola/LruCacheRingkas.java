package id.playbook.hackerrank.pola;

import java.util.LinkedHashMap;
import java.util.Map;

/** Versi ringkas: LinkedHashMap urut akses. Di interview, tanyakan dulu apakah boleh memakai ini. */
public final class LruCacheRingkas<K, V> extends LinkedHashMap<K, V> {

    private final int kapasitas;

    public LruCacheRingkas(int kapasitas) {
        super(16, 0.75f, true); // accessOrder = true: get() memindahkan entri ke posisi paling baru
        this.kapasitas = kapasitas;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > kapasitas;
    }
}
