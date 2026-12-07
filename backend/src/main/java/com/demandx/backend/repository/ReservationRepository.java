package com.demandx.backend.repository;

import com.demandx.backend.model.Reservation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends MongoRepository<Reservation, String> {

    Optional<Reservation> findByRazorpayOrderId(String razorpayOrderId);

    long countByProductIdAndStatus(String productId, Reservation.Status status);

    boolean existsByProductIdAndUserIdAndStatus(String productId, String userId, Reservation.Status status);

    List<Reservation> findByProductIdAndStatus(String productId, Reservation.Status status);

    List<Reservation> findByUserIdOrderByCreatedAtDesc(String userId);

    // A customer's own paid reservations, newest first
    List<Reservation> findByUserIdAndStatusOrderByPaidAtDesc(String userId, Reservation.Status status);

    // All paid reservations for a group of products, newest first
    List<Reservation> findByProductIdInAndStatusOrderByPaidAtDesc(List<String> productIds, Reservation.Status status);

    void deleteByProductId(String productId);
}