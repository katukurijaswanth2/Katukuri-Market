package com.Ecommerce.EcommerceBackend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderItemResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderResponse;
import com.Ecommerce.EcommerceBackend.Entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.web.util.HtmlUtils;
import java.time.format.DateTimeFormatter;
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    // Where the "Start Shopping" button and the shop link should take the user.
    // Set app.frontend-url in application.properties (e.g. your Vercel / production URL).
    @Value("${app.frontend-url:https://jaswanthkatukuri4.vercel.app}")
    private String frontendUrl;

    private static final String GITHUB    = "https://github.com/katukurijaswanth2";
    private static final String LINKEDIN  = "https://www.linkedin.com/in/jaswanth-katukuri-a00a87307/";
    private static final String PORTFOLIO = "https://jaswanthkatukuri4.vercel.app/";
    private static final String SUPPORT   = "katukurijaswanth2@gmail.com";
    @Value("${admin.email}")
    private String adminEmail;
    public void sendOtp(String to, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject("Your Katukuri Mart verification code");
            helper.setText(buildPlainText(otp), buildHtml(to, otp)); // plain-text fallback + HTML

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new IllegalStateException("Failed to send OTP email to " + to, e);
        }
    }

    private String buildPlainText(String otp) {
        return "Welcome to Katukuri Mart!\n\n"
                + "Your OTP is: " + otp + "\n"
                + "It is valid for 5 minutes. Do not share it with anyone.\n\n"
                + "Start shopping: " + frontendUrl + "\n"
                + "Support: " + SUPPORT + "\n"
                + "GitHub: " + GITHUB + "\n"
                + "LinkedIn: " + LINKEDIN + "\n"
                + "Portfolio: " + PORTFOLIO + "\n";
    }

    private String buildHtml(String email, String otp) {
        String html = """
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"
             style="max-width:560px;width:100%;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#333333;">

        <!-- Heading -->
        <tr>
          <td style="padding-bottom:20px;font-size:32px;line-height:40px;color:#222222;">
            Welcome to Katukuri Mart
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:28px;font-size:14px;line-height:22px;color:#444444;">
            Thanks for signing up! Use the verification code below to confirm your
            email address and start ordering from Katukuri Mart. Please keep this email
            so you can refer to it later.
          </td>
        </tr>

        <!-- Shop link -->
        <tr>
          <td style="padding-bottom:6px;font-size:11px;letter-spacing:1px;font-weight:bold;color:#222222;">
            YOUR STORE:
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:24px;font-size:14px;">
            <a href="{{FRONTEND}}" style="color:#222222;font-weight:bold;">{{FRONTEND}}</a>
          </td>
        </tr>

        <!-- Login email -->
        <tr>
          <td style="padding-bottom:6px;font-size:11px;letter-spacing:1px;font-weight:bold;color:#222222;">
            YOUR LOGIN EMAIL ADDRESS:
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:24px;font-size:14px;color:#444444;">{{EMAIL}}</td>
        </tr>

        <!-- OTP -->
        <tr>
          <td style="padding-bottom:6px;font-size:11px;letter-spacing:1px;font-weight:bold;color:#222222;">
            YOUR VERIFICATION CODE:
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:8px;font-size:34px;letter-spacing:10px;font-weight:bold;color:#222222;">
            {{OTP}}
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:36px;font-size:13px;color:#777777;">
            This code is valid for 5 minutes. Do not share it with anyone.
          </td>
        </tr>

        <!-- Ready to shop -->
        <tr>
          <td style="padding-bottom:14px;font-size:24px;line-height:32px;color:#222222;">
            Ready to start shopping?
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:20px;font-size:14px;line-height:22px;color:#444444;">
            Once you're verified, you can browse thousands of products, add them to your
            cart and place your order in just a few clicks.
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:40px;">
            <a href="{{FRONTEND}}"
               style="display:inline-block;background-color:#4d4d4d;color:#ffffff;text-decoration:none;
                      font-size:11px;font-weight:bold;letter-spacing:1px;padding:14px 32px;">
              START SHOPPING
            </a>
          </td>
        </tr>

        <!-- Help -->
        <tr>
          <td style="padding-bottom:14px;font-size:24px;line-height:32px;color:#222222;">
            We're here to help
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:44px;font-size:14px;line-height:22px;color:#444444;">
            Have a question about your account or an order? Write to us at
            <a href="mailto:{{SUPPORT}}" style="color:#222222;font-weight:bold;">{{SUPPORT}}</a>
            and we'll get back to you.
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" style="padding-top:20px;border-top:1px solid #eeeeee;
                                    font-size:10px;letter-spacing:1px;color:#888888;">
            <a href="{{FRONTEND}}"  style="color:#888888;text-decoration:none;">SHOP</a> &nbsp;&bull;&nbsp;
            <a href="mailto:{{SUPPORT}}" style="color:#888888;text-decoration:none;">CONTACT US</a> &nbsp;&bull;&nbsp;
            <a href="{{GITHUB}}"    style="color:#888888;text-decoration:none;">GITHUB</a> &nbsp;&bull;&nbsp;
            <a href="{{LINKEDIN}}"  style="color:#888888;text-decoration:none;">LINKEDIN</a> &nbsp;&bull;&nbsp;
            <a href="{{PORTFOLIO}}" style="color:#888888;text-decoration:none;">PORTFOLIO</a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding-top:14px;font-size:11px;color:#888888;">
            Katukuri Mart &middot; Hyderabad, Telangana, India
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>
""";

        return html
                .replace("{{FRONTEND}}",  frontendUrl)
                .replace("{{EMAIL}}",     email)
                .replace("{{OTP}}",       otp)
                .replace("{{SUPPORT}}",   SUPPORT)
                .replace("{{GITHUB}}",    GITHUB)
                .replace("{{LINKEDIN}}",  LINKEDIN)
                .replace("{{PORTFOLIO}}", PORTFOLIO);
    }
    // Sent to the admin when a customer places an order.
