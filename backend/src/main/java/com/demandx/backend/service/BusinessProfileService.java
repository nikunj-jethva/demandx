package com.demandx.backend.service;

import com.demandx.backend.model.User;
import com.demandx.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BusinessProfileService {

    private final UserRepository users;

    public Map<String, Object> get(String userId) {
        return toMap(find(userId));
    }

    // Blank values are allowed and simply remove that part of the profile.
    public Map<String, Object> update(String userId, String brandName, String about, String businessCity) {
        User user = find(userId);

        String brand = cleanLine(brandName);
        if (brand != null && brand.length() < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use at least 2 characters for the brand name.");
        }

        user.setBrandName(brand);
        user.setAbout(cleanText(about));
        // Same tidy-up and checks as the customer city ("navi mumbai" becomes "Navi Mumbai")
        user.setBusinessCity(AccountService.cleanCity(businessCity));

        return toMap(users.save(user));
    }

    // One line: trim, squeeze spaces, drop hidden control characters. Null when empty.
    private static String cleanLine(String raw) {
        if (raw == null) {
            return null;
        }
        String text = raw.replaceAll("\\p{Cntrl}", " ").trim().replaceAll("\\s+", " ");
        return text.isEmpty() ? null : text;
    }

    // A short paragraph: keep line breaks, but no more than one blank line in a row.
    private static String cleanText(String raw) {
        if (raw == null) {
            return null;
        }
        String text = raw.replace("\r", "")
                .replaceAll("[\\p{Cntrl}&&[^\n]]", " ")
                .replaceAll("\n{3,}", "\n\n")
                .trim();
        return text.isEmpty() ? null : text;
    }

    private static Map<String, Object> toMap(User user) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("brandName", user.getBrandName());
        m.put("about", user.getAbout());
        m.put("businessCity", user.getBusinessCity());
        return m;
    }

    private User find(String userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }
}