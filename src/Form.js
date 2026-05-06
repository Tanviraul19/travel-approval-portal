import React, { useState } from 'react';
import { submitForm } from './api';

const APPROVERS = {
  'Plant Head':  'Plant Head',
  'Mechanical':  'Mr. Deepak Shinde',
  'Electrical':  'Mr. Pradeep Rastogi',
  'Purchase':    'Purchase Team',
  'GST / HSN':   'Mr. Manoj Swain / Ms. Archana Raul',
  'Stores':      'Mr. Rajesh Sonawane / Mr. Sarabjit Singh',
};

const FIELDS = [
  { id: 'MTART',   label: 'Material Type',           type: 'dropdown', required: true,
    options: ['Raw Material','Semi-Finished','Finished','Trading Goods','Services','Spare Parts','Packaging'] },
  { id: 'MAKTX',   label: 'Material Description',    type: 'text',     required: true, maxLen: 40, hint: 'Max 40 chars' },
  { id: 'MEINS',   label: 'Base Unit of Measure',    type: 'dropdown', required: true,
    options: ['EA','KG','LTR','MTR','NOS','PCS','SET','TON','BOX','BAG'] },
  { id: 'MATKL',   label: 'Material Group',          type: 'text',     required: true },
  { id: 'WERKS',   label: 'Plant',                   type: 'text',     required: true },
  { id: 'LGORT',   label: 'Storage Location',        type: 'text',     required: true },
  { id: 'PRCTR',   label: 'Profit Center',           type: 'text',     required: true },
  { id: 'STEUC',   label: 'Control Code (HSN/SAC)',  type: 'text',     required: true },
  { id: 'EKGRP',   label: 'Purchasing Group',        type: 'text',     required: true },
  { id: 'BKLAS',   label: 'Valuation Class',         type: 'text',     required: true },
  { id: 'BWTTY',   label: 'Valuation Category',      type: 'text',     required: true },
  { id: 'department', label: 'Department / Approval Route', type: 'dropdown', required: true,
    options: Object.keys(APPROVERS) },
  { id: 'MBRSH',   label: 'Industry Sector',         type: 'text',     required: false },
  { id: 'MATNR',   label: 'Reference Material',      type: 'text',     required: false },
  { id: 'VKORG',   label: 'Sales Organization',      type: 'text',     required: false },
  { id: 'VTWEG',   label: 'Distribution Channel',    type: 'text',     required: false },
  { id: 'MTPOS_MARA', label: 'General Item Category Group', type: 'text', required: false },
  { id: 'SKTOF',   label: 'Cash Discount Indicator', type: 'text',     required: false },
  { id: 'TAXKM',   label: 'Tax Classification',      type: 'text',     required: false },
  { id: 'MTPOS',   label: 'Item Category Group',     type: 'text',     required: false },
  { id: 'TRAGR',   label: 'Transportation Group',    type: 'text',     required: false },
  { id: 'LADGR',   label: 'Loading Group',           type: 'text',     required: false },
  { id: 'TAXIM',   label: 'Tax Indicator (Purchasing)', type: 'text',  required: false },
  { id: 'DISMM',   label: 'MRP Type',                type: 'dropdown', required: false,
    options: ['ND','PD','VB','VM','MK','MX'] },
  { id: 'PERKZ',   label: 'Period Indicator',        type: 'text',     required: false },
  { id: 'IPRKZ',   label: 'Period Indicator (Shelf Life)', type: 'text', required: false },
  { id: 'SLED_BBD',label: 'Expiration Date',         type: 'date',     required: false },
  { id: 'VERPR',   label: 'Moving Average Price',    type: 'text',     required: false },
  { id: 'PEINH',   label: 'Price Unit',              type: 'text',     required: false },
  { id: 'EKLAS',   label: 'Valuation Class (SOS)',   type: 'text',     required: false },
  { id: 'KZSEL_01', label: 'Basic Data',             type: 'checkbox', required: false },
  { id: 'KZSEL_02', label: 'Sales Data',             type: 'checkbox', required: false },
  { id: 'KZSEL_04', label: 'Purchasing Data',        type: 'checkbox', required: false },
  { id: 'KZSEL_05', label: 'MRP Data',               type: 'checkbox', required: false },
  { id: 'KZSEL_06', label: 'Accounting Data',        type: 'checkbox', required: false },
  { id: 'KZSEL_07', label: 'Costing Data',           type: 'checkbox', required: false },
  { id: 'KZSEL_09', label: 'Quality Management',     type: 'checkbox', required: false },
  { id: 'KZSEL_10', label: 'Warehouse Management',   type: 'checkbox', required: false },
  { id: 'KZSEL_12', label: 'Plant Data / Storage',   type: 'checkbox', required: false },
  { id: 'KZSEL_13', label: 'Classification',         type: 'checkbox', required: false },
  { id: 'KZSEL_14', label: 'Forecasting',            type: 'checkbox', required: false },
  { id: 'KZSEL_03', label: 'Foreign Trade',          type: 'checkbox', required: false },
  { id: 'notes',   label: 'Additional Notes',        type: 'textarea', required: false },
];

