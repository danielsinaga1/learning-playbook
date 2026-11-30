package id.playbook.hackerrank.data;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Jawaban soal SQL di Section Data, dibuktikan di database sungguhan (H2). */
class SqlSemantikTest {

    private static Connection c;

    @BeforeAll
    static void siapkan() throws SQLException {
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:sql" + System.nanoTime() + ";DB_CLOSE_DELAY=-1");
        c = ds.getConnection();
        try (Statement st = c.createStatement()) {
            st.execute("CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(50))");
            st.execute("CREATE INDEX idx_name ON users(name)");
            st.execute("INSERT INTO users VALUES (1, 'ani'), (2, 'budi'), (3, 'cici'), (4, 'dodi')");
            st.execute("CREATE TABLE transactions (id INT PRIMARY KEY, user_id INT, amount BIGINT,"
                    + " status VARCHAR(10), created_at DATE)");
            st.execute("CREATE INDEX idx_user_created ON transactions(user_id, created_at)");
            st.execute("""
                    INSERT INTO transactions VALUES
                      (1, 1,    800000,  'SUCCESS', DATE '2026-01-05'),
                      (2, 1,    400000,  'SUCCESS', DATE '2026-01-20'),
                      (3, 1,    900000,  'FAILED',  DATE '2026-02-01'),
                      (4, 2,    300000,  'SUCCESS', DATE '2026-01-07'),
                      (5, 2,    300000,  'SUCCESS', DATE '2026-02-10'),
                      (6, 2,    500000,  'SUCCESS', DATE '2026-03-01'),
                      (7, 3,    2000000, 'FAILED',  DATE '2026-01-15'),
                      (8, NULL, 100000,  'SUCCESS', DATE '2026-01-16'),
                      (9, 3,    150000,  NULL,      DATE '2026-02-02')
                    """);
        }
    }

    @AfterAll
    static void tutup() throws SQLException {
        c.close();
    }

    @Test
    void whereMenyaringBarisHavingMenyaringHasilAgregat() throws SQLException {
        assertThat(kolom("SELECT user_id FROM transactions WHERE status = 'SUCCESS'"
                + " GROUP BY user_id HAVING SUM(amount) > 1000000 ORDER BY user_id")).containsExactly("1", "2");
        // tanpa filter status, transaksi FAILED ikut terhitung dan user 3 lolos
        assertThat(kolom("SELECT user_id FROM transactions GROUP BY user_id"
                + " HAVING SUM(amount) > 1000000 ORDER BY user_id")).containsExactly("1", "2", "3");
        assertThatThrownBy(() -> kolom("SELECT user_id FROM transactions WHERE SUM(amount) > 1000000 GROUP BY user_id"))
                .isInstanceOf(SQLException.class);
    }

    @Test
    void aliasSelectTidakDikenalDiWhere() {
        assertThatThrownBy(() -> kolom("SELECT amount * 2 AS dobel FROM transactions WHERE dobel > 100"))
                .isInstanceOf(SQLException.class);
    }

    @Test
    void notInDenganNullTidakMengembalikanBarisApaPun() throws SQLException {
        assertThat(kolom("SELECT id FROM users WHERE id NOT IN (SELECT user_id FROM transactions)")).isEmpty();
        assertThat(kolom("SELECT id FROM users u WHERE NOT EXISTS"
                + " (SELECT 1 FROM transactions t WHERE t.user_id = u.id)")).containsExactly("4");
        assertThat(kolom("SELECT u.id FROM users u LEFT JOIN transactions t ON t.user_id = u.id"
                + " WHERE t.id IS NULL")).containsExactly("4");
    }

    @Test
    void countBintangVsCountKolom() throws SQLException {
        assertThat(kolom("SELECT COUNT(*) || ',' || COUNT(user_id) || ',' || COUNT(DISTINCT user_id) || ','"
                + " || COUNT(status) FROM transactions")).containsExactly("9,8,3,8");
    }

    @Test
    void perbandinganDenganNullBukanTrue() throws SQLException {
        // status NULL (id 9) tidak ikut: NULL <> 'SUCCESS' bernilai UNKNOWN, bukan TRUE
        assertThat(kolom("SELECT id FROM transactions WHERE status <> 'SUCCESS' ORDER BY id")).containsExactly("3", "7");
        assertThat(kolom("SELECT id FROM transactions WHERE status IS DISTINCT FROM 'SUCCESS' ORDER BY id"))
                .containsExactly("3", "7", "9");
    }

