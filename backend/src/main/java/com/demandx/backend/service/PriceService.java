package com.demandx.backend.service;

import com.demandx.backend.model.PriceVote;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.repository.PriceVoteRepository;
import com.demandx.backend.repository.ProductRepository;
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
public class PriceService {

    private final PriceVoteRepository votes;
    private final ProductRepository products;

    private static String voteId(String productId, String userId) {
        return productId + "_" + userId;
    }

    private static boolean same(double a, double b) {
        return Math.abs(a - b) < 0.005;
    }

    // Which price did this person vote for? "price" is null if they have not voted.
    public Map<String, Object> mine(String userId, String productId) {
        Double price = votes.findById(voteId(productId, userId))
                .map(PriceVote::getPrice)
                .orElse(null);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("price", price);
        return result;
    }

    // Vote for one of the prices the founder is testing. Voting again changes the vote.
    public void vote(String userId, String productId, double price) {
        Product p = products.findById(productId)
                .filter(found -> found.getStatus() == ProductStatus.LIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));

        if (p.getOwnerId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot vote on your own product.");
        }

        List<Double> options = p.getPriceOptions() == null ? List.of() : p.getPriceOptions();

        // Only the founder's real options are accepted. We save the founder's own number, never the browser's.
        double chosen = options.stream()
                .filter(option -> same(option, price))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "That price is not one of the options."));

        votes.save(PriceVote.builder()
                .id(voteId(productId, userId))
                .productId(productId)
                .userId(userId)
                .price(chosen)
                .createdAt(Instant.now())
                .build());
    }

    public void remove(String userId, String productId) {
        votes.deleteById(voteId(productId, userId));
    }

    // For founders: the vote counts for every idea that has price options.
    public List<Map<String, Object>> resultsForOwner(String ownerId) {
        List<Product> tested = products.findByOwnerIdOrderByCreatedAtDesc(ownerId).stream()
                .filter(p -> p.getPriceOptions() != null && !p.getPriceOptions().isEmpty())
                .toList();

        if (tested.isEmpty()) {
            return List.of();
        }

        List<String> ids = tested.stream().map(Product::getId).toList();
        Map<String, List<PriceVote>> byProduct = votes.findByProductIdIn(ids).stream()
                .collect(Collectors.groupingBy(PriceVote::getProductId));

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Product p : tested) {
            List<PriceVote> mine = byProduct.getOrDefault(p.getId(), List.of());
            long total = mine.size();

            List<Map<String, Object>> options = new ArrayList<>();
            long best = 0;
            for (double option : p.getPriceOptions()) {
                long count = mine.stream().filter(v -> same(v.getPrice(), option)).count();
                best = Math.max(best, count);

                Map<String, Object> o = new LinkedHashMap<>();
                o.put("price", option);
                o.put("votes", count);
                o.put("percent", total == 0 ? 0 : Math.round(count * 100.0 / total));
                options.add(o);
            }

            // A leader only exists if one price is clearly ahead. A tie has no leader.
            Double leading = null;
            if (best > 0) {
                final long top = best;
                List<Map<String, Object>> leaders = options.stream()
                        .filter(o -> ((Long) o.get("votes")) == top)
                        .toList();
                if (leaders.size() == 1) {
                    leading = (Double) leaders.get(0).get("price");
                }
            }

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("productId", p.getId());
            row.put("productName", p.getName());
            row.put("status", p.getStatus().name());
            row.put("imageUrl", p.getImageUrls() == null || p.getImageUrls().isEmpty()
                    ? null : p.getImageUrls().get(0));
            row.put("currentPrice", p.getPrice());
            row.put("totalVotes", total);
            row.put("options", options);
            row.put("leadingPrice", leading);
            rows.add(row);
        }
        return rows;
    }
}