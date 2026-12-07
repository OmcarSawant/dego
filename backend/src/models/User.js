import bcrypt from 'bcryptjs';

/**
 * User model
 */
class User {
    constructor(data) {
        this.id = data.id;
        this.email = data.email;
        this.passwordHash = data.password_hash;
        this.role = data.primary_role; // Maps from primary_role
        this.accountStatus = data.status; // Maps from status
        this.emailVerified = data.email_verified;
        this.lastLogin = data.last_login;
        this.createdAt = data.created_at;
        this.updatedAt = data.updated_at;
    }

    /**
     * Hash password
     * @param {String} password - Plain text password
     * @returns {Promise<String>} Hashed password
     */
    static async hashPassword(password) {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    /**
     * Compare password
     * @param {String} password - Plain text password
     * @param {String} hash - Hashed password
     * @returns {Promise<Boolean>}
     */
    static async comparePassword(password, hash) {
        return bcrypt.compare(password, hash);
    }

    /**
     * Convert to JSON (exclude sensitive data)
     */
    toJSON() {
        return {
            id: this.id,
            email: this.email,
            role: this.role,
            accountStatus: this.accountStatus,
            emailVerified: this.emailVerified,
            lastLogin: this.lastLogin,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

export default User;
