import React, { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  username: string;
  isEmailVerified: boolean;
  createdAt: Date;
  lastLogin: Date;
}

interface AccountSettingsProps {
  user: User;
  onUserUpdate: (updatedUser: User) => void;
  onSignOut: () => void;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onUserUpdate, onSignOut }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState(user.username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  useEffect(() => {
    setNewUsername(user.username);
  }, [user.username]);

  const handleUsernameUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newUsername.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (newUsername === user.username) {
      setError('New username must be different from current username');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check if username is already taken
      const savedUsers = JSON.parse(localStorage.getItem('licensio_users') || '[]');
      const usernameExists = savedUsers.some((u: User) => 
        u.username === newUsername && u.id !== user.id
      );

      if (usernameExists) {
        setError('Username is already taken. Please choose a different one.');
        return;
      }

      // Update user
      const updatedUser = { ...user, username: newUsername };
      
      // Update in users list
      const updatedUsers = savedUsers.map((u: User) => 
        u.id === user.id ? updatedUser : u
      );
      localStorage.setItem('licensio_users', JSON.stringify(updatedUsers));
      
      // Update current user
      localStorage.setItem('licensio_user', JSON.stringify(updatedUser));
      
      // Update parent component
      onUserUpdate(updatedUser);
      
      setSuccess('Username updated successfully!');
      setIsEditing(false);
      
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (err) {
      setError('Failed to update username. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Please enter your current password');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In a real app, you would verify the current password here
      // For demo purposes, we'll just accept any current password
      
      // Update user (in real app, you'd hash the new password)
      const updatedUser = { ...user };
      
      // Update in users list
      const savedUsers = JSON.parse(localStorage.getItem('licensio_users') || '[]');
      const updatedUsers = savedUsers.map((u: User) => 
        u.id === user.id ? updatedUser : u
      );
      localStorage.setItem('licensio_users', JSON.stringify(updatedUsers));
      
      // Update current user
      localStorage.setItem('licensio_user', JSON.stringify(updatedUser));
      
      setSuccess('Password changed successfully!');
      setShowPasswordChange(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (err) {
      setError('Failed to change password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // Remove user from users list
      const savedUsers = JSON.parse(localStorage.getItem('licensio_users') || '[]');
      const updatedUsers = savedUsers.filter((u: User) => u.id !== user.id);
      localStorage.setItem('licensio_users', JSON.stringify(updatedUsers));
      
      // Remove current user
      localStorage.removeItem('licensio_user');
      
      // Sign out
      onSignOut();
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ 
        fontSize: 'min(6vw, 2.5rem)', 
        marginBottom: '3vh',
        background: 'linear-gradient(45deg, #8b5cf6, #00ff88)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textAlign: 'center',
        lineHeight: '1.2'
      }}>
        👤 Account Settings
      </h2>
      
      <div style={{ 
        display: 'flex',
        flexDirection: 'row',
        gap: '3vh',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'stretch',
        flex: 1,
        width: '100%'
      }}>
        {/* Profile Information */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '2vh',
          padding: '3vh',
          border: '0.1vh solid rgba(139,92,246,0.3)',
          height: 'fit-content',
          flex: '1 1 400px',
          minWidth: '300px',
          maxWidth: '500px'
        }}>
          <h3 style={{ color: '#8b5cf6', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>
            📋 Profile Information
          </h3>
          
          <div style={{ marginBottom: '2vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
              <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Username:</span>
              <span style={{ color: '#ffffff', fontSize: 'min(2.5vw, 14px)' }}>{user.username}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
              <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Email:</span>
              <span style={{ color: '#ffffff', fontSize: 'min(2.5vw, 14px)' }}>{user.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
              <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Email Verified:</span>
              <span style={{ 
                color: user.isEmailVerified ? '#00ff88' : '#ff6b6b', 
                fontSize: 'min(2.5vw, 14px)' 
              }}>
                {user.isEmailVerified ? '✅ Yes' : '❌ No'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
              <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Member Since:</span>
              <span style={{ color: '#ffffff', fontSize: 'min(2.5vw, 14px)' }}>
                {formatDate(user.createdAt)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1vh' }}>
              <span style={{ color: '#00ff88', fontSize: 'min(2.5vw, 14px)' }}>Last Login:</span>
              <span style={{ color: '#ffffff', fontSize: 'min(2.5vw, 14px)' }}>
                {formatDate(user.lastLogin)}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            style={{
              width: '100%',
              padding: '1.2vh',
              background: isEditing ? '#ff6b6b' : '#8b5cf6',
              border: 'none',
              borderRadius: '1vh',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: 'min(2.5vw, 14px)',
              marginBottom: '1vh'
            }}
          >
            {isEditing ? '❌ Cancel Edit' : '✏️ Edit Username'}
          </button>

          {isEditing && (
            <form onSubmit={handleUsernameUpdate} style={{ marginTop: '2vh' }}>
              <div style={{ marginBottom: '2vh' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.8vh', 
                  color: '#00ff88', 
                  fontSize: 'min(2.5vw, 14px)' 
                }}>
                  New Username
                </label>
                <input
                  type="text"
                  placeholder="Enter new username"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '1.2vh',
                    borderRadius: '1vh',
                    border: '0.2vh solid #00ff88',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(2.5vw, 14px)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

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
                  padding: '1.2vh',
                  background: isLoading ? '#666' : '#00ff88',
                  border: 'none',
                  borderRadius: '1vh',
                  color: '#000',
                  fontWeight: 'bold',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: 'min(2.5vw, 14px)'
                }}
              >
                {isLoading ? '⏳ Updating...' : '💾 Save Username'}
              </button>
            </form>
          )}
        </div>

        {/* Security Settings */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '2vh',
          padding: '3vh',
          border: '0.1vh solid rgba(0,255,136,0.3)',
          height: 'fit-content',
          flex: '1 1 400px',
          minWidth: '300px',
          maxWidth: '500px'
        }}>
          <h3 style={{ color: '#00ff88', marginBottom: '2vh', fontSize: 'min(4vw, 1.5rem)' }}>
            🔒 Security Settings
          </h3>
          
          <button
            onClick={() => setShowPasswordChange(!showPasswordChange)}
            style={{
              width: '100%',
              padding: '1.2vh',
              background: showPasswordChange ? '#ff6b6b' : '#00ff88',
              border: 'none',
              borderRadius: '1vh',
              color: '#000',
              cursor: 'pointer',
              fontSize: 'min(2.5vw, 14px)',
              marginBottom: '2vh'
            }}
          >
            {showPasswordChange ? '❌ Cancel Password Change' : '🔑 Change Password'}
          </button>

          {showPasswordChange && (
            <form onSubmit={handlePasswordChange}>
              <div style={{ marginBottom: '2vh' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.8vh', 
                  color: '#8b5cf6', 
                  fontSize: 'min(2.5vw, 14px)' 
                }}>
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '1.2vh',
                    borderRadius: '1vh',
                    border: '0.2vh solid #8b5cf6',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(2.5vw, 14px)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '2vh' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.8vh', 
                  color: '#8b5cf6', 
                  fontSize: 'min(2.5vw, 14px)' 
                }}>
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="Enter new password (min 8 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '1.2vh',
                    borderRadius: '1vh',
                    border: '0.2vh solid #8b5cf6',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(2.5vw, 14px)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '2vh' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.8vh', 
                  color: '#8b5cf6', 
                  fontSize: 'min(2.5vw, 14px)' 
                }}>
                  Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '1.2vh',
                    borderRadius: '1vh',
                    border: '0.2vh solid #8b5cf6',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(2.5vw, 14px)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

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
                  padding: '1.2vh',
                  background: isLoading ? '#666' : '#8b5cf6',
                  border: 'none',
                  borderRadius: '1vh',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: 'min(2.5vw, 14px)'
                }}
              >
                {isLoading ? '⏳ Changing Password...' : '💾 Change Password'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '2vh', paddingTop: '2vh', borderTop: '0.1vh solid rgba(255,255,255,0.1)' }}>
            <button
              onClick={onSignOut}
              style={{
                width: '100%',
                padding: '1.2vh',
                background: '#8b5cf6',
                border: 'none',
                borderRadius: '1vh',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: 'min(2.5vw, 14px)',
                marginBottom: '1vh'
              }}
            >
              🚪 Sign Out
            </button>

            <button
              onClick={handleDeleteAccount}
              style={{
                width: '100%',
                padding: '1.2vh',
                background: '#ff6b6b',
                border: 'none',
                borderRadius: '1vh',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: 'min(2.5vw, 14px)'
              }}
            >
              🗑️ Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Account Statistics */}
      <div style={{ marginTop: '4vh' }}>
        <h3 style={{ color: '#ffffff', marginBottom: '2vh', fontSize: 'min(4.5vw, 1.8rem)' }}>
          📊 Account Statistics
        </h3>
        
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '2vh',
          padding: '2.5vh',
          border: '0.1vh solid rgba(139,92,246,0.3)',
          textAlign: 'center'
        }}>
          <div style={{ 
            display: 'flex', 
            gap: '3vh', 
            justifyContent: 'center', 
            flexWrap: 'wrap' 
          }}>
            <div>
              <div style={{ color: '#00ff88', fontSize: 'min(4vw, 2rem)', fontWeight: 'bold' }}>
                {Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
              <div style={{ color: '#888', fontSize: 'min(2.5vw, 12px)' }}>Days as Member</div>
            </div>
            
            <div>
              <div style={{ color: '#8b5cf6', fontSize: 'min(4vw, 2rem)', fontWeight: 'bold' }}>
                {user.isEmailVerified ? '✅' : '❌'}
              </div>
              <div style={{ color: '#888', fontSize: 'min(2.5vw, 12px)' }}>Email Status</div>
            </div>
            
            <div>
              <div style={{ color: '#00ff88', fontSize: 'min(4vw, 2rem)', fontWeight: 'bold' }}>
                {user.username.length}
              </div>
              <div style={{ color: '#888', fontSize: 'min(2.5vw, 12px)' }}>Username Length</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
