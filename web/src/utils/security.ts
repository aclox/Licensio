import CryptoJS from 'crypto-js';

// Security configuration
const ENCRYPTION_KEY = import.meta.env.VITE_ENCRYPTION_KEY || 'licensio-super-secure-encryption-key-2024';
const SALT_ROUNDS = 12;
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export interface EncryptedData {
  encrypted: string;
  iv: string;
  timestamp: number;
}

export interface UserCredentials {
  email: string;
  password: string;
  username: string;
}

export interface SecureUser {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpiry?: number;
  passwordResetToken?: string;
  passwordResetExpiry?: number;
  createdAt: Date;
  lastLogin: Date;
  securitySettings: {
    twoFactorEnabled: boolean;
    loginNotifications: boolean;
    sessionTimeout: number;
  };
  profile: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    avatar?: string;
    preferences: {
      theme: 'light' | 'dark' | 'auto';
      language: string;
      notifications: boolean;
    };
  };
  // Creator profile fields
  creatorName?: string;
  creatorUsername?: string;
  creatorAvatar?: string;
  creatorBio?: string;
  creatorSpecialties?: string[];
  creatorWebsite?: string;
  creatorTwitter?: string;
  creatorLinkedin?: string;
  creatorGithub?: string;
  creatorInstagram?: string;
}

export interface UserSession {
  userId: string;
  token: string;
  expiresAt: number;
  deviceInfo: {
    userAgent: string;
    ipAddress?: string;
    lastActivity: number;
  };
}

// Encryption utilities
export class SecureStorage {
  private static generateIV(): string {
    return CryptoJS.lib.WordArray.random(16).toString();
  }

  private static encrypt(data: any, key: string = ENCRYPTION_KEY): EncryptedData {
    const iv = this.generateIV();
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });

    return {
      encrypted: encrypted.toString(),
      iv,
      timestamp: Date.now()
    };
  }

  private static decrypt(encryptedData: EncryptedData, key: string = ENCRYPTION_KEY): any {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedData.encrypted, key, {
        iv: CryptoJS.enc.Hex.parse(encryptedData.iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });

      return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error('Decryption failed:', error);
      return null;
    }
  }

  // Secure storage methods
  static setSecureItem(key: string, data: any): boolean {
    try {
      const encrypted = this.encrypt(data);
      localStorage.setItem(key, JSON.stringify(encrypted));
      return true;
    } catch (error) {
      console.error('Failed to store encrypted data:', error);
      return false;
    }
  }

  static getSecureItem(key: string): any {
    try {
      const encryptedData = localStorage.getItem(key);
      if (!encryptedData) return null;

      const parsed = JSON.parse(encryptedData);
      return this.decrypt(parsed);
    } catch (error) {
      console.error('Failed to retrieve encrypted data:', error);
      return null;
    }
  }

  static removeSecureItem(key: string): boolean {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Failed to remove encrypted data:', error);
      return false;
    }
  }

  static clearAllSecureData(): boolean {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('licensio_')) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error('Failed to clear secure data:', error);
      return false;
    }
  }
}

// Password security utilities
export class PasswordSecurity {
  static async hashPassword(password: string): Promise<string> {
    // In a real production app, use bcrypt or Argon2
    // For now, we'll use a strong hash with salt
    const salt = CryptoJS.lib.WordArray.random(128/8).toString();
    const hash = CryptoJS.PBKDF2(password, salt, {
      keySize: 256/32,
      iterations: 10000
    });
    
    return `${salt}:${hash.toString()}`;
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    try {
      const [salt, hash] = hashedPassword.split(':');
      const testHash = CryptoJS.PBKDF2(password, salt, {
        keySize: 256/32,
        iterations: 10000
      });
      
      return hash === testHash.toString();
    } catch (error) {
      console.error('Password verification failed:', error);
      return false;
    }
  }

  static generateSecureToken(): string {
    return CryptoJS.lib.WordArray.random(32).toString();
  }

  static generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

// Session management
export class SessionManager {
  static createSession(userId: string, deviceInfo: any): UserSession {
    const token = PasswordSecurity.generateSecureToken();
    const session: UserSession = {
      userId,
      token,
      expiresAt: Date.now() + TOKEN_EXPIRY,
      deviceInfo: {
        userAgent: navigator.userAgent,
        ipAddress: deviceInfo.ipAddress,
        lastActivity: Date.now()
      }
    };

    // Store session securely
    const sessions = this.getActiveSessions();
    sessions.push(session);
    SecureStorage.setSecureItem('licensio_sessions', sessions);

    return session;
  }

  static validateSession(token: string): UserSession | null {
    const sessions = this.getActiveSessions();
    const session = sessions.find(s => s.token === token && s.expiresAt > Date.now());
    
    if (session) {
      // Update last activity
      session.deviceInfo.lastActivity = Date.now();
      this.updateSession(session);
      return session;
    }
    
    return null;
  }

  static removeSession(token: string): boolean {
    const sessions = this.getActiveSessions();
    const filteredSessions = sessions.filter(s => s.token !== token);
    return SecureStorage.setSecureItem('licensio_sessions', filteredSessions);
  }

  static clearExpiredSessions(): void {
    const sessions = this.getActiveSessions();
    const activeSessions = sessions.filter(s => s.expiresAt > Date.now());
    SecureStorage.setSecureItem('licensio_sessions', activeSessions);
  }

