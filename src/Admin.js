import React, { useState, useEffect, useCallback } from 'react';
import { getAllSubmissions, deleteSubmission } from './api';

const COLUMNS = [
  { key: 'createdAt',   label: 'Submitted At' },
  { key: 'submittedBy', label: 'Submitted By' },
  { key: 'department',  label: 'Department' },
  { key: 'approver',    label: 'Assigned Approver' },
  { key: 'MTART',       label: 'Material Type' },
  { key: 'MAKTX',       label: 'Material Description' },
  { key: 'MEINS',       label: 'Base UOM' },
  { key: 'MATKL',       label: 'Material Group' },
  { key: 'WERKS',       label: 'Plant' },
  { key: 'LGORT',       label: 'Storage Location' },
  { key: 'PRCTR',       label: 'Profit Center' },
  { key: 'STEUC',       label: 'HSN/SAC Code' },
  { key: 'EKGRP',       label: 'Purchasing Group' },
  { key: 'BKLAS',       label: 'Valuation Class' },
];

export default function Admin({ username, onLogout }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [search, setSearch]           = useState('');
  const [filterDept, setFilterDept]   = useState('');
  const [selected, setSelected]       = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await getAllSubmissions();
    setLoading(false);
    if (Array.isArray(res)) setSubmissions(res);
    else setError(res.message || 'Failed to load submissions');
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const departments = [...new Set(submissions.map(s => s.department).filter(Boolean))];

  const filtered = submissions.filter(s => {
    const matchSearch = !search ||
      s.submittedBy?.toLowerCase().includes(search.toLowerCase()) ||
      s.MAKTX?.toLowerCase().includes(search.toLowerCase()) ||
      s.MTART?.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || s.department === filterDept;
    return matchSearch && matchDept;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this submission?')) return;
    await deleteSubmission(id);
    setSubmissions(prev => prev.filter(s => s._id !== id));
    if (selected?._id === id) setSelected(null);
  };

  const totalUsers = [...new Set(submissions.map(s => s.submittedBy))].length;
  const deptCounts = submissions.reduce((acc, s) => { acc[s.department] = (acc[s.department] || 0) + 1; return acc; }, {});
  const topDept    = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0];

  const formatDate = (d) => d ? new Date(d).toLocaleString() : '—';

  return (
    <div className="admin-wrapper">
      <header className="admin-header">
        <div className="admin-header-left">
          <span className="admin-badge">🔐 Admin</span>
          <div>
            <h1>Admin Dashboard</h1>
            <p>Logged in as <strong>{username}</strong> — Material Code Submissions</p>
          </div>
        </div>
        <button className="btn-secondary" onClick={onLogout}>Logout</button>
      </header>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div><div className="stat-value">{submissions.length}</div><div className="stat-label">Total Submissions</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div><div className="stat-value">{totalUsers}</div><div className="stat-label">Unique Users</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏭</div>
          <div><div className="stat-value">{Object.keys(deptCounts).length}</div><div className="stat-label">Departments</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div>
            <div className="stat-value">{topDept ? topDept[0] : '—'}</div>
            <div className="stat-label">Top Dept {topDept ? `(${topDept[1]})` : ''}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-filters">
        <input type="text" placeholder="🔍  Search by user, material name or type..."
          value={search} onChange={e => setSearch(e.target.value)} className="admin-search" />
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="admin-select">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <button className="btn-secondary" onClick={fetchData}>🔄 Refresh</button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="empty-state"><div className="empty-icon">⏳</div><p>Loading submissions...</p></div>
      ) : error ? (
        <div className="error-banner">❌ {error}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>{submissions.length === 0 ? 'No submissions yet.' : 'No results match your search.'}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                {COLUMNS.map(c => <th key={c.key}>{c.label}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={row._id} className={selected?._id === row._id ? 'row-selected' : ''}
                  onClick={() => setSelected(selected?._id === row._id ? null : row)}>
                  <td>{i + 1}</td>
                  {COLUMNS.map(c => (
                    <td key={c.key} title={c.key === 'createdAt' ? formatDate(row[c.key]) : (row[c.key] || '—')}>
                      {c.key === 'approver'    ? <span className="approver-tag">{row[c.key] || '—'}</span>
                       : c.key === 'submittedBy' ? <span className="user-tag">{row[c.key] || '—'}</span>
                       : c.key === 'createdAt'   ? formatDate(row[c.key])
                       : (row[c.key] || '—')}
                    </td>
                  ))}
                  <td>
                    <button className="btn-delete" onClick={e => { e.stopPropagation(); handleDelete(row._id); }} title="Delete">🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Panel */}
      {selected && (
        <div className="detail-panel">
          <div className="detail-header">
            <h3>📄 Full Submission — {selected.submittedBy}</h3>
            <button className="btn-close" onClick={() => setSelected(null)}>✕</button>
          </div>
          <div className="detail-grid">
            {Object.entries(selected)
              .filter(([k, v]) => !['_id','__v','userId'].includes(k) && v !== false && v !== '' && v !== null)
              .map(([k, v]) => (
                <div key={k} className="detail-row">
                  <span className="detail-key">{k}</span>
                  <span className="detail-val">
                    {k === 'createdAt' || k === 'updatedAt' ? formatDate(v) : v === true ? '✅' : String(v)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
