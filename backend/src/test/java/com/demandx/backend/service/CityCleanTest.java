package com.demandx.backend.service;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CityCleanTest {

    @Test
    void tidiesCapitalsAndSpaces() {
        assertThat(AccountService.cleanCity("  navi   MUMBAI ")).isEqualTo("Navi Mumbai");
        assertThat(AccountService.cleanCity("pune")).isEqualTo("Pune");
    }

    @Test
    void blankMeansNoCity() {
        assertThat(AccountService.cleanCity(null)).isNull();
        assertThat(AccountService.cleanCity("")).isNull();
        assertThat(AccountService.cleanCity("   ")).isNull();
    }

    @Test
    void rejectsNumbersAndSymbols() {
        assertThatThrownBy(() -> AccountService.cleanCity("Mumbai123"))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> AccountService.cleanCity("<script>"))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void rejectsASingleLetter() {
        assertThatThrownBy(() -> AccountService.cleanCity("A"))
                .isInstanceOf(ResponseStatusException.class);
    }
}