  private static getActiveSessions(): UserSession[] {
    return SecureStorage.getSecureItem('licensio_sessions') || [];
  }

  private static updateSession(updatedSession: UserSession): void {
    const sessions = this.getActiveSessions();
    const index = sessions.findIndex(s => s.token === updatedSession.token);
    if (index !== -1) {
      sessions[index] = updatedSession;
      SecureStorage.setSecureItem('licensio_sessions', sessions);
    }
  }
}

// User data management
export class UserDataManager {
  static async createUser(credentials: UserCredentials): Promise<SecureUser> {
    const existingUsers = this.getAllUsers();
    
    // Check for duplicate email/username
    if (existingUsers.some(u => u.email === credentials.email.toLowerCase())) {
      throw new Error('Email already registered');
    }
    
    if (existingUsers.some(u => u.username === credentials.username)) {
      throw new Error('Username already taken');
    }

    const passwordHash = await PasswordSecurity.hashPassword(credentials.password);
    const verificationToken = PasswordSecurity.generateSecureToken();
    
    const newUser: SecureUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      email: credentials.email.toLowerCase(),
      username: credentials.username,
      passwordHash,
      isEmailVerified: true, // Users are verified by default
      createdAt: new Date(),
      lastLogin: new Date(),
      securitySettings: {
        twoFactorEnabled: false,
        loginNotifications: true,
        sessionTimeout: 24 * 60 * 60 * 1000
      },
      profile: {
        preferences: {
          theme: 'dark',
          language: 'en',
          notifications: true
        }
      },
      // Initialize creator profile fields with empty values
      creatorName: undefined,
      creatorUsername: undefined,
      creatorAvatar: undefined,
      creatorBio: undefined,
      creatorSpecialties: [],
      creatorWebsite: undefined,
      creatorTwitter: undefined,
      creatorLinkedin: undefined,
      creatorGithub: undefined,
      creatorInstagram: undefined
    };

    // Store user securely
    existingUsers.push(newUser);
    SecureStorage.setSecureItem('licensio_users', existingUsers);

    return newUser;
  }

  static async authenticateUser(email: string, password: string): Promise<SecureUser | null> {
    const users = this.getAllUsers();
    const user = users.find(u => u.email === email.toLowerCase());
    
    if (!user) return null;
    
    const isValidPassword = await PasswordSecurity.verifyPassword(password, user.passwordHash);
    if (!isValidPassword) return null;
    
    // Update last login
    user.lastLogin = new Date();
    this.updateUser(user);
    
    return user;
  }

  static getUserById(userId: string): SecureUser | null {
    const users = this.getAllUsers();
    return users.find(u => u.id === userId) || null;
  }

  static getUserByEmail(email: string): SecureUser | null {
    const users = this.getAllUsers();
    return users.find(u => u.email === email.toLowerCase()) || null;
  }

  static updateUser(updatedUser: SecureUser): boolean {
    const users = this.getAllUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    
    if (index !== -1) {
      users[index] = updatedUser;
      return SecureStorage.setSecureItem('licensio_users', users);
    }
    
    return false;
  }

  static deleteUser(userId: string): boolean {
    const users = this.getAllUsers();
    const filteredUsers = users.filter(u => u.id !== userId);
    return SecureStorage.setSecureItem('licensio_users', filteredUsers);
  }

  static verifyEmail(userId: string, token: string): boolean {
    const user = this.getUserById(userId);
    if (!user || user.emailVerificationToken !== token) return false;
    
    if (user.emailVerificationExpiry && user.emailVerificationExpiry < Date.now()) {
      return false; // Token expired
    }
    
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;
    
    return this.updateUser(user);
  }

  static requestPasswordReset(email: string): string | null {
    const user = this.getUserByEmail(email);
    if (!user) return null;
    
    const resetToken = PasswordSecurity.generateSecureToken();
    user.passwordResetToken = resetToken;
    user.passwordResetExpiry = Date.now() + (1 * 60 * 60 * 1000); // 1 hour
    
    if (this.updateUser(user)) {
      return resetToken;
    }
    
    return null;
  }

  static async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const users = this.getAllUsers();
    const user = users.find(u => u.passwordResetToken === token);
    
    if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < Date.now()) {
      return false;
    }
    
    try {
      const passwordHash = await PasswordSecurity.hashPassword(newPassword);
      user.passwordHash = passwordHash;
      user.passwordResetToken = undefined;
      user.passwordResetExpiry = undefined;
      
      return this.updateUser(user);
    } catch (error) {
      console.error('Password reset failed:', error);
      return false;
    }
  }

  private static getAllUsers(): SecureUser[] {
    return SecureStorage.getSecureItem('licensio_users') || [];
  }
}

// Security utilities
export const SecurityUtils = {
  // Validate email format
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate password strength
  validatePasswordStrength: (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate username
  validateUsername: (username: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (username.length < 3) {
      errors.push('Username must be at least 3 characters long');
    }
    
    if (username.length > 20) {
      errors.push('Username must be less than 20 characters long');
    }
    
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, underscores, and hyphens');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Sanitize user input
  sanitizeInput: (input: string): string => {
    return input.trim().replace(/[<>]/g, '');
  },

  // Generate secure random string
  generateSecureString: (length: number = 32): string => {
    return CryptoJS.lib.WordArray.random(length).toString();
  }
};

export default {
  SecureStorage,
  PasswordSecurity,
  SessionManager,
  UserDataManager,
  SecurityUtils
};
