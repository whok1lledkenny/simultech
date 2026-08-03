package com.simul_tech.netgenius.services;

import com.simul_tech.netgenius.exceptions.EmailSenderException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class MailSenderService {
    private final JavaMailSender javaMailSender;
    private final EmailTemplateService emailTemplateService;

    @Value("${app.public-base-url}")
    private String publicBaseUrl;

    @Value("${app.mail.from-address}")
    private String fromAddress;

    @Value("${app.mail.from-name}")
    private String fromName;

    public void sendPasswordResetEmail(String email, String token, String userName) {
        String resetLink = publicBaseUrl + "/reset-password?token=" + token;
        String subject = "РЎР±СЂРѕСЃ РїР°СЂРѕР»СЏ - NetGenius";

        MimeMessage message = buildMessage(subject, email, resetLink, userName);

        javaMailSender.send(message);
        log.info("Password reset email sent to {}", email);
    }

    public void sendCreationEmail(String email, String token, String userName) {
        String creationLink = publicBaseUrl + "/confirm-email?token=" + token;
        String subject = "РџРѕРґС‚РІРµСЂР¶РґРµРЅРёРµ СЂРµРіРёСЃС‚СЂР°С†РёРё - NetGenius";

        MimeMessage message = buildMessage(subject, email, creationLink, userName);

        javaMailSender.send(message);
        log.info("Verification email sent to {}", email);
    }

    private MimeMessage buildMessage(String subject, String email, String link, String userName) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setSubject(subject);
            helper.setFrom(fromAddress, fromName);
            helper.setTo(email);

            String emailContent;
            if (subject.equals("РџРѕРґС‚РІРµСЂР¶РґРµРЅРёРµ СЂРµРіРёСЃС‚СЂР°С†РёРё - NetGenius")) {
                emailContent = emailTemplateService.buildVerificationEmail(link, userName);
            } else {
                emailContent = emailTemplateService.buildPasswordResetEmail(link, userName);
            }

            helper.setText(emailContent, true);
            return message;
        } catch (Exception e) {
            log.error("Email delivery failed: {}", e.getMessage());
            throw new EmailSenderException("Failed to send email");
        }
    }
}
