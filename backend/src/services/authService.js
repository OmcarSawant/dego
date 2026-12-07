import userRepository from '../repositories/userRepository.js';
import businessRepository from '../repositories/businessRepository.js';
import creatorRepository from '../repositories/creatorRepository.js';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt.js';
import { generateRandomString } from '../utils/helpers.js';
import logger from '../utils/logger.js';

import { OAuth2Client } from 'google-auth-library';
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Authentication Service
 * Handles user registration, login, token management
 */
class AuthService {
    /**
     * Login or register with Google
     * @param {String} idToken - Token from Google frontend
     * @param {String} role - Default role if new user
     * @returns {Promise<Object>} { user, accessToken, refreshToken }
     */
    async googleLogin(idToken, role = 'creator') {
        try {
            // Verify Google token
            const ticket = await googleClient.verifyIdToken({
                idToken,
                audience: process.env.GOOGLE_CLIENT_ID
            });
            const payload = ticket.getPayload();
            const { sub: googleId, email, name, picture } = payload;

            // Find user by email
            let user = await userRepository.findByEmail(email);

            if (!user) {
                // Register new user if not exists
                const userData = {
                    email,
                    password_hash: null, // No password for OAuth users
                    primary_role: role,
                    roles: [role],
                    status: 'active',
                    email_verified: true, // Google already verified this email
                    oauth_provider: 'google',
                    oauth_id: googleId
                };
                user = await userRepository.create(userData);

                // Create profile based on role
                if (role === 'business') {
                    await businessRepository.createProfile({
                        user_id: user.id,
                        company_name: name || email.split('@')[0],
                        industry: 'Other'
                    });
                } else if (role === 'creator') {
                    await creatorRepository.createProfile({
                        user_id: user.id,
                        display_name: name || email.split('@')[0]
                    });
                    await creatorRepository.createWallet(user.id);
                }

                logger.info('New user registered via Google', { userId: user.id, email: user.email });
            } else {
                // Link Google account if not already linked (optional logic)
                if (!user.oauth_id) {
                    await userRepository.update(user.id, {
                        oauth_provider: 'google',
                        oauth_id: googleId,
                        email_verified: true
                    });
                }
                logger.info('User logged in via Google', { userId: user.id });
            }

            // Generate tokens
            const accessToken = generateAccessToken({
                userId: user.id,
                email: user.email,
                role: user.role
            });

            const refreshToken = generateRefreshToken({ userId: user.id });

            // Save refresh token
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            await userRepository.saveRefreshToken(user.id, refreshToken, expiresAt);

            return {
                user: user.toJSON(),
                accessToken,
                refreshToken
            };
        } catch (error) {
            logger.error('Google login failed', error);
            throw error;
        }
    }

    /**
     * Register new user
     * @param {String} email
     * @param {String} password
     * @param {String} role - creator or business
     * @returns {Promise<Object>} { user, accessToken, refreshToken }
     */
    async register(email, password, role, fullName) {
        try {
            console.log(`[AuthService] Registering user: ${email}, role: ${role}, fullName: ${fullName}`);
            // Check if user already exists
            const existingUser = await userRepository.findByEmail(email);
            if (existingUser) {
                console.log(`[AuthService] Registration failed: User ${email} already exists`);
                throw new Error('User with this email already exists');
            }

            // Hash password
            const passwordHash = await User.hashPassword(password);

            // Use fullName if provided, otherwise fall back to email prefix
            const displayName = fullName || email.split('@')[0];

            // Create user
            const userData = {
                email,
                password_hash: passwordHash,
                primary_role: role,
                roles: [role], // Supabase handles JSON arrays directly usually, but let's be safe
                status: 'active',
                name: displayName
            };
            const user = await userRepository.create(userData);
            console.log(`[AuthService] User created in DB with ID: ${user.id}`);

            // Create profile based on role
            if (role === 'business') {
                await businessRepository.createProfile({
                    user_id: user.id,
                    company_name: displayName,
                    industry: 'Other'
                });
            } else if (role === 'creator') {
                await creatorRepository.createProfile({
                    user_id: user.id,
                    display_name: displayName
                });
                await creatorRepository.createWallet(user.id);
            }

            // Trigger verification email
            await this.sendVerificationEmail(user.id, user.email);

            // Generate tokens
            const accessToken = generateAccessToken({
                userId: user.id,
                email: user.email,
                role: user.role
            });

            const refreshToken = generateRefreshToken({ userId: user.id });

            // Save refresh token in sessions table
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
            await userRepository.saveRefreshToken(user.id, refreshToken, expiresAt);

            logger.info('User registered successfully', { userId: user.id, email: user.email });
            console.log(`[AuthService] Tokens generated for user: ${user.id}`);

            return {
                user: user.toJSON(),
                accessToken,
                refreshToken
            };
        } catch (error) {
            logger.error('Registration failed', error);
            console.error(`[AuthService] Registration error for ${email}:`, error.message);
            throw error;
        }
    }

    /**
     * Login user
     * @param {String} email
     * @param {String} password
     * @returns {Promise<Object>} { user, accessToken, refreshToken }
     */
    async login(email, password) {
        try {
            console.log(`[AuthService] Attempting login for: ${email}`);
            // Find user
            const user = await userRepository.findByEmail(email);
            if (!user) {
                console.log(`[AuthService] Login failed: Invalid credentials for ${email}`);
                throw new Error('Invalid email or password');
            }

            // Check if account is active
            if (user.status === 'suspended') {
                throw new Error('Account is suspended');
            }

            if (user.status === 'deleted') {
                throw new Error('Account not found');
            }

            // Verify password
            const isPasswordValid = await User.comparePassword(password, user.passwordHash);
            if (!isPasswordValid) {
                console.log(`[AuthService] Login failed: Invalid credentials for ${email}`);
                throw new Error('Invalid email or password');
            }

            // Update last login (if you add this field)
            // await userRepository.updateLastLogin(user.id);

            // Generate tokens
            const accessToken = generateAccessToken({
                userId: user.id,
                email: user.email,
                role: user.role
            });

            const refreshToken = generateRefreshToken({ userId: user.id });

            // Save refresh token
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            await userRepository.saveRefreshToken(user.id, refreshToken, expiresAt);

            logger.info('User logged in successfully', { userId: user.id });
            console.log(`[AuthService] Login successful for user: ${user.id}`);

            return {
                user: user.toJSON(),
                accessToken,
                refreshToken
            };
        } catch (error) {
            logger.error('Login failed', error);
            throw error;
        }
    }

