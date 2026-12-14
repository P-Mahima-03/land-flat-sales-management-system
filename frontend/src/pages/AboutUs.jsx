import React from 'react';
import { ShieldCheck, FileCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutUs = () => {
  return (
    <div style={{ padding: '60px 0 100px' }}>
      <div className="container" style={{ maxWidth: '980px' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span className="badge badge-flat" style={{ marginBottom: '10px' }}>Our Mission</span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>
            Transforming Land & Flat Transactions with Total Transparency
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '720px', margin: '0 auto', lineHeight: 1.6 }}>
            We provide a verified marketplace bridging genuine property owners and buyers, ensuring all deeds, survey numbers, and legal sanctions are audited before deals progress.
          </p>
        </div>

        {/* Feature Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', marginBottom: '60px' }}>
          <div className="card" style={{ padding: '28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <ShieldCheck size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>100% Document Verification</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Every listing undergoes rigorous document verification including Title Deed chain, Encumbrance Certificates, BDA/DTCP/HMDA layout approvals, and property tax clearances.
            </p>
          </div>

          <div className="card" style={{ padding: '28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <FileCheck size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>7-Stage Registration Tracker</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Our proprietary deal tracking system keeps buyers and sellers updated at every milestone, from token agreement to final registrar appointment and document handover.
            </p>
          </div>

          <div className="card" style={{ padding: '28px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Users size={26} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Zero Conflicting Bids</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Once an owner accepts a booking, the property deal moves into IN_PROGRESS status and is reserved, eliminating double-selling and predatory bidding.
            </p>
          </div>
        </div>

        {/* Legal Disclaimer Box */}
        <div style={{ padding: '24px 28px', background: '#F8FAFC', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '50px' }}>
          <h4 style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '8px' }}>Important Regulatory Note</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            This application tracks the property deal and registration milestones between buyer and seller. Official government land and apartment registrations and stamp duty payments occur in compliance with local state revenue and registration departments.
          </p>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link to="/properties" className="btn btn-primary btn-lg">Browse Verified Properties</Link>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
