import crypto from 'crypto';

// Using a 256-bit (32 byte) key for AES-256-CBC
// In production, this MUST come from environment variables.
// Example: ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16; // AES block size

/**
 * Encrypts a plain text string.
 * @param {string} text 
 * @returns {string} iv:encrypted_data
 */
function encrypt(text) {
    if (!text) return text;

    // Ensure the key is exactly 32 bytes
    const key = Buffer.from(ENCRYPTION_KEY.substring(0, 64), 'hex');
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);

    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

/**
 * Decrypts an encrypted string.
 * @param {string} text iv:encrypted_data
 * @returns {string} decrypted plain text
 */
function decrypt(text) {
    if (!text) return text;

    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');

    const key = Buffer.from(ENCRYPTION_KEY.substring(0, 64), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);

    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString();
}

/**
 * Checks if a token has expired.
 * @param {Date | string} expiresAt Date object or ISO string
 * @returns {boolean}
 */
function isTokenExpired(expiresAt) {
    if (!expiresAt) return false;
    // Add a 5-minute buffer to prevent edge-case failures
    const bufferTime = 5 * 60 * 1000;
    return new Date().getTime() + bufferTime > new Date(expiresAt).getTime();
}

export { encrypt, decrypt, isTokenExpired };
