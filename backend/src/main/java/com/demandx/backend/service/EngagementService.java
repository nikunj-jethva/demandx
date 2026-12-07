package com.demandx.backend.service;

import com.demandx.backend.model.Feedback;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.FeedbackRepository;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReactionRepository;
import com.demandx.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EngagementService {

    private final ProductService productService;
    private final ProductRepository products;
    private final ReactionRepository reactions;
    private final FeedbackRepository feedbacks;
    private final UserRepository users;

    // ---------- Counts (public) ----------

    public Map<String, Long> stats(String productId) {
        productService.getLive(productId);
        return Map.of(
                "interested", reactions.countByProductIdAndType(productId, ReactionType.INTEREST),
                "wouldBuy", reactions.countByProductIdAndType(productId, ReactionType.WOULD_BUY),
                "feedback", feedbacks.countByProductId(productId));
    }

    // ---------- Reactions (logged in) ----------

    public List<String> mine(String userId, String productId) {
        return reactions.findByUserIdAndProductId(userId, productId).stream()
                .map(r -> r.getType().name())
                .toList();
    }

    public void add(String userId, String productId, ReactionType type) {
        Product p = productService.getLive(productId);

        if (p.getOwnerId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can't react to your own product.");
        }
        if (type == ReactionType.WOULD_BUY && !p.isAskWouldBuy()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The founder turned this option off.");
        }

        String id = Reaction.idFor(userId, productId, type);
        if (!reactions.existsById(id)) {
            reactions.save(Reaction.builder()
                    .id(id)
                    .userId(userId)
                    .productId(productId)
                    .type(type)
                    .createdAt(Instant.now())
                    .build());
        }
    }

    public void remove(String userId, String productId, ReactionType type) {
        reactions.deleteById(Reaction.idFor(userId, productId, type));
    }

    // ---------- Feedback ----------

    // viewerId is null for visitors who are not logged in
    public List<Map<String, Object>> feedback(String productId, String viewerId, boolean viewerIsAdmin) {
        productService.getLive(productId);
        return feedbacks.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(f -> view(f, viewerId, viewerIsAdmin))
                .toList();
    }

    public Map<String, Object> addFeedback(String userId, String productId, String text) {
        Product p = productService.getLive(productId);
        if (!p.isAllowFeedback()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback is turned off for this product.");
        }

        User user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));

        Feedback saved = feedbacks.save(Feedback.builder()
                .productId(productId)
                .userId(userId)
                .userName(user.getFullName())
                .text(text.trim())
                .createdAt(Instant.now())
                .build());
        return view(saved, userId, false);
    }

    // The author can delete their own comment. An admin can delete any comment.
    public void deleteFeedback(String userId, boolean admin, String feedbackId) {
        Feedback f = feedbacks.findById(feedbackId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found."));
        if (!admin && !f.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own comments.");
        }
        feedbacks.delete(f);
    }

    // ---------- Founder replies ----------

    public Map<String, Object> reply(String ownerId, String feedbackId, String text) {
        Feedback f = ownedFeedback(ownerId, feedbackId);
        f.setReplyText(text.trim());
        f.setRepliedAt(Instant.now());
        return replyView(feedbacks.save(f));
    }

    public Map<String, Object> removeReply(String ownerId, String feedbackId) {
        Feedback f = ownedFeedback(ownerId, feedbackId);
        f.setReplyText(null);
        f.setRepliedAt(null);
        return replyView(feedbacks.save(f));
    }

    // Only the owner of the product can reply to comments on it
    private Feedback ownedFeedback(String ownerId, String feedbackId) {
        Feedback f = feedbacks.findById(feedbackId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found."));
        Product p = products.findById(f.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        if (!p.getOwnerId().equals(ownerId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only reply on your own products.");
        }
        return f;
    }

    private Map<String, Object> replyView(Feedback f) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("replyText", f.getReplyText());
        m.put("repliedAt", f.getRepliedAt() == null ? null : f.getRepliedAt().toString());
        return m;
    }

    // Public view of a comment. It never exposes the author's user id.
    private Map<String, Object> view(Feedback f, String viewerId, boolean viewerIsAdmin) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", f.getId());
        m.put("name", f.getUserName());
        m.put("text", f.getText());
        m.put("createdAt", f.getCreatedAt().toString());
        m.put("replyText", f.getReplyText());
        m.put("repliedAt", f.getRepliedAt() == null ? null : f.getRepliedAt().toString());
        m.put("canDelete", viewerIsAdmin || (viewerId != null && viewerId.equals(f.getUserId())));
        return m;
    }
}