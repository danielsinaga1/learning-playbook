package id.playbook.springai;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Endpoint MCP dan actuator tidak punya pengaman bawaan, jadi aturannya ditulis di sini. Lab memakai
 * HTTP Basic supaya mudah dicoba dengan curl; di produksi pakai bearer token (OAuth2 resource server).
 */
@Configuration
class KeamananConfig {

    @Bean
    SecurityFilterChain keamanan(HttpSecurity http) {
        return http
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/mcp").hasRole("KLIEN_MCP")
                        .requestMatchers(HttpMethod.GET, "/actuator/health").permitAll()
                        .requestMatchers("/actuator/**").hasRole("OPERASIONAL")
                        .anyRequest().hasAnyRole("NASABAH", "PEGAWAI"))
                .httpBasic(Customizer.withDefaults())
                .csrf(c -> c.disable()) // tidak ada cookie sesi; klien mengirim header Authorization sendiri
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .build();
    }

    /** Akun fiktif untuk lab. {noop} berarti password tidak di-hash; jangan ditiru di produksi. */
    @Bean
    UserDetailsService akunLab() {
        return new InMemoryUserDetailsManager(
                akun("budi", "NASABAH"),
                akun("siti", "NASABAH"),
                akun("rina", "PEGAWAI"),
                akun("aplikasi-mcp", "KLIEN_MCP"),
                akun("operasional", "OPERASIONAL"));
    }

    private static UserDetails akun(String nama, String peran) {
        return User.withUsername(nama).password("{noop}rahasia-lokal").roles(peran).build();
    }
}