    /**
     * Refresh access token
     * @param {String} refreshToken
     * @returns {Promise<Object>} { accessToken, refreshToken }
     */
    async refreshToken(refreshToken) {
        try {
            // Verify refresh token
            const decoded = verifyRefreshToken(refreshToken);

            // Check if token exists in sessions table
            const tokenData = await userRepository.findRefreshToken(refreshToken);
            if (!tokenData) {
                throw new Error('Invalid refresh token');
            }

            // Check if token is expired
            if (new Date(tokenData.expires_at) < new Date()) {
                throw new Error('Refresh token expired');
            }

            // Get user
            const user = await userRepository.findById(decoded.userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Generate new tokens
            const newAccessToken = generateAccessToken({
                userId: user.id,
                email: user.email,
                role: user.role
            });

            const newRefreshToken = generateRefreshToken({ userId: user.id });

            // Revoke old refresh token
            await userRepository.revokeRefreshToken(refreshToken);

            // Save new refresh token
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            await userRepository.saveRefreshToken(user.id, newRefreshToken, expiresAt);

            return {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            };
        } catch (error) {
            logger.error('Token refresh failed', error);
            throw error;
        }
    }

    /**
     * Logout user (revoke refresh token)
     * @param {String} refreshToken
     * @returns {Promise<Boolean>}
     */
    async logout(refreshToken) {
        try {
            await userRepository.revokeRefreshToken(refreshToken);
            logger.info('User logged out successfully');
            return true;
        } catch (error) {
            logger.error('Logout failed', error);
            throw error;
        }
    }

    /**
     * Verify email
     * @param {String} token - Email verification token
     * @returns {Promise<Boolean>}
     */
    async verifyEmail(token) {
        try {
            const tokenData = await userRepository.findToken(token, 'email_verification');
            if (!tokenData) {
                throw new Error('Invalid or expired verification token');
            }

            if (new Date(tokenData.expires_at) < new Date()) {
                await userRepository.deleteToken(tokenData.id);
                throw new Error('Verification token expired');
            }

            // Update user
            await userRepository.update(tokenData.user_id, { email_verified: true });

            // Cleanup token
            await userRepository.deleteToken(tokenData.id);

            logger.info('Email verified successfully', { userId: tokenData.user_id });
            return true;
        } catch (error) {
            logger.error('Email verification failed', error);
            throw error;
        }
    }

    /**
     * Request password reset
     * @param {String} email
     * @returns {Promise<Boolean>}
     */
    async forgotPassword(email) {
        try {
            const user = await userRepository.findByEmail(email);
            if (!user) {
                // Don't reveal if email exists
                return true;
            }

            // Generate reset token
            const resetToken = generateRandomString(64);
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour

            // Delete old reset tokens
            await userRepository.deleteUserTokens(user.id, 'password_reset');

            // Store new token
            await userRepository.createToken(user.id, resetToken, 'password_reset', expiresAt);

            // Send email (Dummy trigger)
            logger.info('Password reset email sent (Mock)', { userId: user.id, resetToken });
            return true;
        } catch (error) {
            logger.error('Password reset request failed', error);
            throw error;
        }
    }

    /**
     * Reset password
     * @param {String} token - Reset token
     * @param {String} newPassword
     * @returns {Promise<Boolean>}
     */
    async resetPassword(token, newPassword) {
        try {
            const tokenData = await userRepository.findToken(token, 'password_reset');
            if (!tokenData) {
                throw new Error('Invalid or expired reset token');
            }

            if (new Date(tokenData.expires_at) < new Date()) {
                await userRepository.deleteToken(tokenData.id);
                throw new Error('Reset token expired');
            }

            // Hash new password
            const passwordHash = await User.hashPassword(newPassword);

            // Update user password
            await userRepository.update(tokenData.user_id, {
                password_hash: passwordHash
            });

            // Cleanup
            await userRepository.deleteToken(tokenData.id);
            await userRepository.revokeAllUserTokens(tokenData.user_id); // Security: logout from all devices

            logger.info('Password reset successfully', { userId: tokenData.user_id });
            return true;
        } catch (error) {
            logger.error('Password reset failed', error);
            throw error;
        }
    }

    /**
     * Send verification email (trigger token generation and mock email)
     * @param {String} userId 
     * @param {String} email 
     */
    async sendVerificationEmail(userId, email) {
        try {
            // Generate email verification token
            const verificationToken = generateRandomString(64);
            const verifyExpiresAt = new Date();
            verifyExpiresAt.setHours(verifyExpiresAt.getHours() + 24); // 24 hours

            await userRepository.deleteUserTokens(userId, 'email_verification');
            await userRepository.createToken(userId, verificationToken, 'email_verification', verifyExpiresAt);

            // Send email (Dummy trigger)
            logger.info('Verification email sent (Mock)', { userId, email, verificationToken });
            return true;
        } catch (error) {
            logger.error('Send verification email failed', error);
            throw error;
        }
    }
}

export default new AuthService();
