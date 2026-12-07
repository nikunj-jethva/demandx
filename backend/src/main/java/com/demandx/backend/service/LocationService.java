package com.demandx.backend.service;

import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReactionRepository;
import com.demandx.backend.repository.ReservationRepository;
import com.demandx.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LocationService {

    private final ProductRepository products;
    private final ReactionRepository reactions;
    private final ReservationRepository reservations;
    private final UserRepository users;

    // For one founder: for each idea, how many interested, would buy and paid signals came from each city.
    // Only counts are returned, never names or emails.
    public List<Map<String, Object>> resultsForOwner(String ownerId) {
        List<Product> mine = products.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        if (mine.isEmpty()) {
            return List.of();
        }

        List<String> ids = mine.stream().map(Product::getId).toList();
        List<Reaction> rs = reactions.findByProductIdIn(ids);
        List<Reservation> paid = reservations
                .findByProductIdInAndStatusOrderByPaidAtDesc(ids, Reservation.Status.PAID);

        // Which city does each person live in? (Only people who chose one.)
        Set<String> userIds = new HashSet<>();
        rs.forEach(r -> userIds.add(r.getUserId()));
        paid.forEach(r -> userIds.add(r.getUserId()));

        Map<String, String> cityOf = new HashMap<>();
        for (User u : users.findAllById(userIds)) {
            if (u.getCity() != null && !u.getCity().isBlank()) {
                cityOf.put(u.getId(), u.getCity());
            }
        }

        // productId -> city ("" means no city shared) -> [interested, wouldBuy, paid]
        Map<String, Map<String, long[]>> counts = new HashMap<>();
        for (Reaction r : rs) {
            long[] c = slot(counts, r.getProductId(), cityOf.getOrDefault(r.getUserId(), ""));
            if (r.getType() == ReactionType.INTEREST) {
                c[0]++;
            } else if (r.getType() == ReactionType.WOULD_BUY) {
                c[1]++;
            }
        }
        for (Reservation r : paid) {
            slot(counts, r.getProductId(), cityOf.getOrDefault(r.getUserId(), ""))[2]++;
        }

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Product p : mine) {
            Map<String, long[]> byCity = counts.getOrDefault(p.getId(), Map.of());

            // Ideas that are not live and have no activity are not interesting here
            if (p.getStatus() != ProductStatus.LIVE && byCity.isEmpty()) {
                continue;
            }

            // Paid first, then would buy, then interested, then A to Z
            List<Map.Entry<String, long[]>> entries = byCity.entrySet().stream()
                    .filter(e -> !e.getKey().isEmpty())
                    .sorted((a, b) -> {
                        int c = Long.compare(b.getValue()[2], a.getValue()[2]);
                        if (c != 0) return c;
                        c = Long.compare(b.getValue()[1], a.getValue()[1]);
                        if (c != 0) return c;
                        c = Long.compare(b.getValue()[0], a.getValue()[0]);
                        if (c != 0) return c;
                        return a.getKey().compareTo(b.getKey());
                    })
                    .toList();

            List<Map<String, Object>> cities = new ArrayList<>();
            long total = 0;
            for (Map.Entry<String, long[]> e : entries) {
                long[] v = e.getValue();
                total += v[0] + v[1] + v[2];
                cities.add(row(e.getKey(), v));
            }

            long[] none = byCity.getOrDefault("", new long[3]);
            total += none[0] + none[1] + none[2];

            Map<String, Object> noCity = new LinkedHashMap<>();
            noCity.put("interested", none[0]);
            noCity.put("wouldBuy", none[1]);
            noCity.put("paid", none[2]);

            Map<String, Object> out = new LinkedHashMap<>();
            out.put("productId", p.getId());
            out.put("productName", p.getName());
            out.put("status", p.getStatus().name());
            out.put("totalSignals", total);
            out.put("cities", cities);
            out.put("noCity", noCity);
            rows.add(out);
        }
        return rows;
    }

    private static Map<String, Object> row(String city, long[] v) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("city", city);
        m.put("interested", v[0]);
        m.put("wouldBuy", v[1]);
        m.put("paid", v[2]);
        return m;
    }

    private static long[] slot(Map<String, Map<String, long[]>> counts, String productId, String city) {
        return counts
                .computeIfAbsent(productId, k -> new HashMap<>())
                .computeIfAbsent(city, k -> new long[3]);
    }
}