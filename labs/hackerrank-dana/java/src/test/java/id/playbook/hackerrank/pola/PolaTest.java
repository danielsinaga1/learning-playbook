package id.playbook.hackerrank.pola;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Arrays;

import org.junit.jupiter.api.Test;

/** Contoh resmi soal LeetCode + edge case yang sering membuat solusi gagal di test case tersembunyi. */
class PolaTest {

    @Test
    void twoSum() {
        assertThat(Pola.twoSum(new int[] {2, 7, 11, 15}, 9)).containsExactly(0, 1);
        assertThat(Pola.twoSum(new int[] {3, 3}, 6)).containsExactly(0, 1);
        assertThat(Pola.twoSum(new int[] {1, 2}, 7)).isEmpty();
    }

    @Test
    void subarraySumDenganAngkaNegatif() {
        assertThat(Pola.subarraySum(new int[] {1, 1, 1}, 2)).isEqualTo(2);
        assertThat(Pola.subarraySum(new int[] {1, 2, 3}, 3)).isEqualTo(2);
        assertThat(Pola.subarraySum(new int[] {1, -1, 0}, 0)).isEqualTo(3); // sliding window gagal di sini
    }

    @Test
    void slidingWindow() {
        assertThat(Pola.lengthOfLongestSubstring("abcabcbb")).isEqualTo(3);
        assertThat(Pola.lengthOfLongestSubstring("bbbbb")).isEqualTo(1);
        assertThat(Pola.lengthOfLongestSubstring("abba")).isEqualTo(2); // kiri tidak boleh mundur
        assertThat(Pola.lengthOfLongestSubstring("")).isZero();
        assertThat(Pola.minSubArrayLen(7, new int[] {2, 3, 1, 2, 4, 3})).isEqualTo(2);
        assertThat(Pola.minSubArrayLen(11, new int[] {1, 1, 1, 1})).isZero();
    }

    @Test
    void mergeIntervalsTidakMengubahInput() {
        int[][] input = {{8, 10}, {1, 3}, {2, 6}, {15, 18}};
        assertThat(Pola.merge(input)).isDeepEqualTo(new int[][] {{1, 6}, {8, 10}, {15, 18}});
        assertThat(Pola.merge(new int[][] {{1, 4}, {4, 5}})).isDeepEqualTo(new int[][] {{1, 5}});
        assertThat(input[0]).containsExactly(8, 10);
    }

    @Test
    void stack() {
        assertThat(Pola.isValid("()[]{}")).isTrue();
        assertThat(Pola.isValid("([)]")).isFalse();
        assertThat(Pola.isValid("((")).isFalse();
        assertThat(Pola.isValid("]")).isFalse();
        assertThat(Pola.dailyTemperatures(new int[] {73, 74, 75, 71, 69, 72, 76, 73}))
                .containsExactly(1, 1, 4, 2, 1, 1, 0, 0);
    }

    @Test
    void heap() {
        assertThat(Pola.topKFrequent(new int[] {1, 1, 1, 2, 2, 3}, 2)).containsExactly(1, 2);
        assertThat(Pola.findKthLargest(new int[] {3, 2, 1, 5, 6, 4}, 2)).isEqualTo(5);
        assertThat(Pola.findKthLargest(new int[] {3, 2, 3, 1, 2, 4, 5, 5, 6}, 4)).isEqualTo(4);
    }

    @Test
    void binarySearch() {
        assertThat(Pola.search(new int[] {4, 5, 6, 7, 0, 1, 2}, 0)).isEqualTo(4);
        assertThat(Pola.search(new int[] {4, 5, 6, 7, 0, 1, 2}, 3)).isEqualTo(-1);
        assertThat(Pola.search(new int[] {1}, 1)).isZero();
        assertThat(Pola.minEatingSpeed(new int[] {3, 6, 7, 11}, 8)).isEqualTo(4);
        assertThat(Pola.minEatingSpeed(new int[] {30, 11, 23, 4, 20}, 5)).isEqualTo(30);
        // tumpukan raksasa: (p + mid - 1) / mid akan overflow pada int
        assertThat(Pola.minEatingSpeed(new int[] {1_000_000_000, 1_000_000_000}, 3)).isEqualTo(1_000_000_000);
    }

    @Test
    void graf() {
        char[][] grid = {
                "11000".toCharArray(),
                "11000".toCharArray(),
                "00100".toCharArray(),
                "00011".toCharArray()};
        assertThat(Pola.numIslands(grid)).isEqualTo(3);
        char[][] besar = new char[1_000][1_000];
        for (char[] baris : besar) Arrays.fill(baris, '1'); // DFS rekursif bisa StackOverflowError di sini
        assertThat(Pola.numIslands(besar)).isEqualTo(1);
        assertThat(Pola.canFinish(2, new int[][] {{1, 0}})).isTrue();
        assertThat(Pola.canFinish(2, new int[][] {{1, 0}, {0, 1}})).isFalse();
    }

    @Test
    void dynamicProgramming() {
        assertThat(Pola.coinChange(new int[] {1, 2, 5}, 11)).isEqualTo(3);
        assertThat(Pola.coinChange(new int[] {2}, 3)).isEqualTo(-1);
        assertThat(Pola.coinChange(new int[] {1}, 0)).isZero();
        assertThat(Pola.rob(new int[] {2, 7, 9, 3, 1})).isEqualTo(12);
        assertThat(Pola.lengthOfLIS(new int[] {10, 9, 2, 5, 3, 7, 101, 18})).isEqualTo(4);
        assertThat(Pola.lengthOfLIS(new int[] {7, 7, 7, 7})).isEqualTo(1);
    }

    @Test
    void unionFind() {
        UnionFind uf = new UnionFind(5);
        assertThat(uf.gabung(0, 1)).isTrue();
        assertThat(uf.gabung(1, 2)).isTrue();
        assertThat(uf.gabung(0, 2)).isFalse(); // sudah terhubung: tanda siklus
        uf.gabung(3, 4);
        assertThat(uf.terhubung(0, 2)).isTrue();
        assertThat(uf.terhubung(0, 3)).isFalse();
        assertThat(uf.jumlahKomponen()).isEqualTo(2);
    }

    @Test
    void lruCacheContohLeetCode146() {
        LruCache c = new LruCache(2);
        c.put(1, 1);
        c.put(2, 2);
        assertThat(c.get(1)).isEqualTo(1);
        c.put(3, 3); // membuang key 2
        assertThat(c.get(2)).isEqualTo(-1);
        c.put(4, 4); // membuang key 1
        assertThat(c.get(1)).isEqualTo(-1);
        assertThat(c.get(3)).isEqualTo(3);
        assertThat(c.get(4)).isEqualTo(4);

        LruCacheRingkas<Integer, Integer> r = new LruCacheRingkas<>(2);
        r.put(1, 1);
        r.put(2, 2);
        r.get(1);
        r.put(3, 3);
        assertThat(r.keySet()).containsExactly(1, 3);
    }
}
