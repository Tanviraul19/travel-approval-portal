import React, { useState } from 'react';
import { login } from './api';

export default function Login({ onLogin, onSignup }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Both fields are required.');
      return;
    }
    setLoading(true);
    setError('');
    const res = await login({ username: username.trim(), password });
    setLoading(false);
    if (res.token) {
      onLogin(res);
    } else {
      setError(res.message || 'Login failed');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">📋</div>
          <h1>Material Approval Portal</h1>
          <p>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label>Username <span className="req">*</span></label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className={error && !username.trim() ? 'input-error' : ''}
            />
          </div>
          <div className="field-group">
            <label>Password <span className="req">*</span></label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={error && !password.trim() ? 'input-error' : ''}
            />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <div className="auth-switch">
          Don't have an account?{' '}
          <button className="link-btn" onClick={onSignup}>Sign Up</button>
        </div>
      </div>
    </div>
  );
}
