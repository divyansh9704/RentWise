package com.homebase.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.crypto.encrypt.TextEncryptor;

/**
 * Provides a symmetric AES-256-GCM encryptor for partner compliance data
 * (GST/PAN). The key is derived from APP_CRYPTO_SECRET, falling back to the
 * JWT secret so local/dev environments keep working without extra setup.
 */
@Configuration
public class CryptoConfig {

    private static final String SALT_HEX = "a5b3c1d2e4f60718";

    @Bean
    public TextEncryptor gstPanEncryptor(
            @Value("${APP_CRYPTO_SECRET:${JWT_SECRET:dev-secret-must-be-at-least-32-chars-long!}}") String secret) {
        return Encryptors.delux(secret, SALT_HEX);
    }
}
