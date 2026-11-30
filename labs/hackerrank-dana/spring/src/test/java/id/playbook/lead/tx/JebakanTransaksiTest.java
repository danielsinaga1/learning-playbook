package id.playbook.lead.tx;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.UnexpectedRollbackException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Perilaku default Spring Framework 7 (lewat auto-configuration Spring Boot 4.1). */
@SpringBootTest(classes = JebakanTransaksiTest.Konfigurasi.class,
        properties = "spring.sql.init.schema-locations=classpath:tx/schema.sql")
class JebakanTransaksiTest {

    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    @Import({ContohTransaksi.class, Pencatat.class})
    static class Konfigurasi {
    }

    @Autowired
    ContohTransaksi contoh;

    @Autowired
    JdbcTemplate jdbc;

    @BeforeEach
    void kosongkan() {
        jdbc.update("DELETE FROM catatan");
        jdbc.update("DELETE FROM audit");
    }

    private List<String> isi(String tabel) {
        return jdbc.queryForList("SELECT isi FROM " + tabel, String.class);
    }

    @Test
    void selfInvocationTidakMembukaTransaksi() {
        assertThat(contoh.dalam()).isTrue();        // dipanggil dari luar: lewat proxy
        assertThat(contoh.lewatThis()).isFalse();   // this.dalam(): proxy dilewati
    }

    @Test
    void checkedExceptionTetapCommitSecaraDefault() {
        assertThatThrownBy(() -> contoh.checkedException("checked")).hasMessage("checked");
        assertThat(isi("catatan")).containsExactly("checked");
    }

    @Test
    void rollbackForMembuatCheckedExceptionRollback() {
        assertThatThrownBy(() -> contoh.checkedDenganRollbackFor("rollback-for")).hasMessage("checked");
        assertThat(isi("catatan")).isEmpty();
    }

    @Test
    void exceptionDalamYangDitelanTetapMembatalkanSemuanya() {
        assertThatThrownBy(() -> contoh.telanExceptionDalam("telan"))
                .isInstanceOf(UnexpectedRollbackException.class);
        assertThat(isi("catatan")).isEmpty();       // baris "telan" milik transaksi luar juga hilang
    }

    @Test
    void requiresNewTetapTersimpanWalauLuarRollback() {
        assertThatThrownBy(() -> contoh.gagalSetelahAudit("audit-1"))
                .isInstanceOf(IllegalStateException.class);
        assertThat(isi("catatan")).isEmpty();
        assertThat(isi("audit")).containsExactly("audit-1");
    }
}
