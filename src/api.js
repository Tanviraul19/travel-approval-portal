const BASE = process.env.REACT_APP_API_URL || 'https://travel-approval-backend.onrender.com/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

export const signup = (data) =>
  fetch(`${BASE}/auth/signup`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => r.json());

export const login = (data) =>
  fetch(`${BASE}/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => r.json());

export const submitForm = (data) =>
  fetch(`${BASE}/submissions`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => r.json());

export const getAllSubmissions = () =>
  fetch(`${BASE}/submissions`, { headers: headers() }).then(r => r.json());

export const deleteSubmission = (id) =>
  fetch(`${BASE}/submissions/${id}`, { method: 'DELETE', headers: headers() }).then(r => r.json());
