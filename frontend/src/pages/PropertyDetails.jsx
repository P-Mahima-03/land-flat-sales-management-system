import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { propertyApi, bookingApi, visitApi, getImageUrl } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatPrice } from '../components/PropertyCard';
import {recordView} from '../utils/recentViews';
import ViewingChecklist from '../components/ViewingChecklist';
import AreaConverter from '../components/AreaConverter';
import BuyerBudget from '../components/BuyerBudget';
import ViewingNotes from '../components/ViewingNotes';
import {displayFact,roadDescription,communityDescription} from '../utils/listingFacts';
import RentalYield from '../components/RentalYield';
import OfferPlanner from '../components/OfferPlanner';
import RunningCosts from '../components/RunningCosts';
import PaymentSchedule from '../components/PaymentSchedule';
import Appreciation from '../components/Appreciation';
import PurchaseBreakdown from '../components/PurchaseBreakdown';
import ConstructionBudget from '../components/ConstructionBudget';
import SavingsTimeline from '../components/SavingsTimeline';
import ResaleProceeds from '../components/ResaleProceeds';
import RenovationAllowance from '../components/RenovationAllowance';
import LoanStress from '../components/LoanStress';
import CashReserve from '../components/CashReserve';
import JointPurchase from '../components/JointPurchase';
import BreakEvenRent from '../components/BreakEvenRent';
import LoanPlanner from '../components/LoanPlanner';
import PurchaseEstimate from '../components/PurchaseEstimate';
import './PropertyDetails.css';
import { printPropertyDetails } from '../utils/propertyPrint';
import {
  copyPropertyLink,
  copyTextToClipboard,
  getPropertyAddressFeedback,
  getPropertyLinkFeedback,
  scheduleCopyFeedbackClear
} from '../utils/propertyLink';
import {
  MapPin, Heart, Calendar, Video, CheckCircle2, ShieldCheck, Share2, Copy, Printer,
  FileText, Building2, Layers, Phone, Mail
} from 'lucide-react';

