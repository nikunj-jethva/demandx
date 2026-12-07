package com.demandx.backend.service;

import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReactionRepository;
import com.demandx.backend.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityService {

    private final ReservationRepository reservations;
    private final ReactionRepository reactions;
    private final ProductRepository products;

    // Everything one customer has done: paid reservations and reactions.
    public Map<String, Object> forCustomer(String userId) {
        List<Reservation> paid = reservations
                .findByUserIdAndStatusOrderByPaidAtDesc(userId, Reservation.Status.PAID);

        // Newest reaction first, so the list starts with what the customer did last
        List<Reaction> mine = new ArrayList<>(reactions.findByUserId(userId));
        mine.sort(Comparator.comparing(Reaction::getCreatedAt,
                Comparator.nullsLast(Comparator.<Instant>reverseOrder())));

        Set<String> ids = new HashSet<>();
        paid.forEach(r -> ids.add(r.getProductId()));
        mine.forEach(r -> ids.add(r.getProductId()));

        Map<String, Product> byId = products.findAllById(ids).stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

        // ---- Paid reservations ----
        List<Map<String, Object>> reservationRows = new ArrayList<>();
        double totalPaid = 0;
        for (Reservation r : paid) {
            Product p = byId.get(r.getProductId());
            if (p == null) {
                continue;
            }
            double amount = r.getAmountPaise() / 100.0;
            totalPaid += amount;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", r.getId());
            row.put("productId", p.getId());
            row.put("productName", p.getName());
            row.put("imageUrl", firstImage(p));
            row.put("amount", amount);
            row.put("paidAt", r.getPaidAt() == null ? null : r.getPaidAt().toString());
            row.put("live", p.getStatus() == ProductStatus.LIVE);
            reservationRows.add(row);
        }

        // ---- Reactions, one row per idea ----
        Map<String, Map<String, Object>> reactionRows = new LinkedHashMap<>();
        for (Reaction r : mine) {
            Product p = byId.get(r.getProductId());
            if (p == null || p.getStatus() != ProductStatus.LIVE) {
                continue;
            }
            Map<String, Object> row = reactionRows.computeIfAbsent(p.getId(), key -> {
                Map<String, Object> created = new LinkedHashMap<>();
                created.put("productId", p.getId());
                created.put("productName", p.getName());
                created.put("imageUrl", firstImage(p));
                created.put("price", p.getPrice());
                created.put("interested", false);
                created.put("wouldBuy", false);
                return created;
            });
            if (r.getType() == ReactionType.INTEREST) {
                row.put("interested", true);
            } else if (r.getType() == ReactionType.WOULD_BUY) {
                row.put("wouldBuy", true);
            }
        }

        Map<String, Object> totals = new LinkedHashMap<>();
        totals.put("paidReservations", reservationRows.size());
        totals.put("totalPaid", totalPaid);
        totals.put("ideasReacted", reactionRows.size());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totals", totals);
        result.put("reservations", reservationRows);
        result.put("reactions", new ArrayList<>(reactionRows.values()));
        return result;
    }

    private String firstImage(Product p) {
        return p.getImageUrls() == null || p.getImageUrls().isEmpty() ? null : p.getImageUrls().get(0);
    }
}