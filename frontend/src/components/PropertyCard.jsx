import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, BedDouble, Bath, Maximize2 } from 'lucide-react';
import { getImageUrl, propertyApi } from '../api/endpoints';
import CompareButton from './CompareButton';
import { useAuth } from '../context/AuthContext';

export const formatPrice = (price) => {
  if (!price && price !== 0) return 'Price on Request';
  const val = Number(price);
  if (val >= 10000000) {
    return `₹ ${(val / 10000000).toFixed(2)} Cr`;
  } else if (val >= 100000) {
    return `₹ ${(val / 100000).toFixed(2)} Lakh`;
  }
  return `₹ ${val.toLocaleString('en-IN')}`;
};

export const PropertyCard = ({ property, onFavouriteToggle }) => {
  const { user } = useAuth();
  const [isFav, setIsFav] = useState(property?.favourite || false);
  const [favLoading, setFavLoading] = useState(false);
  const [favError, setFavError] = useState('');
  useEffect(() => setIsFav(Boolean(property?.favourite)), [property?.id, property?.favourite]);

  const primaryImage = property?.images?.find((img) => img.isPrimary)?.imageUrl ||
    property?.images?.[0]?.imageUrl ||
    (property?.propertyType === 'LAND'
      ? 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop'
      : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop');

  const handleToggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setFavError('');
    setFavLoading(true);
    try {
      const res = await propertyApi.toggleFavourite(property.id);
      if (res.success) {
        setIsFav(res.data);
        if (onFavouriteToggle) onFavouriteToggle(property.id, res.data);
      }
    } catch (err) {
      setFavError(err.message || 'Unable to update favourites');
    } finally {
      setFavLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="badge badge-available">Available</span>;
      case 'UNDER_OFFER':
        return <span className="badge badge-under-offer">Under Offer</span>;
      case 'BOOKED':
        return <span className="badge badge-booked">Booked</span>;
      case 'SOLD':
        return <span className="badge badge-sold">Sold</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="card card-hover property-card">
      <div className="property-card-image-wrap">
        <img
          src={getImageUrl(primaryImage)}
          alt={property.title}
          className="property-card-img"
          loading="lazy"
        />

        <div className="property-card-badges">
          <span className={`badge ${property.propertyType === 'LAND' ? 'badge-land' : 'badge-flat'}`}>
            {property.propertyType}
          </span>
          {getStatusBadge(property.status)}
          {property.featured && (
            <span className="badge" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
              Featured
            </span>
          )}
        </div>

        <button
          className={`property-fav-btn ${isFav ? 'active' : ''}`}
          onClick={handleToggleFav}
          disabled={favLoading}
          type="button"
          aria-pressed={isFav}
          title={isFav ? 'Remove from favourites' : 'Save to favourites'}
        >
          <Heart size={18} fill={isFav ? '#EF4444' : 'none'} color={isFav ? '#EF4444' : 'currentColor'} />
        </button>
      </div>

      <div className="property-card-body">
        {favError && <p role="alert">{favError}</p>}
        <CompareButton propertyId={property.id} />
        <div className="property-card-price">{formatPrice(property.price)}</div>
        <h3 className="property-card-title" title={property.title}>
          <Link to={`/properties/${property.id}`}>{property.title}</Link>
        </h3>
        <div className="property-card-location" title={`${[property.location, property.city, property.district, property.state].filter(Boolean).join(', ')}${property.pinCode ? ` - ${property.pinCode}` : ''}`}>
          <MapPin size={15} style={{ flexShrink: 0, color: 'var(--accent)' }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {[property.location, property.city, property.state].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
            {property.pinCode ? ` - ${property.pinCode}` : ''}
          </span>
        </div>

        {/* Dynamic specifications based on property type */}
        <div className="property-specs-grid">
          {property.propertyType === 'LAND' ? (
            <>
              <div className="spec-item">
                <span className="spec-label">Area</span>
                <span className="spec-val">
                  {property.landDetails?.landArea} {property.landDetails?.areaUnit?.replace('_', ' ')}
                </span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Type</span>
                <span className="spec-val">{property.landDetails?.landType || 'Plots'}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Facing</span>
                <span className="spec-val">{property.landDetails?.facingDirection || 'East'}</span>
              </div>
            </>
          ) : (
            <>
              <div className="spec-item">
                <span className="spec-label">BHK</span>
                <span className="spec-val" style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                  <BedDouble size={14} /> {property.flatDetails?.bhk} BHK
                </span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Baths</span>
                <span className="spec-val" style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                  <Bath size={14} /> {property.flatDetails?.bathrooms}
                </span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Area</span>
                <span className="spec-val" style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                  <Maximize2 size={13} /> {property.flatDetails?.totalAreaSqFt} sqft
                </span>
              </div>
            </>
          )}
        </div>

        <div className="property-card-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Listed by {property.owner?.fullName?.split(' ')[0] || 'Owner'}
          </span>
          <Link to={`/properties/${property.id}`} className="btn btn-outline-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
