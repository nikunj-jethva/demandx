package com.demandx.backend.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DemandScoreTest {

    @Test
    void noSignalsGivesZero() {
        assertThat(DemandScore.calculate(0, 0, 0, 100)).isZero();
    }

    @Test
    void reachingTheTargetInEveryPartGivesOneHundred() {
        assertThat(DemandScore.calculate(100, 100, 100, 100)).isEqualTo(100);
    }

    @Test
    void paidReservationsCountTheMost() {
        // Half of the target, paid only: 70 x 0.5 = 35
        assertThat(DemandScore.calculate(50, 0, 0, 100)).isEqualTo(35);
        // Interested alone can never go above 10
        assertThat(DemandScore.calculate(0, 0, 100, 100)).isEqualTo(10);
    }

    @Test
    void eachPartStopsGrowingAtTheTarget() {
        assertThat(DemandScore.calculate(500, 500, 500, 100)).isEqualTo(100);
    }

    @Test
    void partsAreAddedTogether() {
        // 35 (paid) + 10 (would buy) + 5 (interested) = 50
        assertThat(DemandScore.calculate(50, 50, 50, 100)).isEqualTo(50);
    }

    @Test
    void aTargetOfZeroDoesNotCrash() {
        assertThat(DemandScore.calculate(10, 10, 10, 0)).isZero();
    }

    @Test
    void fewSignalsAreOnlyAnEarlySignal() {
        assertThat(DemandScore.isEarlySignal(1, 2, 3)).isTrue();
        assertThat(DemandScore.isEarlySignal(4, 3, 3)).isFalse();
    }
}
