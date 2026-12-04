package com.demandx.backend.service;

/**
 * Demand Score (0-100). Each part is compared with the founder's reservation target
 * and stops growing once the target is reached.
 *
 *   Paid reservations  -> up to 70 points (real money, confirmed demand)
 *   "I would buy"      -> up to 20 points (stated intent only)
 *   Interested         -> up to 10 points (casual interest)
 */
public final class DemandScore {

    public static final int PAID_POINTS = 70;
    public static final int WOULD_BUY_POINTS = 20;
    public static final int INTERESTED_POINTS = 10;

    // Fewer total signals than this is only an "early signal", not proof.
    public static final int EARLY_SIGNAL_BELOW = 10;

    private DemandScore() {
    }

    public static int calculate(long paid, long wouldBuy, long interested, int target) {
        if (target <= 0) {
            return 0;
        }
        double score = PAID_POINTS * part(paid, target)
                + WOULD_BUY_POINTS * part(wouldBuy, target)
                + INTERESTED_POINTS * part(interested, target);
        return (int) Math.round(score);
    }

    public static boolean isEarlySignal(long paid, long wouldBuy, long interested) {
        return paid + wouldBuy + interested < EARLY_SIGNAL_BELOW;
    }

    // A number between 0 and 1: how close we are to the target.
    private static double part(long count, int target) {
        return Math.min(1.0, (double) count / target);
    }
}