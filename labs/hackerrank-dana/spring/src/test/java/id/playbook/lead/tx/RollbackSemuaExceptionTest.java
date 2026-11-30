package id.playbook.lead.tx;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.RollbackOn;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Sejak Spring Framework 6.2: aturan rollback global untuk semua exception, termasuk checked. */
@SpringBootTest(classes = RollbackSemuaExceptionTest.Konfigurasi.class,
        properties = "spring.sql.init.schema-locations=classpath:tx/schema.sql")
class RollbackSemuaExceptionTest {

    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    @EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)
    @Import({ContohTransaksi.class, Pencatat.class})
    static class Konfigurasi {
    }

    @Autowired
    ContohTransaksi contoh;

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void checkedExceptionIkutRollback() {
        assertThatThrownBy(() -> contoh.checkedException("global")).hasMessage("checked");
        assertThat(jdbc.queryForList("SELECT isi FROM catatan", String.class)).isEmpty();
    }
}
