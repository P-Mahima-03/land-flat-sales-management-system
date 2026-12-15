import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { propertyApi } from '../api/endpoints';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, MapPin, Layers, Building2, ShieldCheck, ArrowRight } from 'lucide-react';

export const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [searchType, setSearchType] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await propertyApi.search({ size: 6, sortBy: 'createdAt', direction: 'desc' });
        if (res.success && res.data?.content) {
          setFeaturedProperties(res.data.content);
        }
      } catch (err) {
        console.error('Error fetching featured properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocation) params.set('location', searchLocation);
    if (searchType) params.set('type', searchType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(rgba(15, 23, 42, 0.78), rgba(30, 58, 138, 0.85)), url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        padding: '90px 0 100px',
        textAlign: 'center',
      }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(8px)',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.88rem',
            fontWeight: 600,
            marginBottom: '20px',
            border: '1px solid rgba(255, 255, 255, 0.25)'
          }}>
            <ShieldCheck size={18} style={{ color: '#34D399' }} /> Verified Properties for Every Lifestyle
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '18px', letterSpacing: '-0.5px' }}>
            Discover Verified Land and Flats with Confidence
          </h1>

          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: '#E2E8F0', maxWidth: '720px', margin: '0 auto 36px', lineHeight: 1.6 }}>
            Explore verified land plots, apartments, and commercial properties. Schedule virtual or in-person visits, book securely, and follow your 7-stage registration progress.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} style={{
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
            flexWrap: 'wrap',
          }}>
            <div style={{ flex: '2', minWidth: '220px', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px' }}>
              <MapPin size={20} style={{ color: 'var(--accent)' }} />
              <input
                type="text"
                placeholder="Enter city, area, state, or PIN code"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.98rem', color: 'var(--text-main)' }}
              />
            </div>

            <div style={{ flex: '1', minWidth: '160px', borderLeft: '1px solid var(--border)', padding: '6px 10px' }}>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.95rem', color: 'var(--text-main)', background: 'transparent' }}
              >
                <option value="">Choose Property Type</option>
                <option value="LAND">Land / Plots</option>
                <option value="FLAT">Flats / Apartments</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
              <Search size={18} /> Find Properties
            </button>
          </form>
        </div>
      </section>

      {/* Quick Category Navigation */}
      <section style={{ marginTop: '-40px', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <Link to="/lands" className="card card-hover" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', background: 'white' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers size={32} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>Land & Plots</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Explore residential plots, agricultural land, and commercial sites with survey details</p>
                <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
                  Explore Land Listings <ArrowRight size={14} />
                </span>
              </div>
            </Link>

            <Link to="/flats" className="card card-hover" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', background: 'white' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={32} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>Flats & Apartments</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Discover modern apartments, gated communities, and spacious homes with premium amenities</p>
                <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
                  Explore Flat Listings <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Properties Section */}
      <section style={{ padding: '80px 0 60px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="badge badge-flat" style={{ marginBottom: '8px' }}>Featured Collection</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>Discover Properties Worth Exploring</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Browse carefully selected, verified properties ready for your next move</p>
            </div>
            <Link to="/properties" className="btn btn-outline-primary btn-sm">
              Browse All Properties ({featuredProperties.length})
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading available properties..." />
          ) : featuredProperties.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', background: 'white', borderRadius: 'var(--radius-lg)' }}>
              No properties are available right now. Please check back soon.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px' }}>
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Workflow Section */}
      <section style={{ backgroundColor: 'white', padding: '80px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 52px' }}>
            <span className="badge badge-land" style={{ marginBottom: '8px' }}>A Clear and Simple Process</span>
            <h2 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--primary)' }}>Your Journey to Property Ownership</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '8px' }}>
              Track every stage, from exploring properties to completing your ownership registration, with clear updates.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '30px' }}>
            {/* Step 1 */}
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontWeight: 800, fontSize: '1.25rem' }}>
                1
              </div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>Explore Available Properties</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Filter land plots and flats by location, budget, road access, and amenities with clear ownership title verification.
              </p>
            </div>

            {/* Step 2 */}
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontWeight: 800, fontSize: '1.25rem' }}>
                2
              </div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>Plan Your Property Visit</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Request online video walk-throughs or in-person site visits with instant owner confirmations and Google Meet links.
              </p>
            </div>

            {/* Step 3 */}
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontWeight: 800, fontSize: '1.25rem' }}>
                3
              </div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>Secure Your Property Booking</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Submit a booking offer. Once the owner accepts, the deal safely moves to IN_PROGRESS, preventing conflicting bids.
              </p>
            </div>

            {/* Step 4 */}
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontWeight: 800, fontSize: '1.25rem' }}>
                4
              </div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>7-Stage Registration</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Track document collection, identity checks, and registrar appointment live until ownership transfer is completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section style={{ padding: '70px 0', backgroundColor: 'var(--primary-dark)', color: 'white' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '780px' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '16px' }}>
            Are You a Landowner or Flat Owner?
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '32px' }}>
            List your properties with verified legal documents, manage incoming booking inquiries, schedule customer visits, and supervise your deal pipeline seamlessly.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register?role=ROLE_OWNER" className="btn btn-accent btn-lg">
              List Your Property with Us
            </Link>
            <Link to="/contact" className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: '#475569' }}>
              Talk to Our Real Estate Experts
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
