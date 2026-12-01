package id.playbook.roadmap.alur;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ArrayTest {

    @Test
    void nilaiDefaultDanPanjangTetap() {
        long[] saldo = new long[3];
        String[] nama = new String[2];
        assertThat(saldo).containsExactly(0, 0, 0);
        assertThat(nama).containsExactly(null, null);
        assertThatThrownBy(() -> saldo[3] = 1).isInstanceOf(ArrayIndexOutOfBoundsException.class);
    }

    @Test
    void arrayBergerigiSetiapBarisPanjangnyaBerbeda() {
        long[][] mutasi = new long[3][];          // hanya dimensi pertama yang ditentukan
        mutasi[0] = new long[]{50_000};
        mutasi[1] = new long[]{10_000, 20_000, 30_000};
        mutasi[2] = new long[0];
        assertThat(mutasi[1]).hasSize(3);
        assertThat(mutasi[2]).isEmpty();
        assertThat(Arrays.toString(mutasi)).startsWith("[[J@");     // hanya alamat objek baris
        assertThat(Arrays.deepToString(mutasi)).isEqualTo("[[50000], [10000, 20000, 30000], []]");
    }

    @Test
    void equalsArrayMembandingkanReferensi() {
        int[] a = {1, 2, 3};
        int[] b = {1, 2, 3};
        assertThat(a.equals(b)).isFalse();
        assertThat(Arrays.equals(a, b)).isTrue();
        int[][] x = {{1}, {2}};
        int[][] y = {{1}, {2}};
        assertThat(Arrays.equals(x, y)).isFalse();      // membandingkan referensi baris
        assertThat(Arrays.deepEquals(x, y)).isTrue();
    }

    @Test
    void binarySearchHanyaUntukArrayTerurut() {
        long[] nominal = {75_000, 10_000, 50_000, 25_000};
        Arrays.sort(nominal);
        assertThat(nominal).containsExactly(10_000, 25_000, 50_000, 75_000);
        assertThat(Arrays.binarySearch(nominal, 50_000)).isEqualTo(2);
        assertThat(Arrays.binarySearch(nominal, 30_000)).isEqualTo(-3);   // -(titik sisip) - 1
    }

    @Test
    void copyOfFillDanArraysAsList() {
        long[] asli = {1, 2, 3};
        long[] lebihPanjang = Arrays.copyOf(asli, 5);
        long[] potongan = Arrays.copyOfRange(asli, 1, 3);
        assertThat(lebihPanjang).containsExactly(1, 2, 3, 0, 0);
        assertThat(potongan).containsExactly(2, 3);

        String[] status = new String[3];
        Arrays.fill(status, "PENDING");
        List<String> tampilan = Arrays.asList(status);   // ukuran tetap, menulis tembus ke array
        tampilan.set(0, "SUKSES");
        assertThat(status[0]).isEqualTo("SUKSES");
        assertThatThrownBy(() -> tampilan.add("BARU")).isInstanceOf(UnsupportedOperationException.class);
    }
}
