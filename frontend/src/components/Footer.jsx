import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Col */}
          <div className="footer-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '38px', height: '38px', background: 'var(--accent)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Building2 size={22} />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>Land & Flat Sales</span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '18px', maxWidth: '320px' }}>
              Production-ready real estate marketplace connecting verified landowners, apartment sellers, and property seekers with end-to-end deal and registration tracking.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981', fontSize: '0.85rem', fontWeight: 600 }}>
              <ShieldCheck size={18} /> 100% Verified Legal Documents
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home Portal</Link></li>
              <li><Link to="/properties">Browse All Properties</Link></li>
              <li><Link to="/lands">Residential & Commercial Plots</Link></li>
              <li><Link to="/flats">Apartments & Flats</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Support & Inquiries</Link></li>
            </ul>
          </div>

          {/* User Roles */}
          <div className="footer-col">
            <h4>Role Portals</h4>
            <ul className="footer-links">
              <li><Link to="/customer/dashboard">Buyer Dashboard</Link></li>
              <li><Link to="/owner/dashboard">Owner Listings & Deals</Link></li>
              <li><Link to="/owner/add-property">Post New Property</Link></li>
              <li><Link to="/admin/dashboard">Administrator Portal</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div className="footer-col">
            <h4>Contact Info</h4>
            <ul className="footer-links" style={{ gap: '12px' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>Cyber Towers, Hitech City, Hyderabad, 500081</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>+91 98765 43210</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>support@landflatsales.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            &copy; {CURRENT_YEAR} Land and Flat Sales Management System. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Real Estate Regulation Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
