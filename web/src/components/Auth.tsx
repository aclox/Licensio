import React, { useState, useEffect } from 'react';
import { UserDataManager, SecurityUtils, SessionManager } from '../utils/security';

interface User {
  id: string;
  email: string;
  username: string;
  isEmailVerified: boolean;
  createdAt: Date;
  lastLogin: Date;
  profile?: {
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
}

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check if user is already authenticated
  useEffect(() => {
    const savedUser = localStorage.getItem('licensio_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        onAuthSuccess(user);
      } catch (err) {
        localStorage.removeItem('licensio_user');
      }
    }
  }, [onAuthSuccess]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Enhanced validation using security utilities
    if (!SecurityUtils.isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    const passwordValidation = SecurityUtils.validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.errors.join(', '));
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const usernameValidation = SecurityUtils.validateUsername(username);
    if (!usernameValidation.isValid) {
      setError(usernameValidation.errors.join(', '));
      return;
    }

    setIsLoading(true);

    try {
      // Create user using secure user management
      const newUser = await UserDataManager.createUser({
        email: SecurityUtils.sanitizeInput(email),
        password: password,
        username: SecurityUtils.sanitizeInput(username)
      });

      // Create secure session immediately
      const session = SessionManager.createSession(newUser.id, { ipAddress: '127.0.0.1' });
      
      // Store session token securely
      localStorage.setItem('licensio_session_token', session.token);
      localStorage.setItem('licensio_user', JSON.stringify(newUser));

      setSuccess('Account created successfully! Welcome to Licensio! 🎉');
      setTimeout(() => onAuthSuccess(newUser), 1500);
      
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!SecurityUtils.isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsLoading(true);

    try {
      // Authenticate user using secure user management
      const user = await UserDataManager.authenticateUser(email, password);

      if (!user) {
        setError('Invalid email or password');
        return;
      }

      // Create secure session
      const session = SessionManager.createSession(user.id, { ipAddress: '127.0.0.1' });
      
      // Store session token securely
      localStorage.setItem('licensio_session_token', session.token);
      localStorage.setItem('licensio_user', JSON.stringify(user));

      setSuccess('Sign in successful! Welcome back!');
      setTimeout(() => onAuthSuccess(user), 1000);

    } catch (err) {
      setError('Failed to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2vh'
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '2vh',
        padding: '4vh',
        maxWidth: 'min(90vw, 450px)',
        width: '100%',
        border: '0.2vh solid #00ff88',
        backdropFilter: 'blur(10px)'
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '3vh' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1vw',
            marginBottom: '1vh'
          }}>
            <svg 
              width="3rem" 
              height="3rem" 
              viewBox="0 0 100 100"
            >
              <circle 
                cx="50" 
                cy="50" 
                r="45" 
                fill="url(#logoGradient)" 
                stroke="#00ff88" 
                strokeWidth="2"
              />
              <path 
                d="M30 35 L70 35 L70 45 L30 45 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <path 
                d="M30 50 L60 50 L60 60 L30 60 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <path 
                d="M30 65 L50 65 L50 75 L30 75 Z" 
                fill="#ffffff" 
                opacity="0.9"
              />
              <circle 
                cx="75" 
                cy="35" 
                r="8" 
                fill="#8b5cf6" 
                stroke="#ffffff" 
                strokeWidth="1"
              />
              <path 
                d="M71 35 L79 35 M75 31 L75 39" 
                stroke="#ffffff" 
                strokeWidth="2" 
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#00ff88', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 1 }} />
                </linearGradient>
              </defs>
            </svg>
            <h1 style={{ 
              margin: 0, 
              fontSize: '2.5rem', 
              background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 'bold'
            }}>
              Licensio
            </h1>
          </div>
          <p style={{ color: '#888', margin: 0, fontSize: 'min(2.5vw, 14px)' }}>
            IP Licensing Platform
          </p>
        </div>

        <form onSubmit={isSignUp ? handleSignUp : handleSignIn}>
          {isSignUp && (
            <div style={{ marginBottom: '2vh' }}>
              <label style={{
                display: 'block',
                color: '#ccc',
                marginBottom: '0.5vh',
                fontSize: 'min(2.5vw, 14px)'
              }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                style={{
                  width: '100%',
                  padding: '1.5vh',
                  borderRadius: '1vh',
                  border: '0.2vh solid #8b5cf6',
                  background: 'rgba(0,0,0,0.7)',
                  color: '#ffffff',
                  fontSize: 'min(3vw, 16px)',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: '2vh' }}>
            <label style={{
              display: 'block',
              color: '#ccc',
              marginBottom: '0.5vh',
              fontSize: 'min(2.5vw, 14px)'
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              style={{
                width: '100%',
                padding: '1.5vh',
                borderRadius: '1vh',
                border: '0.2vh solid #8b5cf6',
                background: 'rgba(0,0,0,0.7)',
                color: '#ffffff',
                fontSize: 'min(3vw, 16px)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '2vh' }}>
            <label style={{
              display: 'block',
              color: '#ccc',
              marginBottom: '0.5vh',
              fontSize: 'min(2.5vw, 14px)'
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '1.5vh',
                borderRadius: '1vh',
                border: '0.2vh solid #8b5cf6',
                background: 'rgba(0,0,0,0.7)',
                color: '#ffffff',
                fontSize: 'min(3vw, 16px)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {isSignUp && (
            <div style={{ marginBottom: '2vh' }}>
              <label style={{
                display: 'block',
                color: '#ccc',
                marginBottom: '0.5vh',
                fontSize: 'min(2.5vw, 14px)'
              }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                style={{
                  width: '100%',
                  padding: '1.5vh',
                  borderRadius: '1vh',
                  border: '0.2vh solid #8b5cf6',
                  background: 'rgba(0,0,0,0.7)',
                  color: '#ffffff',
                  fontSize: 'min(3vw, 16px)',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          )}

          {error && (
            <div style={{
              background: 'rgba(255,107,107,0.1)',
              color: '#ff6b6b',
              padding: '1vh',
              borderRadius: '0.8vh',
              marginBottom: '2vh',
              fontSize: 'min(2.5vw, 13px)',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: 'rgba(0,255,136,0.1)',
              color: '#00ff88',
              padding: '1vh',
              borderRadius: '0.8vh',
              marginBottom: '2vh',
              fontSize: 'min(2.5vw, 13px)',
              textAlign: 'center'
            }}>
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '1.5vh',
              background: isLoading ? '#666' : 'linear-gradient(45deg, #00ff88, #8b5cf6)',
              border: 'none',
              borderRadius: '1.5vh',
              color: '#000',
              fontWeight: 'bold',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: 'min(3vw, 16px)',
              marginBottom: '1vh'
            }}
          >
            {isLoading ? '⏳ Processing...' : (isSignUp ? '🚀 Sign Up' : '🔐 Sign In')}
          </button>

          <div style={{ textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setSuccess('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setUsername('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#8b5cf6',
                cursor: 'pointer',
                fontSize: 'min(2.5vw, 13px)',
                textDecoration: 'underline',
                marginBottom: '2vh'
              }}
            >
              {isSignUp 
                ? 'Already have an account? Sign In' 
                : "Don't have an account? Sign Up"
              }
            </button>

            {!isSignUp && (
              <button
                type="button"
                onClick={() => {
                  // Demo login with pre-created account
                  const demoUser = {
                    id: 'demo_user_1',
                    email: 'demo@licensio.com',
                    username: 'demo_user',
                    isEmailVerified: true,
                    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                    lastLogin: new Date()
                  };
                  
                  setSuccess('Demo login successful! Welcome to Licensio!');
                  setTimeout(() => onAuthSuccess(demoUser), 1000);
                }}
                style={{
                  width: '100%',
                  padding: '1vh',
                  background: 'rgba(0,255,136,0.2)',
                  border: '0.1vh solid #00ff88',
                  borderRadius: '1vh',
                  color: '#00ff88',
                  cursor: 'pointer',
                  fontSize: 'min(2.5vw, 13px)'
                }}
              >
                🚀 Quick Demo Login
              </button>
            )}
          </div>
        </form>

        {/* Secure Authentication Info */}
        <div style={{
          marginTop: '3vh',
          padding: '2vh',
          background: 'rgba(139,92,246,0.1)',
          borderRadius: '1vh',
          border: '0.1vh solid rgba(139,92,246,0.3)',
          textAlign: 'center'
        }}>
          <p style={{ color: '#8b5cf6', margin: '0 0 1vh 0', fontSize: 'min(2.5vw, 12px)' }}>
            💡 Streamlined Secure Authentication
          </p>
          <p style={{ color: '#ccc', margin: '0 0 1vh 0', fontSize: 'min(2vw, 11px)' }}>
            This system includes:
          </p>
          <ul style={{ 
            color: '#ccc', 
            margin: '0 0 1vh 0', 
            fontSize: 'min(2vw, 11px)',
            textAlign: 'left',
            paddingLeft: '2vh'
          }}>
            <li>🔐 AES-256 encrypted data storage</li>
            <li>🔑 Secure password hashing (PBKDF2)</li>
            <li>⚡ Instant account activation</li>
            <li>🛡️ Session management & security</li>
            <li>🔒 Input validation & sanitization</li>
          </ul>
          <p style={{ color: '#8b5cf6', margin: 0, fontSize: 'min(2vw, 11px)' }}>
            No email verification required - accounts active immediately!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
