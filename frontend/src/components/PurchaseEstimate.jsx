import React, { useState } from 'react';
import { estimatePurchase } from '../utils/purchaseEstimate';
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
export default function PurchaseEstimate({ price }) {
  const [deposit, setDeposit] = useState('20');
  const [registration, setRegistration] = useState('0');
  const [extras, setExtras] = useState('0');
  let result, error;
  try { result = estimatePurchase(price, deposit, registration, extras); } catch (e) { error = e.message; }
  return <section className="card" style={{ padding: 20, margin: '20px 0' }}>
    <h3>Purchase budget estimator</h3>
    <p>Enter your own estimated charges. This is not a government fee quote or a loan offer.</p>
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
      <label>Deposit (%)<input className="form-control" type="number" min="0" max="100" value={deposit} onChange={e => setDeposit(e.target.value)} /></label>
      <label>Registration and taxes (%)<input className="form-control" type="number" min="0" max="100" value={registration} onChange={e => setRegistration(e.target.value)} /></label>
      <label>Other charges (₹)<input className="form-control" type="number" min="0" value={extras} onChange={e => setExtras(e.target.value)} /></label>
    </div>
    {error ? <p role="alert">{error}</p> : <dl style={{ marginTop: 16 }}>
      <dt>Deposit</dt><dd>{money(result.upfront)}</dd>
      <dt>Estimated registration and taxes</dt><dd>{money(result.registrationCost)}</dd>
      <dt>Remaining property price</dt><dd>{money(result.remaining)}</dd>
      <dt>Initial cash required</dt><dd>{money(result.initialCash)}</dd>
      <dt>Total estimated cost</dt><dd><strong>{money(result.total)}</strong></dd>
    </dl>}
  </section>;
}
