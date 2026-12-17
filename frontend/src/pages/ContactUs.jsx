import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export const ContactUs = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div style={{ padding: '60px 0 100px' }}>
      <div className="container" style={{ maxWidth: '980px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span className="badge badge-flat" style={{ marginBottom: '8px' }}>Get in Touch</span>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '12px' }}>
            Contact Our Real Estate Advisory Team
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
            Have questions regarding land survey records, flat approvals, or scheduling a site visit? Our team is here to assist.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '40px', alignItems: 'flex-start' }}>
          {/* Contact Details */}
          <div>
            <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '20px' }}>Headquarters</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Office Location</h5>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                      9th Floor, Tech Hub Tower, Cyber City, Madhapur, Hyderabad, Telangana 500081
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Customer Helpline</h5>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>+91 98765 43210 / +91 80 4455 6677</p>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>Mon - Sat, 9:00 AM - 7:00 PM IST</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <h5 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Email Inquiries</h5>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>support@landflatsales.com</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>verifications@landflatsales.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="card" style={{ padding: '32px', background: 'white' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '18px' }}>
              Send an Inquiry Message
            </h3>

            {submitted ? (
              <div style={{ padding: '28px', textAlign: 'center', background: 'var(--success-light)', borderRadius: 'var(--radius-md)', color: 'var(--success)' }}>
                <CheckCircle2 size={40} style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '6px' }}>Message Received!</h4>
                <p style={{ fontSize: '0.9rem' }}>Thank you for reaching out. One of our property specialists will contact you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Anand Varma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Inquiry regarding Whitefield Villa Plot survey # 142"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Your Message</label>
                  <textarea
                    maxLength={1000}
                    rows="4"
                    required
                    className="form-control"
                    placeholder="Describe your requirement, preferred location, or deal inquiry..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <span style={{ display: 'block', textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px' }}>
                    {message.length}/1000 characters
                  </span>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  <Send size={16} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
