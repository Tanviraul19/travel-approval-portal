import React, { useState } from 'react';
import { signup } from './api';

export default function Signup({ onSignup, onBack }) {
  const [form, setForm]     = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirm } = form;
    if (!username.trim() || !email.trim() || !password || !confirm) {
      setError('All fields are required.'); return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Enter a valid email address.'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.'); return;
    }
    setLoading(true);
    setError('');
    const res = await signup({ username: username.trim(), email: email.trim(), password });
    setLoading(false);
    if (res.message === 'User registered successfully') {
      setSuccess('Account created! Redirecting to login...');
      setTimeout(onSignup, 1500);
    } else {
      setError(res.message || 'Signup failed');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">📋</div>
          <h1>Create Account</h1>
          <p>Register to submit material requests</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label>Username <span className="req">*</span></label>
            <input type="text" placeholder="Choose a username"
              value={form.username} onChange={e => set('username', e.target.value)} />
          </div>
          <div className="field-group">
            <label>Email <span className="req">*</span></label>
            <input type="email" placeholder="Enter your email"
              value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div className="field-group">
            <label>Password <span className="req">*</span></label>
            <input type="password" placeholder="Min 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)} />
          </div>
          <div className="field-group">
            <label>Confirm Password <span className="req">*</span></label>
            <input type="password" placeholder="Re-enter password"
              value={form.confirm} onChange={e => set('confirm', e.target.value)} />
          </div>
          {error   && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}
          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <div className="auth-switch">
          Already have an account?{' '}
          <button className="link-btn" onClick={onBack}>Login</button>
        </div>
      </div>
    </div>
  );
}
