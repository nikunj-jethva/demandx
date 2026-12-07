package com.demandx.backend.service;

import org.junit.jupiter.api.Test;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

import static org.assertj.core.api.Assertions.assertThat;

class RazorpayServiceTest {

    private static final String SECRET = "test_secret_for_unit_tests";

    private final RazorpayService service = new RazorpayService("rzp_test_unit", SECRET);

    // Makes the same signature that Razorpay would send for a real payment
    private static String sign(String orderId, String paymentId) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] hash = mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(hash);
    }

    @Test
    void acceptsAGenuineSignature() throws Exception {
        String signature = sign("order_123", "pay_456");
        assertThat(service.verifySignature("order_123", "pay_456", signature)).isTrue();
    }

    @Test
    void rejectsASignatureForADifferentPayment() throws Exception {
        String signature = sign("order_123", "pay_456");
        assertThat(service.verifySignature("order_123", "pay_999", signature)).isFalse();
        assertThat(service.verifySignature("order_999", "pay_456", signature)).isFalse();
    }

    @Test
    void rejectsAMadeUpSignature() {
        assertThat(service.verifySignature("order_123", "pay_456", "not-a-real-signature")).isFalse();
    }

    @Test
    void rejectsMissingValues() {
        assertThat(service.verifySignature(null, "pay_456", "abc")).isFalse();
        assertThat(service.verifySignature("order_123", null, "abc")).isFalse();
        assertThat(service.verifySignature("order_123", "pay_456", null)).isFalse();
    }

    @Test
    void neverExposesTheSecret() {
        assertThat(service.getKeyId()).isEqualTo("rzp_test_unit");
    }
}
