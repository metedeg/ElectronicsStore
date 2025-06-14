package com.myshop.electronicsstorebackend.service;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;
import java.io.UnsupportedEncodingException;
@Service
@RequiredArgsConstructor
public class MailService {
    private final JavaMailSender mailSender;
    public void sendVerificationEmail(String to, String token) {
        String link = "http://localhost:3000/auth/verify-email?token=" + token;
        String subject = "🔐 Verify Your MillerStore Account";
        String content = createEmailTemplate(
            "Welcome to MillerStore!",
            "Thank you for joining MillerStore. Please verify your email address to complete your registration.",
            "Verify Email Address",
            link,
            "This verification link will expire in 24 hours."
        );
        sendHtmlEmail(to, subject, content);
    }
    public void sendPasswordResetEmail(String to, String token) {
        String link = "http://localhost:3000/reset-password?token=" + token;
        String subject = "🔑 Reset Your MillerStore Password";
        String content = createEmailTemplate(
            "Password Reset Request",
            "We received a request to reset your password. Click the button below to create a new password.",
            "Reset Password",
            link,
            "This reset link will expire in 1 hour. If you didn't request this, please ignore this email."
        );
        sendHtmlEmail(to, subject, content);
    }
    public void sendSupportTicketReply(String to, String ticketSubject, String replyMessage) {
        String link = "http://localhost:3000/support";
        String subject = "💬 New Reply to Your Support Ticket";
        String content = createSupportReplyTemplate(
            "Support Team Reply",
            "You have received a new reply to your support ticket: \"" + ticketSubject + "\"",
            replyMessage,
            "View Support Ticket",
            link
        );
        sendHtmlEmail(to, subject, content);
    }
    public void sendSurveyInvitation(String to, Long orderId) {
        String link = "http://localhost:3000/survey?orderId=" + orderId;
        String subject = "⭐ How was your shopping experience?";
        String content = createEmailTemplate(
            "We'd Love Your Feedback!",
            "Thank you for your recent purchase! Your opinion matters to us. Please take a moment to share your experience.",
            "Take Survey",
            link,
            "This survey will only take 2-3 minutes to complete."
        );
        sendHtmlEmail(to, subject, content);
    }
    public void sendOrderConfirmation(String to, String orderNumber) {
        String link = "http://localhost:3000/orders";
        String subject = "✅ Order Confirmation - #" + orderNumber;
        String content = createEmailTemplate(
            "Order Confirmed!",
            "Thank you for your order! We've received your order #" + orderNumber + " and are processing it now.",
            "View Order Details",
            link,
            "You'll receive another email when your order ships."
        );
        sendHtmlEmail(to, subject, content);
    }
    private void sendHtmlEmail(String to, String subject, String content) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true);
            helper.setFrom("noreply@millerstore.com", "MillerStore");
            mailSender.send(message);
            System.out.println("✅ Email sent to " + to + " - Subject: " + subject);
        } catch (MessagingException | UnsupportedEncodingException e) {
            System.err.println("❌ Failed to send email to " + to + ": " + e.getMessage());
            throw new RuntimeException("Failed to send email", e);
        }
    }
    private String createEmailTemplate(String title, String message, String buttonText, String buttonLink, String footer) {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>%s</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; }
                    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
                    .header { background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: white; padding: 40px 20px; text-align: center; }
                    .header h1 { font-size: 28px; margin-bottom: 10px; }
                    .header .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                    .content { padding: 40px 30px; }
                    .content h2 { color: #333; margin-bottom: 20px; font-size: 24px; }
                    .content p { margin-bottom: 20px; font-size: 16px; color: #666; }
                    .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; transition: transform 0.2s; }
                    .button:hover { transform: translateY(-2px); }
                    .footer { background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef; }
                    .footer p { font-size: 14px; color: #6c757d; margin-bottom: 10px; }
                    .social-links { margin-top: 20px; }
                    .social-links a { display: inline-block; margin: 0 10px; color: #667eea; text-decoration: none; }
                    .divider { height: 1px; background: linear-gradient(to right, transparent, #e9ecef, transparent); margin: 30px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">🛒 MillerStore</div>
                        <h1>%s</h1>
                    </div>
                    <div class="content">
                        <p>%s</p>
                        <div style="text-align: center;">
                            <a href="%s" class="button">%s</a>
                        </div>
                        <div class="divider"></div>
                        <p style="font-size: 14px; color: #888;">%s</p>
                    </div>
                    <div class="footer">
                        <p><strong>MillerStore</strong> - Your trusted electronics partner</p>
                        <p>📧 support@millerstore.com | 📞 1-800-ELECTRO</p>
                        <div class="social-links">
                            <a href="#">Facebook</a> |
                            <a href="#">Twitter</a> |
                            <a href="#">Instagram</a>
                        </div>
                        <p style="margin-top: 20px; font-size: 12px;">
                            © 2024 MillerStore. All rights reserved.<br>
                            If you no longer wish to receive these emails, <a href="#" style="color: #667eea;">unsubscribe here</a>.
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(title, title, message, buttonLink, buttonText, footer);
    }
    private String createSupportReplyTemplate(String title, String message, String replyContent, String buttonText, String buttonLink) {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>%s</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; }
                    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
                    .header { background: linear-gradient(135deg, #28a745 0%%, #20c997 100%%); color: white; padding: 40px 20px; text-align: center; }
                    .header h1 { font-size: 28px; margin-bottom: 10px; }
                    .header .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                    .content { padding: 40px 30px; }
                    .content h2 { color: #333; margin-bottom: 20px; font-size: 24px; }
                    .content p { margin-bottom: 20px; font-size: 16px; color: #666; }
                    .reply-box { background-color: #f8f9fa; border-left: 4px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 4px; }
                    .reply-box h3 { color: #28a745; margin-bottom: 10px; }
                    .button { display: inline-block; background: linear-gradient(135deg, #28a745 0%%, #20c997 100%%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; transition: transform 0.2s; }
                    .button:hover { transform: translateY(-2px); }
                    .footer { background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef; }
                    .footer p { font-size: 14px; color: #6c757d; margin-bottom: 10px; }
                    .divider { height: 1px; background: linear-gradient(to right, transparent, #e9ecef, transparent); margin: 30px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">💬 MillerStore Support</div>
                        <h1>%s</h1>
                    </div>
                    <div class="content">
                        <p>%s</p>
                        <div class="reply-box">
                            <h3>Support Team Reply:</h3>
                            <p>%s</p>
                        </div>
                        <div style="text-align: center;">
                            <a href="%s" class="button">%s</a>
                        </div>
                        <div class="divider"></div>
                        <p style="font-size: 14px; color: #888;">
                            Need more help? Simply reply to your support ticket or contact us directly.
                        </p>
                    </div>
                    <div class="footer">
                        <p><strong>MillerStore Support Team</strong></p>
                        <p>📧 support@millerstore.com | 📞 1-800-ELECTRO</p>
                        <p style="margin-top: 20px; font-size: 12px;">
                            © 2024 MillerStore. All rights reserved.
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(title, title, message, replyContent, buttonLink, buttonText);
    }
    public void sendEmail(String to, String subject, String content) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, false); // Plain text email
            mailSender.send(message);
            System.out.println("✅ Plain text email sent to " + to);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }
}
