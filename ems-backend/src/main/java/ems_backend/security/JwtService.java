package ems_backend.security;

import ems_backend.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class JwtService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final Base64.Encoder BASE64_URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder BASE64_URL_DECODER = Base64.getUrlDecoder();

    private final ObjectMapper objectMapper;
    private final byte[] secretKeyBytes;
    private final long expirationMs;

    public JwtService(
            ObjectMapper objectMapper,
            @Value("${app.jwt.secret:ems-default-jwt-secret-key-please-change-in-prod-2026}") String secret,
            @Value("${app.jwt.expiration-ms:86400000}") long expirationMs) {
        this.objectMapper = objectMapper;
        this.secretKeyBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        long nowSeconds = Instant.now().getEpochSecond();
        long expSeconds = nowSeconds + (expirationMs / 1000L);

        Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sub", user.getUsername());
        payload.put("role", user.getRole().name());
        payload.put("iat", nowSeconds);
        payload.put("exp", expSeconds);

        String encodedHeader = encodeJson(header);
        String encodedPayload = encodeJson(payload);
        String signingInput = encodedHeader + "." + encodedPayload;
        String signature = sign(signingInput);
        return signingInput + "." + signature;
    }

    public String extractUsername(String token) {
        Map<String, Object> claims = parseAndVerifyClaims(token);
        Object sub = claims.get("sub");
        return sub != null ? sub.toString() : null;
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        try {
            Map<String, Object> claims = parseAndVerifyClaims(token);
            String username = claims.get("sub") != null ? claims.get("sub").toString() : null;
            Number exp = (Number) claims.get("exp");
            if (username == null || exp == null) {
                return false;
            }
            boolean notExpired = Instant.now().getEpochSecond() < exp.longValue();
            return notExpired && username.equalsIgnoreCase(userDetails.getUsername());
        } catch (Exception ex) {
            return false;
        }
    }

    private Map<String, Object> parseAndVerifyClaims(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("Empty JWT token");
        }
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            throw new IllegalArgumentException("Invalid JWT structure");
        }

        String signingInput = parts[0] + "." + parts[1];
        String expectedSignature = sign(signingInput);
        if (!MessageDigest.isEqual(
                expectedSignature.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalArgumentException("Invalid JWT signature");
        }

        byte[] payloadBytes = BASE64_URL_DECODER.decode(parts[1]);
        return objectMapper.readValue(payloadBytes, new TypeReference<>() {});
    }

    private String encodeJson(Map<String, Object> data) {
        byte[] jsonBytes = objectMapper.writeValueAsBytes(data);
        return BASE64_URL_ENCODER.encodeToString(jsonBytes);
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            SecretKeySpec keySpec = new SecretKeySpec(secretKeyBytes, HMAC_ALGORITHM);
            mac.init(keySpec);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return BASE64_URL_ENCODER.encodeToString(rawHmac);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign JWT token", ex);
        }
    }
}
