package com.demandx.backend.service;

import com.demandx.backend.dto.ProductRequest;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.FeedbackRepository;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReactionRepository;
import com.demandx.backend.repository.ReservationRepository;
import com.demandx.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository products;
    private final UserRepository users;
    private final ReservationRepository reservations;
    private final ReactionRepository reactions;
    private final FeedbackRepository feedbacks;

    public Product create(String ownerId, ProductRequest r) {
        User owner = users.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));

        Product product = Product.builder()
                .ownerId(owner.getId())
                .ownerName(owner.getFullName())
                .name(r.name().trim())
                .category(r.category())
                .description(r.description().trim())
                .imageUrls(r.imageUrls() == null ? List.of() : r.imageUrls())
                .features(r.features().stream().map(String::trim).filter(f -> !f.isEmpty()).toList())
                .price(r.price())
                .launchDate(r.launchDate())
                .costPerUnit(r.costPerUnit())
                .moq(r.moq())
                .shelfLife(r.shelfLife())
                .fssaiStatus(r.fssaiStatus())
                .audience(r.audience().trim())
                .locations(r.locations().trim())
                .problem(r.problem().trim())
                .durationDays(r.durationDays())
                .reservationTarget(r.reservationTarget())
                .allowFeedback(r.allowFeedback())
                .askWouldBuy(r.askWouldBuy())
                // The server decides the status. The client can never publish directly.
                .status(ProductStatus.PENDING_APPROVAL)
                .createdAt(Instant.now())
                .build();

        return products.save(product);
    }

    // Edit an idea. Only ideas waiting for approval, or rejected ones, can be edited.
    // Saving sends the idea back to review.
    public Product update(String ownerId, String id, ProductRequest r) {
        Product p = ownedBy(ownerId, id);

        if (p.getStatus() != ProductStatus.PENDING_APPROVAL && p.getStatus() != ProductStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only ideas waiting for approval or rejected ideas can be edited.");
        }

        p.setName(r.name().trim());
        p.setCategory(r.category());
        p.setDescription(r.description().trim());
        if (r.imageUrls() != null) {
            p.setImageUrls(r.imageUrls());
        }
        p.setFeatures(r.features().stream().map(String::trim).filter(f -> !f.isEmpty()).toList());
        p.setPrice(r.price());
        p.setLaunchDate(r.launchDate());
        p.setCostPerUnit(r.costPerUnit());
        p.setMoq(r.moq());
        p.setShelfLife(r.shelfLife());
        p.setFssaiStatus(r.fssaiStatus());
        p.setAudience(r.audience().trim());
        p.setLocations(r.locations().trim());
        p.setProblem(r.problem().trim());
        p.setDurationDays(r.durationDays());
        p.setReservationTarget(r.reservationTarget());
        p.setAllowFeedback(r.allowFeedback());
        p.setAskWouldBuy(r.askWouldBuy());

        // Back to review, with the old rejection cleared
        p.setStatus(ProductStatus.PENDING_APPROVAL);
        p.setRejectionReason(null);
        p.setReviewedAt(null);

        return withStats(List.of(products.save(p))).get(0);
    }

    // Delete an idea. Paid reservations are real proof, so an idea that has any cannot be deleted.
    public void delete(String ownerId, String id) {
        Product p = ownedBy(ownerId, id);

        if (reservations.countByProductIdAndStatus(id, Reservation.Status.PAID) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This idea has paid reservations, so it cannot be deleted.");
        }

        reactions.deleteByProductId(id);
        feedbacks.deleteByProductId(id);
        reservations.deleteByProductId(id);
        products.delete(p);
    }

    public List<Product> mine(String ownerId) {
        return withStats(products.findByOwnerIdOrderByCreatedAtDesc(ownerId));
    }

    public List<Product> live() {
        return withStats(products.findByStatusOrderByCreatedAtDesc(ProductStatus.LIVE));
    }

    public Product getLive(String id) {
        Product p = products.findById(id)
                .filter(found -> found.getStatus() == ProductStatus.LIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        return withStats(List.of(p)).get(0);
    }

    // Finds a product that belongs to this founder. Someone else's product looks like "not found".
    private Product ownedBy(String ownerId, String id) {
        return products.findById(id)
                .filter(p -> p.getOwnerId().equals(ownerId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
    }

    // Adds the real counts and the Demand Score to each product.
    // Only PAID reservations count, never the unpaid ones.
    private List<Product> withStats(List<Product> list) {
        if (list.isEmpty()) {
            return list;
        }

        List<String> ids = list.stream().map(Product::getId).toList();
        List<Reaction> rs = reactions.findByProductIdIn(ids);

        Map<String, Long> interestedBy = countBy(rs, ReactionType.INTEREST);
        Map<String, Long> wouldBuyBy = countBy(rs, ReactionType.WOULD_BUY);

        for (Product p : list) {
            long paid = reservations.countByProductIdAndStatus(p.getId(), Reservation.Status.PAID);
            long interested = interestedBy.getOrDefault(p.getId(), 0L);
            long wouldBuy = wouldBuyBy.getOrDefault(p.getId(), 0L);

            p.setReservedCount(paid);
            p.setInterestedCount(interested);
            p.setWouldBuyCount(wouldBuy);
            p.setDemandScore(DemandScore.calculate(paid, wouldBuy, interested, p.getReservationTarget()));
            p.setEarlySignal(DemandScore.isEarlySignal(paid, wouldBuy, interested));
        }
        return list;
    }

    private Map<String, Long> countBy(List<Reaction> rs, ReactionType type) {
        return rs.stream()
                .filter(r -> r.getType() == type)
                .collect(Collectors.groupingBy(Reaction::getProductId, Collectors.counting()));
    }
}