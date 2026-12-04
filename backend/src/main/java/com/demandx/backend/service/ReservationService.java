package com.demandx.backend.service;

import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReservationRepository;
import com.demandx.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservations;
    private final ProductRepository products;
    private final UserRepository users;
    private final RazorpayService razorpay;

    // Step 1: the customer clicks Reserve. We make a payment order.
    public Map<String, Object> createOrder(String userId, String productId) {
        Product product = products.findById(productId)
                .filter(p -> p.getStatus() == ProductStatus.LIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));

        if (product.getOwnerId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot reserve your own product.");
        }
        if (reservations.existsByProductIdAndUserIdAndStatus(productId, userId, Reservation.Status.PAID)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already reserved this product.");
        }

        User user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));

        // The price always comes from our database, never from the browser.
        long amountPaise = Math.round(product.getPrice() * 100);

        String orderId = razorpay.createOrder(amountPaise, "dx_" + System.currentTimeMillis());

        reservations.save(Reservation.builder()
                .productId(productId)
                .userId(userId)
                .userName(user.getFullName())
                .amountPaise(amountPaise)
                .razorpayOrderId(orderId)
                .status(Reservation.Status.CREATED)
                .createdAt(Instant.now())
                .build());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("keyId", razorpay.getKeyId());
        result.put("orderId", orderId);
        result.put("amount", amountPaise);
        result.put("currency", "INR");
        result.put("productName", product.getName());
        return result;
    }

    // Step 2: the customer paid. We check the signature before believing it.
    public Map<String, Object> verify(String userId, String orderId, String paymentId, String signature) {
        Reservation r = reservations.findByRazorpayOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found."));

        if (!r.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This reservation is not yours.");
        }

        if (r.getStatus() != Reservation.Status.PAID) {
            if (!razorpay.verifySignature(orderId, paymentId, signature)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment could not be verified.");
            }
            r.setStatus(Reservation.Status.PAID);
            r.setRazorpayPaymentId(paymentId);
            r.setPaidAt(Instant.now());
            reservations.save(r);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("status", r.getStatus().name());
        result.put("productId", r.getProductId());
        return result;
    }

    // Real count of confirmed demand for one product.
    public long paidCount(String productId) {
        return reservations.countByProductIdAndStatus(productId, Reservation.Status.PAID);
    }

    // Has this customer already reserved this product?
    public boolean hasReserved(String userId, String productId) {
        return reservations.existsByProductIdAndUserIdAndStatus(productId, userId, Reservation.Status.PAID);
    }

    // Every PAID reservation on this founder's products, newest first.
    // Only the customer's name is shared, never email or phone.
    public List<Map<String, Object>> forOwner(String ownerId) {
        List<Product> mine = products.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        if (mine.isEmpty()) {
            return List.of();
        }

        Map<String, String> names = mine.stream()
                .collect(Collectors.toMap(Product::getId, Product::getName));

        return reservations
                .findByProductIdInAndStatusOrderByPaidAtDesc(new ArrayList<>(names.keySet()), Reservation.Status.PAID)
                .stream()
                .map(r -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", r.getId());
                    item.put("productId", r.getProductId());
                    item.put("productName", names.get(r.getProductId()));
                    item.put("customerName", r.getUserName());
                    item.put("amount", r.getAmountPaise() / 100.0);
                    item.put("paidAt", r.getPaidAt() == null ? null : r.getPaidAt().toString());
                    return item;
                })
                .toList();
    }
}