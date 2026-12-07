import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

class EmailService {
    constructor() {
        // Initialize Nodemailer transporter
        // In a real app, use SendGrid, Resend, or AWS SES. Using SMTP for broad compatibility.
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.ethereal.email',
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        this.defaultFrom = process.env.EMAIL_FROM || '"DEGO Platform" <noreply@degoplatform.com>';
    }

    /**
     * Send an email
     * @param {Object} options { to, subject, html, text }
     */
    async sendEmail({ to, subject, html, text }) {
        try {
            const info = await this.transporter.sendMail({
                from: this.defaultFrom,
                to,
                subject,
                text: text || '',
                html: html || '',
            });
            logger.info(`Email sent to ${to}: ${info.messageId}`);
            return info;
        } catch (error) {
            logger.error(`Error sending email to ${to}`, error);
            throw error;
        }
    }

    /**
     * Send welcome and email verification link
     */
    async sendVerificationEmail(userEmail, userName, verificationToken) {
        const verifyUrl = `${process.env.FRONTEND_URL}/auth/verify?token=${verificationToken}`;
        const html = `
            <h2>Welcome to DEGO, ${userName}!</h2>
            <p>Please verify your email address by clicking the link below:</p>
            <a href="${verifyUrl}" style="padding: 10px 15px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
            <p>If the button doesn't work, copy and paste this link into your browser: ${verifyUrl}</p>
        `;
        return this.sendEmail({
            to: userEmail,
            subject: 'Verify your DEGO account',
            html
        });
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(userEmail, resetToken) {
        const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;
        const html = `
            <h2>Password Reset Request</h2>
            <p>You requested to reset your password. Click the link below to set a new password:</p>
            <a href="${resetUrl}" style="padding: 10px 15px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
            <p>If you didn't request this, you can safely ignore this email.</p>
        `;
        return this.sendEmail({
            to: userEmail,
            subject: 'DEGO Password Reset',
            html
        });
    }

    /**
     * Send Campaign Invite to Creator
     */
    async sendCampaignInvite(creatorEmail, creatorName, businessName, campaignTitle, campaignId) {
        const campaignUrl = `${process.env.FRONTEND_URL}/creator/campaigns/${campaignId}`;
        const html = `
            <h2>New Collaboration Invite!</h2>
            <p>Hi ${creatorName},</p>
            <p><strong>${businessName}</strong> has invited you to apply for their campaign: <em>${campaignTitle}</em>.</p>
            <a href="${campaignUrl}" style="padding: 10px 15px; background: #28a745; color: white; text-decoration: none; border-radius: 5px;">View Campaign</a>
        `;
        return this.sendEmail({
            to: creatorEmail,
            subject: `You've been invited to collab by ${businessName}!`,
            html
        });
    }
}

export default new EmailService();
