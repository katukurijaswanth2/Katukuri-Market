package com.Ecommerce.EcommerceBackend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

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
}