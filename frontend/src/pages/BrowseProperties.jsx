import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { validateFilters } from '../utils/searchFilters';
import { propertyApi, locationApi } from '../api/endpoints';
import SavedSearches from '../components/SavedSearches';
import ShareSearch from '../components/ShareSearch';
import {readSort} from '../utils/searchLink';
import RecentViews from '../components/RecentViews';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Search, RotateCcw, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const BrowseProperties = ({ defaultType = null, pageTitle = 'All Available Properties' }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState('');
  const requestId = useRef(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // States & Locations Master Data
  const [statesList, setStatesList] = useState([]);

  // Filters State
  const [type, setType] = useState(defaultType || searchParams.get('type') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [selectedState, setSelectedState] = useState(searchParams.get('state') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minArea, setMinArea] = useState(searchParams.get('minArea') || '');
  const [maxArea, setMaxArea] = useState(searchParams.get('maxArea') || '');
  const [bhk, setBhk] = useState(searchParams.get('bhk') || '');
  const [sortBy, setSortBy] = useState(()=>readSort(searchParams.get('sortBy'),searchParams.get('direction')).sortBy);
  const [direction, setDirection] = useState(()=>readSort(searchParams.get('sortBy'),searchParams.get('direction')).direction);
  const [page, setPage] = useState(0);

  const firstResult = totalElements === 0 ? 0 : page * 9 + 1;
  const lastResult = Math.min((page * 9) + properties.length, totalElements);

  const activeFilterCount = [
    !defaultType && type,
    location.trim(),
    selectedState,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    (defaultType || type) !== 'LAND' && bhk
  ].filter(Boolean).length;

  const activeFilters = [
    !defaultType && type ? { key: 'type', label: `Type: ${type === 'LAND' ? 'Land / Plots' : 'Flats / Apartments'}` } : null,
    location.trim() ? { key: 'location', label: `Location: ${location.trim()}` } : null,
    selectedState ? { key: 'state', label: `State: ${selectedState}` } : null,
    minPrice ? { key: 'minPrice', label: `Min Price: ${minPrice}` } : null,
    maxPrice ? { key: 'maxPrice', label: `Max Price: ${maxPrice}` } : null,
    minArea ? { key: 'minArea', label: `Min Area: ${minArea}` } : null,
    maxArea ? { key: 'maxArea', label: `Max Area: ${maxArea}` } : null,
    (defaultType || type) !== 'LAND' && bhk ? { key: 'bhk', label: `${bhk}${bhk === '4' ? '+' : ''} BHK` } : null,
  ].filter(Boolean);

  // Load Indian States on mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await locationApi.getStates();
        if (res.success && res.data) {
          setStatesList(res.data);
        }
      } catch (err) {
        console.error('Failed to load Indian states:', err);
      }
    };
    fetchStates();
  }, []);

  const fetchProperties = useCallback(async () => {
    const id = ++requestId.current;
    const invalid = validateFilters({ minPrice, maxPrice, minArea, maxArea, location });
    setSearchError(invalid);
    if (invalid) { setLoading(false); return; }
    setLoading(true);
    try {
      const params = {
        page,
        size: 9,
        sortBy,
        direction,
      };

      if (defaultType) params.type = defaultType;
      else if (type) params.type = type;

      if (location && location.trim()) params.location = location.trim();
      if (selectedState && selectedState.trim()) params.state = selectedState.trim();
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (minArea) params.minArea = minArea;
      if (maxArea) params.maxArea = maxArea;
      if (bhk && (defaultType || type) !== 'LAND') params.bhk = bhk;

      const res = await propertyApi.search(params);
      if (id !== requestId.current) return;
      if (!res.success || !res.data) throw new Error(res.message || 'Search failed');
      if (res.success && res.data) {
        setProperties(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      }
    } catch (err) {
      if (id === requestId.current) setSearchError(err.message || 'Unable to load listings.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [type, location, selectedState, minPrice, maxPrice, minArea, maxArea, bhk, sortBy, direction, page, defaultType]);

  useEffect(() => {
    const timer = setTimeout(fetchProperties, 250);
    return () => { clearTimeout(timer); requestId.current += 1; };
  }, [fetchProperties]);

  const handleResetFilters = () => {
    if (!defaultType) setType('');
    setLocation('');
    setSelectedState('');
    setMinPrice('');
    setMaxPrice('');
    setMinArea('');
    setMaxArea('');
    setBhk('');
    setSortBy('createdAt');
    setDirection('desc');
    setPage(0);
    setSearchParams({});
  };

  const removeFilter = (filterKey) => {
    const setters = {
      type: () => setType(''),
      location: () => setLocation(''),
      state: () => setSelectedState(''),
      minPrice: () => setMinPrice(''),
      maxPrice: () => setMaxPrice(''),
      minArea: () => setMinArea(''),
      maxArea: () => setMaxArea(''),
      bhk: () => setBhk(''),
    };

    if (setters[filterKey]) {
      setters[filterKey]();
      setPage(0);
    }
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    if (val === 'price_asc') {
      setSortBy('price');
      setDirection('asc');
    } else if (val === 'price_desc') {
      setSortBy('price');
      setDirection('desc');
    } else if (val === 'area_asc') {
      setSortBy('area');
      setDirection('asc');
    } else {
      setSortBy('createdAt');
      setDirection('desc');
    }
    setPage(0);
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>
            {pageTitle}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem' }}>
            Showing {totalElements} verified listings across India ready for visit and booking
          </p>
        </div>

        {/* Filter Controls Card */}
        <div className="card" style={{ padding: '22px 24px', marginBottom: '32px', backgroundColor: 'white' }}>
          {/* Row 1: Primary Location & Keyword Filters */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', alignItems: 'flex-end', marginBottom: '16px' }}>
            {/* Search Location / Keyword */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Location / City / PIN / Keyword</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-light)' }} />
                <input
                  type="text"
                  placeholder="e.g. Bangalore, 560067, Shamshabad..."
                  className="form-control"
                  style={{ paddingLeft: '36px', paddingRight: '36px' }}
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); setPage(0); }}
                />
                {location && (
                  <button
                    type="button"
                    aria-label="Clear location search"
                    onClick={() => { setLocation(''); setPage(0); }}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', color: 'var(--text-light)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* State Filter (All 28 States & 8 UTs) */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>State / UT</label>
              <select
                className="form-control"
                value={selectedState}
                onChange={(e) => { setSelectedState(e.target.value); setPage(0); }}
              >
                <option value="">All Indian States & UTs (36)</option>
                {statesList.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Property Type Filter (if not locked to land/flat) */}
            {!defaultType && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Property Type</label>
                <select
                  className="form-control"
                  value={type}
                  onChange={(e) => { setType(e.target.value); setBhk(''); setSortBy('createdAt'); setDirection('desc'); setPage(0); }}
                >
                  <option value="">All Types (Land & Flat)</option>
                  <option value="LAND">Land / Plots</option>
                  <option value="FLAT">Flats / Apartments</option>
                </select>
              </div>
            )}

            {/* BHK Filter (Relevant for Flats) */}
            {((defaultType || type) !== 'LAND') && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Bedrooms (BHK)</label>
                <select
                  className="form-control"
                  value={bhk}
                  onChange={(e) => { setBhk(e.target.value); setPage(0); }}
                >
                  <option value="">Any BHK</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
            )}
          </div>

          {/* Row 2: Price Range, Area & Sorting */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', alignItems: 'flex-end', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
            {/* Min Price */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>Min Price (₹)</label>
              <input
                type="number"
                placeholder="Min ₹"
                className="form-control"
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setPage(0); }}
              />
            </div>

            {/* Max Price */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>Max Price (₹)</label>
              <input
                type="number"
                placeholder="Max ₹"
                className="form-control"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setPage(0); }}
              />
            </div>

            {/* Min Area */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>
                {defaultType === 'LAND' ? 'Min Area (Sq. Yards)' : defaultType === 'FLAT' ? 'Min Area (Sq. Ft)' : 'Min Area (Sq.Ft / Yds)'}
              </label>
              <input
                type="number"
                placeholder="Min Area"
                className="form-control"
                value={minArea}
                onChange={(e) => { setMinArea(e.target.value); setPage(0); }}
              />
            </div>

            {/* Max Area */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>
                {defaultType === 'LAND' ? 'Max Area (Sq. Yards)' : defaultType === 'FLAT' ? 'Max Area (Sq. Ft)' : 'Max Area (Sq.Ft / Yds)'}
              </label>
              <input
                type="number"
                placeholder="Max Area"
                className="form-control"
                value={maxArea}
                onChange={(e) => { setMaxArea(e.target.value); setPage(0); }}
              />
            </div>

            {/* Sorting */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>Sort By</label>
              <select className="form-control" value={sortBy === 'price' ? `price_${direction}` : sortBy === 'area' ? 'area_asc' : 'recent'} onChange={handleSortChange}>
                <option value="recent">Recently Added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                {(defaultType || type) === 'FLAT' && <option value="area_asc">Area: Low to High</option>}
              </select>
            </div>

            {/* Reset Button */}
            <div>
              {activeFilterCount > 0 && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px', textAlign: 'center' }}>
                  {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
                </p>
              )}
              <button onClick={handleResetFilters} className="btn btn-outline btn-sm" style={{ height: '42px', width: '100%' }}>
                <RotateCcw size={15} /> Clear Filters
              </button>
            </div>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Active filters:
            </span>
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() => removeFilter(filter.key)}
                aria-label={`Remove ${filter.label} filter`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: '1px solid var(--border)',
                  borderRadius: '999px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  padding: '6px 10px',
                  fontSize: '0.82rem',
                  cursor: 'pointer'
                }}
              >
                {filter.label}
                <X size={14} />
              </button>
            ))}
          </div>
        )}

        <ShareSearch key={JSON.stringify([type,location,selectedState,minPrice,maxPrice,minArea,maxArea,bhk,sortBy,direction])} disabled={!!validateFilters({minPrice,maxPrice,minArea,maxArea,location})} filters={{type:defaultType||type,location,state:selectedState,minPrice,maxPrice,minArea,maxArea,bhk:(defaultType||type)==='LAND'?'':bhk,sortBy,direction}} />
        <SavedSearches disabled={!!validateFilters({minPrice,maxPrice,minArea,maxArea,location})} filters={{type:defaultType||type,location,state:selectedState,minPrice,maxPrice,minArea,maxArea,bhk:(defaultType||type)==='LAND'?'':bhk,sortBy,direction}} />
        <RecentViews />
        {/* Property Grid Results */}
        {searchError ? (
          <EmptyState title="Unable to search" description={searchError} actionText="Retry" onAction={fetchProperties} />
        ) : loading ? (
          <LoadingSpinner message="Searching properties across India..." />
        ) : properties.length === 0 ? (
          <EmptyState
            title={
              defaultType === 'LAND'
                ? 'No Land Properties Found'
                : defaultType === 'FLAT'
                ? 'No Flat Properties Found'
                : 'No Properties Found'
            }
            description={
              defaultType === 'LAND'
                ? 'No land properties found matching your search criteria.'
                : defaultType === 'FLAT'
                ? 'No flat properties found matching your search criteria.'
                : 'No properties currently available in this location. Please try another location or check again later.'
            }
            actionText="Clear Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
              Showing {firstResult}-{lastResult} of {totalElements} properties
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px', marginBottom: '40px' }}>
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Page {page + 1} of {totalPages} ({totalElements} total)
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BrowseProperties;
