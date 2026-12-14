import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { bookingApi, visitApi, registrationApi, propertyApi, notificationApi, userApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import PropertyCard, { formatPrice } from '../components/PropertyCard';
import RegistrationTimeline from '../components/RegistrationTimeline';
import {
  FileCheck2, Calendar, Heart, Bell, User, Clock, CheckCircle2,
  Video, MapPin
} from 'lucide-react';

export const CustomerDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'bookings';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [selectedBookingForReg, setSelectedBookingForReg] = useState(null);
  const [registrationTracking, setRegistrationTracking] = useState(null);

  // Visits state
  const [visits, setVisits] = useState([]);

  // Favourites state
  const [favourites, setFavourites] = useState([]);

  // Notifications state
  const [notifications, setNotifications] = useState([]);

  // Profile state
  const [profile, setProfile] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const res = await userApi.getDashboardStats();
      if (res.success && res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleViewRegistration = useCallback(async (booking) => {
    try {
      const res = await registrationApi.getByBookingId(booking.id);
      if (res.success) {
        setSelectedBookingForReg(booking);
        setRegistrationTracking(res.data);
      }
    } catch (err) {
      console.warn('Registration not yet initiated:', err);
    }
  }, []);

  const loadTabData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'bookings') {
        const res = await bookingApi.getMyBookings({ size: 30 });
        if (res.success) {
          const list = res.data.content || [];
          setBookings(list);
          // If there is an in-progress booking, auto-select registration tracking
          const inProg = list.find((b) => b.status === 'IN_PROGRESS' || b.status === 'COMPLETED');
          if (inProg) {
            handleViewRegistration(inProg);
          }
        }
      } else if (activeTab === 'visits') {
        const res = await visitApi.getMyVisits({ size: 30 });
        if (res.success) setVisits(res.data.content || []);
      } else if (activeTab === 'favourites') {
        const res = await propertyApi.getMyFavourites({ size: 30 });
        if (res.success) setFavourites(res.data.content || []);
      } else if (activeTab === 'notifications') {
        const res = await notificationApi.getAll({ size: 40 });
        if (res.success) setNotifications(res.data.content || []);
      } else if (activeTab === 'profile') {
        const res = await userApi.getProfile();
        if (res.success) setProfile(res.data);
      }
    } catch (err) {
      console.error('Error loading customer tab:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, handleViewRegistration]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;
    try {
      await bookingApi.updateStatus(bookingId, { status: 'CANCELLED', remarks: 'Cancelled by customer' });
      loadStats();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await userApi.updateProfile(profile);
      if (res.success) {
        setProfile(res.data);
        await refreshUser();
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 3000);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge badge-flat">Customer Portal</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>
            Welcome back, {user?.fullName || 'Customer'}!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Track your property bookings, upcoming online/offline visits, and 7-stage registration milestones</p>
        </div>

        {/* Key Metrics Cards */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <FileCheck2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalBookings || 0}</div>
                <div className="stat-label">My Booking Requests</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#FFFBEB', color: '#B45309' }}>
                <Clock size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.inProgressDeals || 0}</div>
                <div className="stat-label">Deals In Progress</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.completedDeals || 0}</div>
                <div className="stat-label">Completed Deals</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                <Calendar size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.upcomingVisits || 0}</div>
                <div className="stat-label">Upcoming Visits</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#FEF2F2', color: '#EF4444' }}>
                <Heart size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.favouritesCount || 0}</div>
                <div className="stat-label">Saved Favourites</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#F5F3FF', color: '#7C3AED' }}>
                <Bell size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.unreadNotifications || 0}</div>
                <div className="stat-label">Unread Notifications</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs-header">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          >
            <FileCheck2 size={18} /> My Bookings & Deals ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('visits')}
            className={`tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
          >
            <Calendar size={18} /> Scheduled Visits ({visits.length})
          </button>
          <button
            onClick={() => setActiveTab('favourites')}
            className={`tab-btn ${activeTab === 'favourites' ? 'active' : ''}`}
          >
            <Heart size={18} /> Saved Favourites ({favourites.length})
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
          >
            <Bell size={18} /> Notifications
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          >
            <User size={18} /> My Profile
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <LoadingSpinner message="Loading customer records..." />
        ) : (
          <div>
            {/* 1. Bookings Tab */}
            {activeTab === 'bookings' && (
              <div>
                {bookings.length === 0 ? (
                  <EmptyState
                    title="No Property Bookings Yet"
                    description="You haven't requested any property bookings. Explore our verified land plots and flats to get started."
                    actionText="Browse Properties"
                    actionLink="/properties"
                  />
                ) : (
                  <div>
                    <div className="table-responsive" style={{ marginBottom: '36px' }}>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Ref #</th>
                            <th>Property</th>
                            <th>Offered Price</th>
                            <th>Booking Date</th>
                            <th>Deal Status</th>
                            <th>Owner Contact</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.map((b) => (
                            <tr key={b.id} style={{ background: selectedBookingForReg?.id === b.id ? '#F8FAFC' : 'transparent' }}>
                              <td><strong>{b.bookingReference}</strong></td>
                              <td>
                                <Link to={`/properties/${b.propertyId}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                  {b.propertyTitle}
                                </Link>
                              </td>
                              <td><strong>{formatPrice(b.offerPrice)}</strong></td>
                              <td>{new Date(b.bookingDate).toLocaleDateString()}</td>
                              <td>
                                <span className={`badge badge-${b.status.toLowerCase().replace('_', '-')}`}>
                                  {b.status}
                                </span>
                              </td>
                              <td>
                                <div>{b.owner?.fullName}</div>
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{b.owner?.phone}</span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  {(b.status === 'IN_PROGRESS' || b.status === 'COMPLETED') && (
                                    <button
                                      onClick={() => handleViewRegistration(b)}
                                      className={`btn btn-sm ${selectedBookingForReg?.id === b.id ? 'btn-primary' : 'btn-outline-primary'}`}
                                    >
                                      View Registration Timeline
                                    </button>
                                  )}

                                  {b.status === 'PENDING' && (
                                    <button
                                      onClick={() => handleCancelBooking(b.id)}
                                      className="btn btn-outline btn-sm"
                                      style={{ color: 'var(--danger)' }}
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Active Registration Tracking Timeline */}
                    {registrationTracking && (
                      <div style={{ marginTop: '24px' }}>
                        <RegistrationTimeline tracking={registrationTracking} canUpdate={false} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 2. Scheduled Visits Tab */}
            {activeTab === 'visits' && (
              <div>
                {visits.length === 0 ? (
                  <EmptyState
                    title="No Visits Scheduled"
                    description="You can schedule an in-person site visit or an online video tour directly from any property page."
                    actionText="Browse Properties"
                    actionLink="/properties"
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Property Title</th>
                          <th>Visit Type</th>
                          <th>Date & Time Slot</th>
                          <th>Status</th>
                          <th>Meeting Link / Location</th>
                          <th>Owner Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visits.map((v) => (
                          <tr key={v.id}>
                            <td>
                              <Link to={`/properties/${v.propertyId}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                {v.propertyTitle}
                              </Link>
                            </td>
                            <td>
                              <span className="badge" style={{ background: v.visitType === 'ONLINE' ? '#EFF6FF' : '#ECFDF5', color: v.visitType === 'ONLINE' ? '#1D4ED8' : '#047857' }}>
                                {v.visitType === 'ONLINE' ? <Video size={13} style={{ display: 'inline', marginRight: '4px' }} /> : <MapPin size={13} style={{ display: 'inline', marginRight: '4px' }} />}
                                {v.visitType}
                              </span>
                            </td>
                            <td><strong>{v.preferredDate}</strong> ({v.preferredTimeSlot})</td>
                            <td><span className={`badge badge-${v.status.toLowerCase()}`}>{v.status}</span></td>
                            <td>
                              {v.meetingLink ? (
                                <a
                                  href={v.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-accent btn-sm"
                                  style={{ display: 'inline-flex', gap: '6px' }}
                                >
                                  Join Video Meeting ↗
                                </a>
                              ) : (
                                <span>{v.locationInstructions || 'In-Person Site Visit'}</span>
                              )}
                            </td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              {v.ownerNotes || 'Pending owner review'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 3. Favourites Tab */}
            {activeTab === 'favourites' && (
              <div>
                {favourites.length === 0 ? (
                  <EmptyState
                    title="No Saved Favourites Yet"
                    description="Click the heart icon on any property to save it to your wishlist for fast access."
                    actionText="Discover Properties"
                    actionLink="/properties"
                  />
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '28px' }}>
                    {favourites.map((fav) => (
                      <PropertyCard key={fav.id} property={fav} onFavouriteToggle={() => loadTabData()} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. Notifications Tab */}
            {activeTab === 'notifications' && (
              <div style={{ maxWidth: '780px' }}>
                {notifications.length === 0 ? (
                  <EmptyState title="No Notifications" description="You have no notifications yet." />
                ) : (
                  <div className="card" style={{ padding: '20px' }}>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: '16px',
                          borderBottom: '1px solid var(--border)',
                          backgroundColor: n.read ? 'transparent' : '#EFF6FF',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: '8px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <strong style={{ fontSize: '0.98rem', color: 'var(--text-main)' }}>{n.title}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                            {new Date(n.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. Profile Tab */}
            {activeTab === 'profile' && profile && (
              <div style={{ maxWidth: '600px' }}>
                <div className="card" style={{ padding: '32px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '20px' }}>
                    Personal Profile Details
                  </h3>

                  {profileSaved && (
                    <div style={{ padding: '12px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem' }}>
                      Profile updated successfully!
                    </div>
                  )}

                  <form onSubmit={handleProfileUpdate}>
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.fullName || ''}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address (Immutable)</label>
                      <input
                        type="email"
                        className="form-control"
                        value={profile.email || ''}
                        disabled
                        style={{ background: '#F8FAFC' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">City / Address</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.address || ''}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '12px' }}>
                      Save Profile Updates
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
