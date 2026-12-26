package com.bestoutgoing.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendFacultyWelcome(String name, String email) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(email);
        message.setSubject("Faculty Account Created - Best Outgoing Student Portal");

        message.setText(
                "Hello " + name + ",\n\n"
                + "Your faculty account has been successfully created "
                + "in the Best Outgoing Student Portal.\n\n"
                + "You can now log in using your registered email address. "
                + "Please contact the portal administrator for your login password.\n\n"
                + "Regards,\n"
                + "Best Outgoing Student Portal"
        );

        mailSender.send(message);
    }
}