    @Test
    void filterTabelKananDiWhereMengubahLeftJoinMenjadiInnerJoin() throws SQLException {
        assertThat(kolom("SELECT u.name || ':' || COUNT(t.id) FROM users u LEFT JOIN transactions t"
                + " ON t.user_id = u.id AND t.status = 'SUCCESS' GROUP BY u.name ORDER BY u.name"))
                .containsExactly("ani:2", "budi:3", "cici:0", "dodi:0");
        assertThat(kolom("SELECT u.name || ':' || COUNT(t.id) FROM users u LEFT JOIN transactions t"
                + " ON t.user_id = u.id WHERE t.status = 'SUCCESS' GROUP BY u.name ORDER BY u.name"))
                .containsExactly("ani:2", "budi:3");
    }

    @Test
    void rowNumberRankDenseRankSaatNilaiSeri() throws SQLException {
        String sql = "SELECT amount || ':' || ROW_NUMBER() OVER (ORDER BY amount DESC, id) || ':'"
                + " || RANK() OVER (ORDER BY amount DESC) || ':' || DENSE_RANK() OVER (ORDER BY amount DESC)"
                + " FROM transactions WHERE status = 'SUCCESS' ORDER BY amount DESC, id";
        assertThat(kolom(sql)).containsExactly(
                "800000:1:1:1", "500000:2:2:2", "400000:3:3:3", "300000:4:4:4", "300000:5:4:4", "100000:6:6:5");
    }

    @Test
    void runningTotalDanLag() throws SQLException {
        assertThat(kolom("SELECT user_id || ':' || SUM(amount) OVER (PARTITION BY user_id ORDER BY created_at)"
                + " FROM transactions WHERE status = 'SUCCESS' AND user_id IS NOT NULL ORDER BY user_id, created_at"))
                .containsExactly("1:800000", "1:1200000", "2:300000", "2:600000", "2:1100000");
        assertThat(kolom("SELECT COALESCE(CAST(amount - LAG(amount) OVER (ORDER BY created_at) AS VARCHAR), '-')"
                + " FROM transactions WHERE user_id = 2 ORDER BY created_at"))
                .containsExactly("-", "0", "200000");
    }

    @Test
    void frameDefaultRangeMemberiNilaiSamaUntukBarisSeri() throws SQLException {
        // dua transaksi 300000 (id 4 dan 5) adalah "peer" pada ORDER BY amount
        assertThat(kolom("SELECT id || ':' || SUM(amount) OVER (ORDER BY amount)"
                + " FROM transactions WHERE status = 'SUCCESS' ORDER BY amount, id"))
                .containsExactly("8:100000", "4:700000", "5:700000", "2:1100000", "6:1600000", "1:2400000");
        assertThat(kolom("SELECT id || ':' || SUM(amount) OVER (ORDER BY amount, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)"
                + " FROM transactions WHERE status = 'SUCCESS' ORDER BY amount, id"))
                .containsExactly("8:100000", "4:400000", "5:700000", "2:1100000", "6:1600000", "1:2400000");
    }

    @Test
    void topSatuPerGrupDenganRowNumber() throws SQLException {
        assertThat(kolom("SELECT id FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY amount DESC) rn"
                + " FROM transactions WHERE status = 'SUCCESS' AND user_id IS NOT NULL) x WHERE rn = 1 ORDER BY id"))
                .containsExactly("1", "6");
    }

    @Test
    void indexKompositMengikutiLeftmostPrefix() throws SQLException {
        assertThat(rencana("SELECT * FROM transactions WHERE user_id = 1")).contains("IDX_USER_CREATED");
        assertThat(rencana("SELECT * FROM transactions WHERE user_id = 1 AND created_at > DATE '2026-01-10'"))
                .contains("IDX_USER_CREATED");
        assertThat(rencana("SELECT * FROM transactions WHERE created_at > DATE '2026-01-10'"))
                .doesNotContain("IDX_USER_CREATED").contains("tableScan");
    }

    @Test
    void kolomDibungkusEkspresiAtauLikeDiAwaliWildcardTidakMemakaiIndex() throws SQLException {
        assertThat(rencana("SELECT * FROM transactions WHERE user_id + 0 = 1")).contains("tableScan");
        assertThat(rencana("SELECT * FROM users WHERE name LIKE 'an%'")).contains("IDX_NAME");
        assertThat(rencana("SELECT * FROM users WHERE name LIKE '%ni'")).doesNotContain("IDX_NAME: NAME");
    }

    private static List<String> kolom(String sql) throws SQLException {
        List<String> hasil = new ArrayList<>();
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) hasil.add(rs.getString(1));
        }
        return hasil;
    }

    private static String rencana(String sql) throws SQLException {
        return String.join("\n", kolom("EXPLAIN " + sql));
    }
}