// @Async: runs in the background. It never throws, so a mail problem can't break the order.
    @Async
    public void sendNewOrderToAdmin(User user, OrderResponse order) {
        try {
            String customer = user.getFirstName() + " " + user.getLastName();

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(adminEmail);
            helper.setReplyTo(user.getEmail());
            helper.setSubject("New order #" + order.getOrderId() + " from " + customer);
            helper.setText(buildOrderPlainText(user, order), buildOrderHtml(user, order));
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Could not send order email for order {}", order.getOrderId(), e);
        }
    }

    private String buildOrderPlainText(User user, OrderResponse order) {
        StringBuilder sb = new StringBuilder();
        sb.append("New order #").append(order.getOrderId()).append("\n\n")
                .append("Customer: ").append(user.getFirstName()).append(" ").append(user.getLastName()).append("\n")
                .append("Email: ").append(user.getEmail()).append("\n")
                .append("Phone: ").append(user.getPhoneNumber() == null ? "-" : user.getPhoneNumber()).append("\n")
                .append("Ship to: ").append(order.getShippingAddress()).append("\n\n");
        for (OrderItemResponse i : order.getOrderItems()) {
            sb.append("- ").append(i.getProductName())
                    .append(" x").append(i.getQuantity())
                    .append(" @ ").append(i.getPriceAtPurchase())
                    .append(" = ").append(i.getSubtotal()).append("\n");
        }
        sb.append("\nTotal: ").append(order.getTotalAmount()).append("\n");
        return sb.toString();
    }

    private String buildOrderHtml(User user, OrderResponse order) {
        StringBuilder rows = new StringBuilder();
        for (OrderItemResponse i : order.getOrderItems()) {
            rows.append("<tr>")
                    .append("<td style=\"padding:8px;border:1px solid #ddd;\">").append(HtmlUtils.htmlEscape(i.getProductName())).append("</td>")
                    .append("<td style=\"padding:8px;border:1px solid #ddd;text-align:center;\">").append(i.getQuantity()).append("</td>")
                    .append("<td style=\"padding:8px;border:1px solid #ddd;text-align:right;\">₹").append(i.getPriceAtPurchase()).append("</td>")
                    .append("<td style=\"padding:8px;border:1px solid #ddd;text-align:right;\">₹").append(i.getSubtotal()).append("</td>")
                    .append("</tr>");
        }

        String placedAt = order.getCreatedAt() == null ? "" :
                order.getCreatedAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a"));

        return """
<div style="font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#333;max-width:600px;">
  <h2 style="margin:0 0 4px;">New order #{{ID}}</h2>
  <p style="margin:0 0 20px;color:#777;font-size:13px;">{{DATE}}</p>

  <p style="font-size:14px;line-height:22px;">
    <b>Customer:</b> {{NAME}}<br>
    <b>Email:</b> {{EMAIL}}<br>
    <b>Phone:</b> {{PHONE}}<br>
    <b>Ship to:</b> {{ADDRESS}}
  </p>

  <table style="border-collapse:collapse;width:100%;font-size:14px;">
    <tr style="background:#f5f5f5;">
      <th style="padding:8px;border:1px solid #ddd;text-align:left;">Product</th>
      <th style="padding:8px;border:1px solid #ddd;">Qty</th>
      <th style="padding:8px;border:1px solid #ddd;text-align:right;">Price</th>
      <th style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</th>
    </tr>
    {{ROWS}}
  </table>

  <h3 style="text-align:right;">Total: ₹{{TOTAL}}</h3>
</div>
"""
                .replace("{{ID}}", String.valueOf(order.getOrderId()))
                .replace("{{DATE}}", placedAt)
                .replace("{{NAME}}", HtmlUtils.htmlEscape(user.getFirstName() + " " + user.getLastName()))
                .replace("{{EMAIL}}", HtmlUtils.htmlEscape(user.getEmail()))
                .replace("{{PHONE}}", HtmlUtils.htmlEscape(user.getPhoneNumber() == null ? "-" : user.getPhoneNumber()))
                .replace("{{ADDRESS}}", HtmlUtils.htmlEscape(order.getShippingAddress() == null ? "-" : order.getShippingAddress()))
                .replace("{{ROWS}}", rows.toString())
                .replace("{{TOTAL}}", String.valueOf(order.getTotalAmount()));
    }
}