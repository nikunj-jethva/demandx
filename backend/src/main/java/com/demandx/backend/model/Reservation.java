package com.demandx.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reservations")
public class Reservation {

    public enum Status {
        CREATED,   // payment order made, customer has not paid yet
        PAID       // payment verified by our server
    }

    @Id
    private String id;

    @Indexed
    private String productId;

    @Indexed
    private String userId;
    private String userName;

    // Amount in paise (Razorpay uses paise: 99 rupees = 9900 paise)
    private long amountPaise;

    @Indexed(unique = true)
    private String razorpayOrderId;
    private String razorpayPaymentId;

    private Status status;
    private Instant createdAt;
    private Instant paidAt;
}