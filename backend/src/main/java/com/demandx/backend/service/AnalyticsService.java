package com.demandx.backend.service;

import com.demandx.backend.model.Feedback;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.repository.FeedbackRepository;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReactionRepository;
import com.demandx.backend.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final ProductRepository products;
    private final ReactionRepository reactions;
    private final FeedbackRepository feedbacks;
    private final ReservationRepository reservations;

    public Map<String, Object> overview(String ownerId) {
        List<Product> mine = products.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        List<String> ids = mine.stream().map(Product::getId).toList();

        List<Reaction> rs = ids.isEmpty() ? List.of() : reactions.findByProductIdIn(ids);
        List<Feedback> fbs = ids.isEmpty() ? List.of() : feedbacks.findByProductIdInOrderByCreatedAtDesc(ids);
        List<Reservation> paid = ids.isEmpty()
                ? List.of()
                : reservations.findByProductIdInAndStatusOrderByPaidAtDesc(ids, Reservation.Status.PAID);

        Map<String, Long> interestedBy = countBy(rs, ReactionType.INTEREST);
        Map<String, Long> wouldBuyBy = countBy(rs, ReactionType.WOULD_BUY);
        Map<String, Long> feedbackBy = fbs.stream()
                .collect(Collectors.groupingBy(Feedback::getProductId, Collectors.counting()));
        Map<String, Long> paidBy = paid.stream()
                .collect(Collectors.groupingBy(Reservation::getProductId, Collectors.counting()));

        // ---- Totals ----
        Map<String, Object> totals = new LinkedHashMap<>();
        totals.put("products", mine.size());
        totals.put("live", mine.stream().filter(p -> p.getStatus() == ProductStatus.LIVE).count());
        totals.put("pending", mine.stream().filter(p -> p.getStatus() == ProductStatus.PENDING_APPROVAL).count());
        totals.put("interested", rs.stream().filter(r -> r.getType() == ReactionType.INTEREST).count());
        totals.put("wouldBuy", rs.stream().filter(r -> r.getType() == ReactionType.WOULD_BUY).count());
        totals.put("feedback", fbs.size());
        totals.put("paidReservations", paid.size());

        // ---- Last 7 days of reactions ----
        LocalDate today = LocalDate.now(ZONE);
        List<Map<String, Object>> week = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("day", day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            point.put("interested", countOn(rs, ReactionType.INTEREST, day));
            point.put("wouldBuy", countOn(rs, ReactionType.WOULD_BUY, day));
            week.add(point);
        }

        // ---- One row per product ----
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Product p : mine) {
            long interested = interestedBy.getOrDefault(p.getId(), 0L);
            long wouldBuy = wouldBuyBy.getOrDefault(p.getId(), 0L);
            long paidCount = paidBy.getOrDefault(p.getId(), 0L);

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", p.getId());
            row.put("name", p.getName());
            row.put("category", p.getCategory());
            row.put("price", p.getPrice());
            row.put("status", p.getStatus().name());
            row.put("imageUrl", p.getImageUrls() == null || p.getImageUrls().isEmpty()
                    ? null : p.getImageUrls().get(0));
            row.put("reservationTarget", p.getReservationTarget());
            row.put("interested", interested);
            row.put("wouldBuy", wouldBuy);
            row.put("paidReservations", paidCount);
            row.put("feedback", feedbackBy.getOrDefault(p.getId(), 0L));
            row.put("demandScore", DemandScore.calculate(paidCount, wouldBuy, interested, p.getReservationTarget()));
            row.put("earlySignal", DemandScore.isEarlySignal(paidCount, wouldBuy, interested));
            rows.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totals", totals);
        result.put("week", week);
        result.put("products", rows);
        return result;
    }

    // Every comment left on this founder's products, newest first
    public List<Map<String, Object>> feedbackFeed(String ownerId) {
        List<Product> mine = products.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        if (mine.isEmpty()) {
            return List.of();
        }

        Map<String, String> names = mine.stream()
                .collect(Collectors.toMap(Product::getId, Product::getName));

        return feedbacks.findByProductIdInOrderByCreatedAtDesc(new ArrayList<>(names.keySet()))
                .stream()
                .map(f -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", f.getId());
                    item.put("productId", f.getProductId());
                    item.put("productName", names.get(f.getProductId()));
                    item.put("name", f.getUserName());
                    item.put("text", f.getText());
                    item.put("createdAt", f.getCreatedAt().toString());
                    item.put("replyText", f.getReplyText());
                    item.put("repliedAt", f.getRepliedAt() == null ? null : f.getRepliedAt().toString());
                    return item;
                })
                .toList();
    }

    private Map<String, Long> countBy(List<Reaction> rs, ReactionType type) {
        return rs.stream()
                .filter(r -> r.getType() == type)
                .collect(Collectors.groupingBy(Reaction::getProductId, Collectors.counting()));
    }

    private long countOn(List<Reaction> rs, ReactionType type, LocalDate day) {
        return rs.stream()
                .filter(r -> r.getType() == type)
                .filter(r -> r.getCreatedAt().atZone(ZONE).toLocalDate().equals(day))
                .count();
    }
}