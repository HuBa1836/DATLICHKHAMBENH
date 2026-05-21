package com.example.demo.security;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;
@Component
public class JwtTokenProvider {
    // Key bí mật dùng chung cho toàn hệ thống - Bằng giữ nguyên chuỗi này nhé
    private final String JWT_SECRET_STRING = "ChuoiBiMatNayPhaiThatSuRatDaiVaPhucTapDeDamBaoAnToanChoHeThongPhongKham2026_HuuBang";
    private final Key JWT_SECRET_KEY = Keys.hmacShaKeyFor(JWT_SECRET_STRING.getBytes());
    private final long JWT_EXPIRATION = 604800000L; // Hiệu lực 7 ngày
    // Cách 1: Tạo token từ Authentication (Dùng cho logic Security chuẩn)
    public String generateToken(Authentication authentication) {
        String username = authentication.getName();
        return buildToken(username, null);
    }
    // Cách 2: Tạo token trực tiếp từ User entity (Dùng cho AuthService của Bằng)
    public String generateTokenFromUser(com.example.demo.entity.User user) {
        return buildToken(user.getUsername(), user.getRole().getName());
    }
    // Hàm dùng chung để xây dựng cấu trúc JWT
    private String buildToken(String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION);
        JwtBuilder builder = Jwts.builder()
                .setSubject(username)
                .setIssuedAt(now)
                .setExpiration(expiryDate);
        if (role != null) {
            builder.claim("role", role);
        }
        return builder.signWith(JWT_SECRET_KEY, SignatureAlgorithm.HS512).compact();
    }
    // Lấy username từ token để Filter kiểm tra
    public String getUsernameFromJWT(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(JWT_SECRET_KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }
    // Kiểm tra token có hợp lệ không
    public boolean validateToken(String authToken) {
        try {
            Jwts.parserBuilder().setSigningKey(JWT_SECRET_KEY).build().parseClaimsJws(authToken);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }
}