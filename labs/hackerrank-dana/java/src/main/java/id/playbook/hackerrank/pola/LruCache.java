package id.playbook.hackerrank.pola;

import java.util.HashMap;
import java.util.Map;

/** LRU Cache (LeetCode 146): HashMap + doubly linked list dengan sentinel, get/put O(1). Java 8 kompatibel. */
public final class LruCache {

    private static final class Node {
        final int key;
        int value;
        Node prev;
        Node next;

        Node(int key, int value) {
            this.key = key;
            this.value = value;
        }
    }

    private final int kapasitas;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0); // head.next = paling baru dipakai
    private final Node tail = new Node(0, 0); // tail.prev = paling lama dipakai (dibuang duluan)

    public LruCache(int kapasitas) {
        this.kapasitas = kapasitas;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        lepas(n);
        sisipDepan(n);
        return n.value;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) {
            n.value = value;
            lepas(n);
            sisipDepan(n);
            return;
        }
        if (map.size() == kapasitas) {
            Node lama = tail.prev;
            lepas(lama);
            map.remove(lama.key);
        }
        n = new Node(key, value);
        map.put(key, n);
        sisipDepan(n);
    }

    private void lepas(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void sisipDepan(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
}
