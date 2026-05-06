import React, { useState, useEffect } from 'react';
import Login from './Login';
import Signup from './Signup';
import Form from './Form';
import Admin from './Admin';
import './App.css';

export default function App() {
  const [user, setUser]     = useState(null); // { username, role }
  const [page, setPage]     = useState('login'); // 'login' | 'signup'

  // Restore session from localStorage on refresh
  useEffect(() => {
    const token    = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const role     = localStorage.getItem('role');
    if (token && username) setUser({ username, role });
  }, []);

  const handleLogin = ({ token, username, role }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    localStorage.setItem('role', role);
    setUser({ username, role });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setUser(null);
    setPage('login');
  };

  if (!user) {
    return page === 'signup'
      ? <Signup onSignup={() => setPage('login')} onBack={() => setPage('login')} />
      : <Login  onLogin={handleLogin} onSignup={() => setPage('signup')} />;
  }

  if (user.role === 'admin') return <Admin username={user.username} onLogout={handleLogout} />;
  return <Form username={user.username} onLogout={handleLogout} />;
}
