package com.demandx.backend.service;

import com.demandx.backend.dto.AuthResponse;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.Reservation;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.ProductRepository;
import com.demandx.backend.repository.ReservationRepository;
import com.demandx.backend.repository.UserRepository;
import com.demandx.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository users;
    private final ProductRepository products;
    private final ReservationRepository reservations;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    // Change the display name. Returns the same shape as login, so the website can refresh itself.
    public AuthResponse updateName(String userId, String fullName) {
        User user = find(userId);
        String name = fullName.trim();
        user.setFullName(name);
        users.save(user);

        // The name is also copied onto this person's products and reservations, so keep those in step
        List<Product> mine = products.findByOwnerIdOrderByCreatedAtDesc(userId);
        mine.forEach(p -> p.setOwnerName(name));
        products.saveAll(mine);

        List<Reservation> paid = reservations.findByUserIdOrderByCreatedAtDesc(userId);
        paid.forEach(r -> r.setUserName(name));
        reservations.saveAll(paid);

        String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }

    public void changePassword(String userId, String currentPassword, String newPassword) {
        User user = find(userId);

        // 400, not 401: the person IS logged in, they just typed the wrong current password
        if (!encoder.matches(currentPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your current password is incorrect.");
        }
        if (encoder.matches(newPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Your new password must be different from the current one.");
        }

        user.setPasswordHash(encoder.encode(newPassword));
        users.save(user);
    }

    // The city this person chose. Null if they have not chosen one.
    public String getCity(String userId) {
        return find(userId).getCity();
    }

    // Save the city. A blank value removes it. Returns the tidied-up city.
    public String setCity(String userId, String rawCity) {
        User user = find(userId);
        String city = cleanCity(rawCity);
        user.setCity(city);
        users.save(user);
        return city;
    }

    // "  navi   MUMBAI " becomes "Navi Mumbai". Letters, spaces, dots, apostrophes and hyphens only.
    static String cleanCity(String raw) {
        if (raw == null) {
            return null;
        }
        String text = raw.trim().replaceAll("\\s+", " ");
        if (text.isEmpty()) {
            return null;
        }
        if (!text.matches("[\\p{L} .'-]{2,60}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Use letters only for the city, for example Mumbai.");
        }

        StringBuilder out = new StringBuilder();
        for (String word : text.split(" ")) {
            if (word.isEmpty()) {
                continue;
            }
            if (out.length() > 0) {
                out.append(' ');
            }
            out.append(word.substring(0, 1).toUpperCase(Locale.ROOT))
                    .append(word.substring(1).toLowerCase(Locale.ROOT));
        }
        return out.toString();
    }

    private User find(String userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }
}