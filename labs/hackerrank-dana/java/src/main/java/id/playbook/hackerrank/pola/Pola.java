package id.playbook.hackerrank.pola;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

/** Template pola yang paling sering keluar. Kompatibel Java 8; tiap method lulus contoh soal di PolaTest. */
public final class Pola {

    private Pola() {
    }

    /** Hash map — Two Sum (LeetCode 1). O(n). */
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indeks = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = indeks.get(target - nums[i]);
            if (j != null) return new int[] {j, i};
            indeks.put(nums[i], i);
        }
        return new int[0];
    }

    /** Prefix sum + hash map — Subarray Sum Equals K (560). O(n), tetap benar untuk angka negatif. */
    public static int subarraySum(int[] nums, int k) {
        Map<Long, Integer> frekuensi = new HashMap<>();
        frekuensi.put(0L, 1);
        long prefix = 0;
        int hasil = 0;
        for (int x : nums) {
            prefix += x;
            hasil += frekuensi.getOrDefault(prefix - k, 0);
            frekuensi.merge(prefix, 1, Integer::sum);
        }
        return hasil;
    }

    /** Sliding window melebar — Longest Substring Without Repeating Characters (3). O(n). */
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> posisiTerakhir = new HashMap<>();
        int terbaik = 0;
        int kiri = 0;
        for (int kanan = 0; kanan < s.length(); kanan++) {
            Integer posisi = posisiTerakhir.put(s.charAt(kanan), kanan);
            if (posisi != null && posisi >= kiri) kiri = posisi + 1;
            terbaik = Math.max(terbaik, kanan - kiri + 1);
        }
        return terbaik;
    }

    /** Sliding window menyusut — Minimum Size Subarray Sum (209), semua angka positif. O(n). */
    public static int minSubArrayLen(int target, int[] nums) {
        int terbaik = Integer.MAX_VALUE;
        int kiri = 0;
        long jumlah = 0;
        for (int kanan = 0; kanan < nums.length; kanan++) {
            jumlah += nums[kanan];
            while (jumlah >= target) {
                terbaik = Math.min(terbaik, kanan - kiri + 1);
                jumlah -= nums[kiri++];
            }
        }
        return terbaik == Integer.MAX_VALUE ? 0 : terbaik;
    }

    /** Sorting + interval — Merge Intervals (56). O(n log n). */
    public static int[][] merge(int[][] intervals) {
        int[][] urut = intervals.clone();
        Arrays.sort(urut, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> hasil = new ArrayList<>();
        for (int[] iv : urut) {
            if (hasil.isEmpty() || hasil.get(hasil.size() - 1)[1] < iv[0]) {
                hasil.add(new int[] {iv[0], iv[1]});
            } else {
                int[] akhir = hasil.get(hasil.size() - 1);
                akhir[1] = Math.max(akhir[1], iv[1]);
            }
        }
        return hasil.toArray(new int[0][]);
    }

    /** Stack — Valid Parentheses (20). O(n). */
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '[') stack.push(']');
            else if (c == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    /** Monotonic stack — Daily Temperatures (739). O(n). */
    public static int[] dailyTemperatures(int[] t) {
        int[] hasil = new int[t.length];
        Deque<Integer> stack = new ArrayDeque<>(); // indeks dengan suhu menurun dari bawah ke atas
        for (int i = 0; i < t.length; i++) {
            while (!stack.isEmpty() && t[stack.peek()] < t[i]) {
                int j = stack.pop();
                hasil[j] = i - j;
            }
            stack.push(i);
        }
        return hasil;
    }

    /** Heap ukuran k — Top K Frequent Elements (347). O(n log k); hasil urut dari yang paling sering. */
    public static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> frekuensi = new HashMap<>();
        for (int x : nums) frekuensi.merge(x, 1, Integer::sum);
        PriorityQueue<Map.Entry<Integer, Integer>> heap =
                new PriorityQueue<>((a, b) -> Integer.compare(a.getValue(), b.getValue()));
        for (Map.Entry<Integer, Integer> e : frekuensi.entrySet()) {
            heap.offer(e);
            if (heap.size() > k) heap.poll();
        }
        int[] hasil = new int[heap.size()];
        for (int i = hasil.length - 1; i >= 0; i--) hasil[i] = heap.poll().getKey();
        return hasil;
    }

    /** Min-heap ukuran k — Kth Largest Element in an Array (215). O(n log k). */
    public static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : nums) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();
        }
        return heap.peek();
    }

    /** Binary search — Search in Rotated Sorted Array (33). O(log n). */
    public static int search(int[] nums, int target) {
        int lo = 0;
        int hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2; // bukan (lo + hi) / 2: hindari overflow
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) { // separuh kiri terurut
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else { // separuh kanan terurut
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    /** Binary search pada jawaban — Koko Eating Bananas (875). O(n log max). */
    public static int minEatingSpeed(int[] piles, int h) {
        int lo = 1;
        int hi = 0;
        for (int p : piles) hi = Math.max(hi, p);
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long jam = 0;
            for (int p : piles) jam += (p - 1) / mid + 1; // ceil(p / mid) tanpa overflow (p >= 1)
            if (jam <= h) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    /** BFS grid — Number of Islands (200). O(baris x kolom); BFS tidak memicu StackOverflowError. */
    public static int numIslands(char[][] grid) {
        int baris = grid.length;
        int kolom = grid[0].length;
        boolean[][] dikunjungi = new boolean[baris][kolom];
        int[][] arah = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int pulau = 0;
        for (int r = 0; r < baris; r++) {
            for (int c = 0; c < kolom; c++) {
                if (grid[r][c] != '1' || dikunjungi[r][c]) continue;
                pulau++;
                Deque<int[]> antrean = new ArrayDeque<>();
                antrean.add(new int[] {r, c});
                dikunjungi[r][c] = true;
                while (!antrean.isEmpty()) {
                    int[] sel = antrean.poll();
                    for (int[] d : arah) {
                        int nr = sel[0] + d[0];
                        int nc = sel[1] + d[1];
                        if (nr >= 0 && nr < baris && nc >= 0 && nc < kolom
                                && grid[nr][nc] == '1' && !dikunjungi[nr][nc]) {
                            dikunjungi[nr][nc] = true;
                            antrean.add(new int[] {nr, nc});
                        }
                    }
                }
            }
        }
        return pulau;
    }

    /** Topological sort (Kahn) — Course Schedule (207): false bila ada siklus. O(V + E). */
    public static boolean canFinish(int n, int[][] prasyarat) {
        List<List<Integer>> graf = new ArrayList<>();
        for (int i = 0; i < n; i++) graf.add(new ArrayList<>());
        int[] derajatMasuk = new int[n];
        for (int[] p : prasyarat) {
            graf.get(p[1]).add(p[0]); // p[1] harus selesai sebelum p[0]
            derajatMasuk[p[0]]++;
        }
        Deque<Integer> antrean = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (derajatMasuk[i] == 0) antrean.add(i);
        }
        int selesai = 0;
        while (!antrean.isEmpty()) {
            int u = antrean.poll();
            selesai++;
            for (int v : graf.get(u)) {
                if (--derajatMasuk[v] == 0) antrean.add(v);
            }
        }
        return selesai == n;
    }

    /** DP — Coin Change (322). O(amount x koin). */
    public static int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1); // "tak hingga" yang aman dari overflow saat + 1
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) {
            for (int c : coins) {
                if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    /** DP — House Robber (198). O(n), memori O(1). */
    public static int rob(int[] nums) {
        int ambil = 0;
        int lewati = 0;
        for (int x : nums) {
            int ambilBaru = lewati + x;
            lewati = Math.max(lewati, ambil);
            ambil = ambilBaru;
        }
        return Math.max(ambil, lewati);
    }

    /** DP + binary search — Longest Increasing Subsequence (300). O(n log n). */
    public static int lengthOfLIS(int[] nums) {
        int[] ekor = new int[nums.length]; // ekor[i] = ekor terkecil subsequence naik sepanjang i + 1
        int panjang = 0;
        for (int x : nums) {
            int i = Arrays.binarySearch(ekor, 0, panjang, x);
            if (i < 0) i = -(i + 1);
            ekor[i] = x;
            if (i == panjang) panjang++;
        }
        return panjang;
    }
}