const initValues = () =>
  FIELDS.reduce((acc, f) => { acc[f.id] = f.type === 'checkbox' ? false : ''; return acc; }, {});

export default function Form({ username, onLogout }) {
  const [values, setValues]       = useState(initValues());
  const [errors, setErrors]       = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [loading, setLoading]     = useState(false);
  const [apiError, setApiError]   = useState('');

  const handleChange = (id, val) => {
    setValues(prev => ({ ...prev, [id]: val }));
    if (errors[id]) setErrors(prev => ({ ...prev, [id]: false }));
  };

  const validate = () => {
    const errs = {};
    FIELDS.forEach(f => {
      if (f.required && f.type !== 'checkbox' && !values[f.id]?.toString().trim()) errs[f.id] = true;
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      document.querySelector('.form-card')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const approver = APPROVERS[values.department];
    setLoading(true);
    setApiError('');
    const res = await submitForm({ ...values, approver });
    setLoading(false);
    if (res.submission || res.message === 'Submission created') {
      setSubmitted({ approver, department: values.department });
    } else {
      setApiError(res.message || 'Submission failed. Please try again.');
    }
  };

  const handleReset = () => { setValues(initValues()); setErrors({}); setSubmitted(null); setApiError(''); };

  const requiredFields = FIELDS.filter(f => f.required);
  const optionalFields = FIELDS.filter(f => !f.required && f.type !== 'checkbox');
  const checkboxFields = FIELDS.filter(f => f.type === 'checkbox');

  const renderField = (field) => {
    const { id, label, type, required, options, hint, maxLen } = field;
    const hasError = errors[id];

    if (type === 'checkbox') return (
      <label key={id} className="checkbox-label">
        <input type="checkbox" checked={values[id]} onChange={e => handleChange(id, e.target.checked)} />
        <span>{label}</span>
      </label>
    );

    return (
      <div key={id} className={`field-group ${hasError ? 'has-error' : ''}`}>
        <label>
          {label}
          {required && <span className="req"> *</span>}
          {hint && <span className="hint"> ({hint})</span>}
        </label>
        {type === 'text' && (
          <input type="text" value={values[id]} maxLength={maxLen} placeholder={`Enter ${label}`}
            onChange={e => handleChange(id, e.target.value)} className={hasError ? 'input-error' : ''} />
        )}
        {type === 'date' && (
          <input type="date" value={values[id]}
            onChange={e => handleChange(id, e.target.value)} className={hasError ? 'input-error' : ''} />
        )}
        {type === 'dropdown' && (
          <select value={values[id]} onChange={e => handleChange(id, e.target.value)} className={hasError ? 'input-error' : ''}>
            <option value="">-- Select --</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        )}
        {type === 'textarea' && (
          <textarea rows={3} value={values[id]} placeholder={`Enter ${label}`}
            onChange={e => handleChange(id, e.target.value)} className={hasError ? 'input-error' : ''} />
        )}
        {hasError && <span className="error-text">This field is required</span>}
      </div>
    );
  };

  if (submitted) return (
    <div className="success-wrapper">
      <div className="success-card">
        <div className="success-icon">✅</div>
        <h2>Submitted Successfully!</h2>
        <p>Your material code request has been saved to the database.</p>
        <div className="approval-info">
          <div className="approval-row"><span>Department:</span><strong>{submitted.department}</strong></div>
          <div className="approval-row"><span>Assigned Approver:</span><strong>{submitted.approver}</strong></div>
          <div className="approval-row"><span>Submitted By:</span><strong>{username}</strong></div>
        </div>
        <p className="approval-msg">👉 Form sent to <strong>{submitted.approver}</strong></p>
        <div className="btn-row">
          <button className="btn-primary" onClick={handleReset}>Submit Another</button>
          <button className="btn-secondary" onClick={onLogout}>Logout</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="form-wrapper">
      <header className="form-header">
        <div>
          <h1>📋 Material Code Opening Request</h1>
          <p>Logged in as <strong>{username}</strong></p>
        </div>
        <button className="btn-secondary" onClick={onLogout}>Logout</button>
      </header>
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {Object.keys(errors).length > 0 && (
          <div className="error-banner">⚠️ Please fill in all required fields highlighted below.</div>
        )}
        {apiError && <div className="error-banner">❌ {apiError}</div>}
        <section className="form-section">
          <h2 className="section-title"><span className="req-badge">Required Fields</span></h2>
          <div className="fields-grid">{requiredFields.map(renderField)}</div>
        </section>
        <section className="form-section">
          <h2 className="section-title">Optional Fields</h2>
          <div className="fields-grid">{optionalFields.map(renderField)}</div>
        </section>
        <section className="form-section">
          <h2 className="section-title">Views / Data Selections</h2>
          <p className="section-sub">Select the material master views to be maintained:</p>
          <div className="checkbox-grid">{checkboxFields.map(renderField)}</div>
        </section>
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={handleReset}>Reset</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