export const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [shareResult, setShareResult] = useState(null);
  const [addressCopyResult, setAddressCopyResult] = useState(null);
  const fallbackLinkInput = useRef(null);
  const addressText = useRef(null);
  const fallbackAddressInput = useRef(null);

  // Modals state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingOfferPrice, setBookingOfferPrice] = useState('');
  const [bookingTokenAmount, setBookingTokenAmount] = useState('');
  const [bookingNote, setBookingNote] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const [minVisitDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitType, setVisitType] = useState('OFFLINE');
  const [visitDate, setVisitDate] = useState('');
  const [visitTimeSlot, setVisitTimeSlot] = useState('10:00 AM - 11:30 AM');
  const [visitNotes, setVisitNotes] = useState('');
  const [visitLoading, setVisitLoading] = useState(false);
  const [visitSuccess, setVisitSuccess] = useState(false);
  const [visitError, setVisitError] = useState('');

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const res = await propertyApi.getById(id);
        if (res.success && res.data) {
          setProperty(res.data);
          try { recordView(res.data); } catch { /* Local storage may be disabled. */ }
          setBookingOfferPrice(res.data.price);
        }
      } catch (err) {
        console.error('Failed to load property details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  useEffect(() => {
    if (shareResult?.status !== 'copied') return undefined;
    return scheduleCopyFeedbackClear(setShareResult);
  }, [shareResult]);

  useEffect(() => {
    if (shareResult?.status === 'fallback') {
      fallbackLinkInput.current?.focus();
      fallbackLinkInput.current?.select();
    }
  }, [shareResult]);

  useEffect(() => {
    if (addressCopyResult?.status !== 'copied') return undefined;
    return scheduleCopyFeedbackClear(setAddressCopyResult);
  }, [addressCopyResult]);

  useEffect(() => {
    if (addressCopyResult?.status === 'fallback') {
      fallbackAddressInput.current?.focus();
      fallbackAddressInput.current?.select();
    }
  }, [addressCopyResult]);

  const handleShareProperty = async () => {
    setShareResult(await copyPropertyLink(window.location.href));
  };

  const handleCopyAddress = async () => {
    setAddressCopyResult(await copyTextToClipboard(addressText.current?.textContent || ''));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    setBookingLoading(true);
    setBookingError('');
    try {
      const res = await bookingApi.create({
        propertyId: property.id,
        offerPrice: bookingOfferPrice || property.price,
        tokenAmount: bookingTokenAmount || null,
        customerNote: bookingNote,
      });
      if (res.success) {
        setBookingSuccess(true);
        setTimeout(() => {
          setShowBookingModal(false);
          navigate('/customer/dashboard?tab=bookings');
        }, 1800);
      }
    } catch (err) {
      setBookingError(err.message || 'Failed to submit booking request');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (!visitDate) {
      setVisitError('Please select a visit date');
      return;
    }
    setVisitLoading(true);
    setVisitError('');
    try {
      const res = await visitApi.schedule({
        propertyId: property.id,
        visitType,
        preferredDate: visitDate,
        preferredTimeSlot: visitTimeSlot,
        customerNotes: visitNotes,
      });
      if (res.success) {
        setVisitSuccess(true);
        setTimeout(() => {
          setShowVisitModal(false);
          navigate('/customer/dashboard?tab=visits');
        }, 1800);
      }
    } catch (err) {
      setVisitError(err.message || 'Failed to schedule visit');
    } finally {
      setVisitLoading(false);
    }
  };

  const handleToggleFav = async () => {
    if (!user) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    try {
      const res = await propertyApi.toggleFavourite(property.id);
      if (res.success) {
        setProperty((prev) => ({ ...prev, favourite: res.data }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading property details..." />;
  }

  if (!property) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2>Property Not Found</h2>
        <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>The requested listing may have been removed or is unavailable.</p>
        <Link to="/properties" className="btn btn-primary">Browse Available Properties</Link>
      </div>
    );
  }

  const imagesList = property.images && property.images.length > 0
    ? property.images
    : [{ id: 0, imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop', caption: 'Property Photo' }];

  const amenitiesList = property.flatDetails?.amenities
    ? property.flatDetails.amenities.split(',').map((s) => s.trim())
    : [];

  const isOwnerOfThis = user && property.owner && user.id === property.owner.id;
  const shareFeedback = getPropertyLinkFeedback(shareResult?.status);
  const addressFeedback = getPropertyAddressFeedback(addressCopyResult?.status);

  return (
    <div className="property-details-page" style={{ padding: '40px 0 80px' }}>
      <div className="container property-details-container">
        {/* Breadcrumb & Top Bar */}
        <div className="property-details-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <Link to="/">Home</Link> &gt; <Link to="/properties">Properties</Link> &gt; <Link to={property.propertyType === 'LAND' ? '/lands' : '/flats'}>{property.propertyType === 'LAND' ? 'Land' : 'Flats'}</Link> &gt; <span>{property.title}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={handleShareProperty}
              className="btn btn-outline btn-sm"
              style={{ display: 'flex', gap: '6px' }}
            >
              <Share2 size={16} /> Share Property
            </button>
            <button
              type="button"
              onClick={() => printPropertyDetails()}
              className="btn btn-outline btn-sm"
              style={{ display: 'flex', gap: '6px' }}
            >
              <Printer size={16} /> Print Details
            </button>
            <button
              onClick={handleToggleFav}
              className={`btn btn-outline btn-sm ${property.favourite ? 'active' : ''}`}
              style={{ display: 'flex', gap: '6px', color: property.favourite ? '#EF4444' : 'inherit' }}
            >
              <Heart size={16} fill={property.favourite ? '#EF4444' : 'none'} color={property.favourite ? '#EF4444' : 'currentColor'} />
              {property.favourite ? 'Saved' : 'Save'}
            </button>
            {shareFeedback && (
              <span
                role={shareFeedback.role}
                aria-live="polite"
                style={{ color: shareResult.status === 'copied' ? 'var(--success)' : 'var(--text-muted)', fontSize: '0.85rem' }}
              >
                {shareFeedback.message}
              </span>
            )}
            {shareResult?.status === 'fallback' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexBasis: '100%', minWidth: 0 }}>
                <input
                  ref={fallbackLinkInput}
                  type="text"
                  className="form-control"
                  aria-label="Property listing link"
                  readOnly
                  value={shareResult.url}
                  onFocus={(event) => event.target.select()}
                  style={{ minWidth: 0, maxWidth: '100%' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Title, Badges, Price Header */}
        <div className="property-details-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
              <span className={`badge ${property.propertyType === 'LAND' ? 'badge-land' : 'badge-flat'}`}>
                {property.propertyType}
              </span>
              <span className={`badge ${property.status === 'AVAILABLE' ? 'badge-available' : property.status === 'UNDER_OFFER' ? 'badge-under-offer' : 'badge-sold'}`}>
                {property.status}
              </span>
              <span className="badge badge-approved" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={14} /> Admin Verified
              </span>
            </div>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.2, marginBottom: '6px' }}>
              {property.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.95rem', flexWrap: 'wrap' }}>
              <MapPin size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span ref={addressText} style={{ minWidth: 0 }}>
                <span>{property.address}</span>
                {property.location && <span>, {property.location}</span>}
                {property.city && property.city !== property.location && <span>, {property.city}</span>}
                {property.district && <span> ({property.district} Dist)</span>}
                {property.state && <span>, {property.state}</span>}
                {property.pinCode && <span> - {property.pinCode}</span>}
              </span>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 8px', fontSize: '0.78rem' }}
              >
                <Copy size={14} /> Copy Address
              </button>
              {addressFeedback && (
                <span role={addressFeedback.role} aria-live="polite" style={{ fontSize: '0.82rem' }}>
                  {addressFeedback.message}
                </span>
              )}
              {addressCopyResult?.status === 'fallback' && (
                <input
                  ref={fallbackAddressInput}
                  type="text"
                  className="form-control"
                  aria-label="Property address"
                  readOnly
                  value={addressCopyResult.text}
                  onFocus={(event) => event.target.select()}
                  style={{ flexBasis: '100%', minWidth: 0, maxWidth: '100%' }}
                />
              )}
            </div>
          </div>

          <div className="property-details-price" style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--primary)' }}>
              {formatPrice(property.price)}
            </div>
            {property.landDetails?.pricePerUnit && (
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                ₹ {property.landDetails.pricePerUnit.toLocaleString('en-IN')} per {property.landDetails.areaUnit?.replace('_', ' ')}
              </span>
            )}
          </div>
        </div>

        {/* Image Gallery */}
        <div className="property-details-gallery" style={{ marginBottom: '40px' }}>
          <div style={{ height: '480px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative', backgroundColor: '#0F172A', marginBottom: '12px' }}>
            <img
              src={getImageUrl(imagesList[activeImageIdx]?.imageUrl)}
              alt="Property"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {imagesList.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => setActiveImageIdx((activeImageIdx - 1 + imagesList.length) % imagesList.length)}
                  style={{ position: 'absolute', top: '50%', left: '16px', transform: 'translateY(-50%)', backgroundColor: 'rgba(15, 23, 42, 0.75)', color: '#fff', border: 'none', borderRadius: '50%', width: '42px', height: '42px', fontSize: '28px', cursor: 'pointer' }}
                >
                  &#8249;
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setActiveImageIdx((activeImageIdx + 1) % imagesList.length)}
                  style={{ position: 'absolute', top: '50%', right: '16px', transform: 'translateY(-50%)', backgroundColor: 'rgba(15, 23, 42, 0.75)', color: '#fff', border: 'none', borderRadius: '50%', width: '42px', height: '42px', fontSize: '28px', cursor: 'pointer' }}
                >
                  &#8250;
                </button>
              </>
            )}

            <span
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.8)',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: 600
              }}
            >
              {activeImageIdx + 1} / {imagesList.length}
            </span>
          </div>

          {imagesList.length > 1 && (
            <div className="property-details-gallery-thumbnails" style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {imagesList.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  style={{
                    width: '100px',
                    height: '70px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: activeImageIdx === idx ? '3px solid var(--accent)' : '2px solid transparent',
                    opacity: activeImageIdx === idx ? 1 : 0.7,
                    flexShrink: 0,
                    transition: 'all 0.2s'
                  }}
                >
                  <img src={getImageUrl(img.imageUrl)} alt="Thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content & Sidebar Grid */}
        <div className="property-details-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '36px', alignItems: 'flex-start' }}>
          {/* Main Info Column */}
          <div>
            {/* Description Card */}
            <div className="card" style={{ padding: '28px', marginBottom: '32px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '14px', color: 'var(--primary)' }}>
                Property Overview & Description
              </h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.98rem', whiteSpace: 'pre-line' }}>
                {property.description}
              </p>
            </div>

            {/* Land Specific Details */}
            {property.propertyType === 'LAND' && property.landDetails && (
              <div className="card" style={{ padding: '28px', marginBottom: '32px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={22} style={{ color: 'var(--accent)' }} /> Land & Plot Specifications
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Land Area</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.landDetails.landArea} {property.landDetails.areaUnit?.replace('_', ' ')}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Land Type</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.landDetails.landType}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Road Access</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{roadDescription(property.landDetails.roadAccessWidth,property.landDetails.roadAccessType)}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Facing Direction</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{displayFact(property.landDetails.facingDirection)}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Survey Number</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{displayFact(property.landDetails.surveyNumber)}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Gated Community</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{communityDescription(property.landDetails.gatedCommunity)}</p>
                  </div>
                </div>

                {property.landDetails.approvalsInfo && (
                  <div style={{ marginTop: '20px', padding: '14px', background: '#F8FAFC', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Government Approvals & Sanctions:</strong>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '4px' }}>{property.landDetails.approvalsInfo}</p>
                  </div>
                )}
              </div>
            )}

            {/* Flat Specific Details */}
            {property.propertyType === 'FLAT' && property.flatDetails && (
              <div className="card" style={{ padding: '28px', marginBottom: '32px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 size={22} style={{ color: 'var(--accent)' }} /> Flat & Apartment Specifications
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Apartment Name</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.apartmentName}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Bedrooms / BHK</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.bhk} BHK</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Bathrooms</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.bathrooms}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Super Built-Up Area</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.totalAreaSqFt} sq. ft.</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Floor Position</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>Floor {property.flatDetails.floorNumber} of {property.flatDetails.totalFloors}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Furnishing Status</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.furnishingStatus?.replace('_', ' ')}</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Parking</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{property.flatDetails.parking} Parking</p>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Monthly Maintenance</span>
                    <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>₹ {displayFact(property.flatDetails.maintenanceChargesMonthly)}</p>
                  </div>
                </div>

                {/* Amenities */}
                {amenitiesList.length > 0 && (
                  <div style={{ marginTop: '24px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px', color: 'var(--primary)' }}>
                      Apartment Amenities & Facilities
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {amenitiesList.map((amenity, idx) => (
                        <span key={idx} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 14px',
                          borderRadius: 'var(--radius-md)',
                          background: '#EFF6FF',
                          color: '#1E3A8A',
                          fontSize: '0.88rem',
                          fontWeight: 600
                        }}>
                          <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} /> {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Ownership Documents Verification Badge */}
            <div className="card" style={{ padding: '28px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ padding: '8px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: 'var(--radius-md)' }}>
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>Legal Ownership Document Verification</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Documents verified by portal administration</p>
                </div>
              </div>

              {property.documents && property.documents.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {property.documents.map((doc) => (
                    <div key={doc.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 14px',
                      background: '#F8FAFC',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)'
                    }}>
                      <FileText size={20} style={{ color: 'var(--primary)' }} />
                      <div style={{ overflow: 'hidden' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {doc.documentName}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: doc.verified ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                          {doc.verified ? '✓ Verified Title' : 'Pending Verification'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Primary title deed and ownership proofs registered with portal administrator.
                </p>
              )}
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="property-details-sidebar" style={{ position: 'sticky', top: '90px' }}>
            <div className="property-details-print-hidden">
              <AreaConverter property={property} />
              <PurchaseEstimate price={property.price} />
              <LoanPlanner key={property.id} price={property.price} />
              <BreakEvenRent key={`breakEvenRent-${property.id}`} price={property.price} />
              <JointPurchase key={`jointPurchase-${property.id}`} price={property.price} />
              <CashReserve key={`cashReserve-${property.id}`} price={property.price} />
              <LoanStress key={`loanStress-${property.id}`} price={property.price} />
              <Appreciation key={`appreciation-${property.id}`} price={property.price} />
              <RenovationAllowance key={`renovationAllowance-${property.id}`} price={property.price} />
              <ResaleProceeds key={`resaleProceeds-${property.id}`} price={property.price} />
              <SavingsTimeline key={`savingsTimeline-${property.id}`} price={property.price} />
              <ConstructionBudget key={`constructionBudget-${property.id}`} price={property.price} />
              <PurchaseBreakdown key={`purchaseBreakdown-${property.id}`} price={property.price} />
              <PaymentSchedule key={`paymentSchedule-${property.id}`} price={property.price} />
              <RunningCosts key={`runningCosts-${property.id}`} price={property.price} />
              <OfferPlanner key={`offerPlanner-${property.id}`} price={property.price} />
              <RentalYield key={`rentalYield-${property.id}`} price={property.price} />
              <BuyerBudget key={`budget-${property.id}`} price={property.price} />
              <ViewingChecklist key={`check-${property.id}`} id={property.id} />
              <ViewingNotes key={`notes-${property.id}`} id={property.id} />
            </div>
            {/* Booking & Visit Card */}
            <div className="card property-details-print-hidden" style={{ padding: '24px', marginBottom: '24px' }}>
              <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Offered Price</span>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>
                  {formatPrice(property.price)}
                </div>
              </div>

              {property.status === 'AVAILABLE' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {!isOwnerOfThis && (
                    <>
                      <button
                        onClick={() => setShowBookingModal(true)}
                        className="btn btn-primary btn-lg"
                        style={{ width: '100%' }}
                      >
                        Book Property Now
                      </button>

                      <button
                        onClick={() => setShowVisitModal(true)}
                        className="btn btn-outline-primary btn-lg"
                        style={{ width: '100%' }}
                      >
                        <Calendar size={18} /> Schedule Visit (Online/Offline)
                      </button>
                    </>
                  )}

                  {isOwnerOfThis && (
                    <div style={{ padding: '12px', background: '#EFF6FF', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: 'var(--primary)', textAlign: 'center' }}>
                      You are the owner of this property. Manage bookings and visits in your Owner Dashboard.
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ padding: '16px', background: '#FFFBEB', borderRadius: 'var(--radius-md)', color: '#B45309', textAlign: 'center', fontSize: '0.95rem', fontWeight: 600 }}>
                  This property is currently {property.status}. New booking requests are paused.
                </div>
              )}
            </div>

            {/* Owner Info Card */}
            <div className="card" style={{ padding: '24px' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px', color: 'var(--primary)' }}>
                Listed by Owner
              </h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800
                }}>
                  {property.owner?.fullName?.charAt(0) || 'O'}
                </div>
                <div>
                  <h5 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{property.owner?.fullName || 'Owner name not provided'}</h5>
                  <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>✓ Verified Property Seller</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={15} style={{ color: 'var(--accent)' }} /> {displayFact(property.owner?.phone)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={15} style={{ color: 'var(--accent)' }} /> {displayFact(property.owner?.email)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Book Property Modal */}
      <Modal isOpen={showBookingModal} onClose={() => setShowBookingModal(false)} title="Book Property - Submit Offer">
        {bookingSuccess ? (
          <div style={{ textAlign: 'center', padding: '24px 10px' }}>
            <div style={{ width: '56px', height: '56px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>Booking Request Received!</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Your booking offer for "{property.title}" has been recorded. The owner and admin have been notified. Redirecting to your dashboard...
            </p>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit}>
            {bookingError && (
              <div style={{ padding: '10px 14px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.88rem' }}>
                {bookingError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Property Title</label>
              <input type="text" className="form-control" value={property.title} disabled style={{ background: '#F8FAFC' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Offer Price (₹)</label>
              <input
                type="number"
                className="form-control"
                value={bookingOfferPrice}
                onChange={(e) => setBookingOfferPrice(e.target.value)}
                placeholder="Enter offered price"
                required
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Listed price: {formatPrice(property.price)}</span>
            </div>

            <div className="form-group">
              <label className="form-label">Token Advance Amount (Optional ₹)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 50000"
                value={bookingTokenAmount}
                onChange={(e) => setBookingTokenAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Note / Message to Property Owner</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="e.g. Interested in immediate closing. Bank loan pre-approved."
                value={bookingNote}
                onChange={(e) => setBookingNote(e.target.value)}
              />
            </div>

            <div style={{ background: '#EFF6FF', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', color: '#1E3A8A', marginBottom: '20px' }}>
              <strong>Notice:</strong> Submitting a booking creates a PENDING deal request. Once the owner accepts, the deal moves to IN_PROGRESS and registration tracking commences.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setShowBookingModal(false)} className="btn btn-outline btn-sm">Cancel</button>
              <button type="submit" disabled={bookingLoading} className="btn btn-primary btn-sm">
                {bookingLoading ? 'Submitting...' : 'Confirm Booking Offer'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Schedule Visit Modal */}
      <Modal isOpen={showVisitModal} onClose={() => setShowVisitModal(false)} title="Schedule Property Visit">
        {visitSuccess ? (
          <div style={{ textAlign: 'center', padding: '24px 10px' }}>
            <div style={{ width: '56px', height: '56px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>Visit Request Submitted!</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Your visit request has been sent to the property owner. You will receive a confirmation and meeting details shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleVisitSubmit}>
            {visitError && (
              <div style={{ padding: '10px 14px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.88rem' }}>
                {visitError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Visit Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setVisitType('OFFLINE')}
                  className={`btn ${visitType === 'OFFLINE' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ display: 'flex', gap: '8px' }}
                >
                  <MapPin size={18} /> In-Person Site Visit
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType('ONLINE')}
                  className={`btn ${visitType === 'ONLINE' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ display: 'flex', gap: '8px' }}
                >
                  <Video size={18} /> Online Video Tour
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Date</label>
              <input
                type="date"
                min={minVisitDate}
                className="form-control"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Time Slot</label>
              <select
                className="form-control"
                value={visitTimeSlot}
                onChange={(e) => setVisitTimeSlot(e.target.value)}
              >
                <option value="10:00 AM - 11:30 AM">Morning (10:00 AM - 11:30 AM)</option>
                <option value="12:00 PM - 01:30 PM">Noon (12:00 PM - 01:30 PM)</option>
                <option value="03:00 PM - 04:30 PM">Afternoon (03:00 PM - 04:30 PM)</option>
                <option value="05:00 PM - 06:30 PM">Evening (05:00 PM - 06:30 PM)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Questions or Instructions</label>
              <textarea
                className="form-control"
                rows="2"
                placeholder={visitType === 'ONLINE' ? 'e.g. Please show the balcony view and kitchen during video call' : 'e.g. I will arrive with my architect'}
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setShowVisitModal(false)} className="btn btn-outline btn-sm">Cancel</button>
              <button type="submit" disabled={visitLoading} className="btn btn-primary btn-sm">
                {visitLoading ? 'Scheduling...' : 'Request Visit Appointment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default PropertyDetails;
