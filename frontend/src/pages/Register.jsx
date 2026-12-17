import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, User, Key, Mail, Phone, MapPin, Eye, EyeOff } from 'lucide-react';

export const Register = () => {
  const [searchParams] = useSearchParams();
  const preSelectedRole = searchParams.get('role') === 'ROLE_OWNER' ? 'ROLE_OWNER' : 'ROLE_CUSTOMER';

  const [role, setRole] = useState(preSelectedRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordStrengthScore = [
    password.length >= 6,
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const passwordStrength = passwordStrengthScore <= 2
    ? 'Weak'
    : passwordStrengthScore <= 4
      ? 'Moderate'
      : 'Strong';
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    setLoading(true);
    try {
      const userData = await register({
        fullName,
        email,
        password,
        phone,
        address,
        role,
      });

      if (userData.role === 'ROLE_OWNER') {
        navigate('/owner/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '60px 20px', minHeight: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '36px', background: 'white' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px'
          }}>
            <Building2 size={26} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '6px' }}>Create an Account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Join the Land and Flat Sales portal</p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '18px', fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Role Selector Tabs */}
          <div className="form-group">
            <label className="form-label">I want to register as a:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRole('ROLE_CUSTOMER')}
                className={`btn ${role === 'ROLE_CUSTOMER' ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '0.88rem' }}
              >
                Buyer / Customer
              </button>
              <button
                type="button"
                onClick={() => setRole('ROLE_OWNER')}
                className={`btn ${role === 'ROLE_OWNER' ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '0.88rem' }}
              >
                Property Owner
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type="text"
                required
                className="form-control"
                placeholder="e.g. Ramesh Kumar"
                style={{ paddingLeft: '38px' }}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type="email"
                required
                className="form-control"
                placeholder="name@example.com"
                style={{ paddingLeft: '38px' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 6 characters)</label>
            <div style={{ position: 'relative' }}>
              <Key size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                className="form-control"
                placeholder="Create password"
                style={{ paddingLeft: '38px', paddingRight: '42px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                style={{ position: 'absolute', right: '12px', top: '10px', border: 'none', background: 'transparent', color: 'var(--text-light)', cursor: 'pointer', padding: '2px' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {password.length > 0 && (
            <p
              style={{
                marginTop: '-12px',
                marginBottom: '18px',
                fontSize: '0.82rem',
                color: passwordStrength === 'Strong'
                  ? 'var(--success)'
                  : passwordStrength === 'Moderate'
                    ? 'var(--warning)'
                    : 'var(--danger)',
              }}
              aria-live="polite"
            >
              Password strength: <strong>{passwordStrength}</strong>
              <br />
              Use 8+ characters with uppercase letters, numbers, and symbols for a stronger password.
            </p>
          )}

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. +91 9876543210"
                style={{ paddingLeft: '38px' }}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">City / Address</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Indiranagar, Bangalore"
                style={{ paddingLeft: '38px' }}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '12px', fontSize: '1rem' }}
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 700 }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
