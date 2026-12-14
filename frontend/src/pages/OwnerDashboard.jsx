import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { propertyApi, bookingApi, visitApi, registrationApi, userApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import RegistrationTimeline from '../components/RegistrationTimeline';
import { formatPrice } from '../components/PropertyCard';
import {
  Building2, PlusCircle, CheckCircle2, Clock, Calendar,
  Eye, Trash2, ShieldCheck, AlertCircle,
  FileCheck2, User
} from 'lucide-react';

export const OwnerDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('properties');
  const [loading, setLoading] = useState(true);

  // Profile state
  const [profile, setProfile] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // My properties state
  const [myProperties, setMyProperties] = useState([]);

  // Bookings / Deals state
  const [bookings, setBookings] = useState([]);
  const [selectedBookingForReg, setSelectedBookingForReg] = useState(null);
  const [registrationTracking, setRegistrationTracking] = useState(null);

  // Visits state
  const [visits, setVisits] = useState([]);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitAction, setVisitAction] = useState('ACCEPTED');
  const [meetingLink, setMeetingLink] = useState('');
  const [ownerNotes, setOwnerNotes] = useState('');

  const loadDashboardData = useCallback(async () => {
    try {
      const statsRes = await userApi.getDashboardStats();
      if (statsRes.success && statsRes.data?.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error('Error loading owner stats:', err);
    }
  }, []);

  const loadTabData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'properties') {
        const res = await propertyApi.getMyListings({ size: 30 });
        if (res.success) setMyProperties(res.data.content || []);
      } else if (activeTab === 'bookings') {
        const res = await bookingApi.getOwnerBookings({ size: 30 });
        if (res.success) setBookings(res.data.content || []);
      } else if (activeTab === 'visits') {
        const res = await visitApi.getOwnerVisits({ size: 30 });
        if (res.success) setVisits(res.data.content || []);
      } else if (activeTab === 'profile') {
        const res = await userApi.getProfile();
        if (res.success) setProfile(res.data);
      }
    } catch (err) {
      console.error('Error loading tab:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  const handleDeleteProperty = async (propId) => {
    if (!window.confirm('Are you sure you want to delete this property listing?')) return;
    try {
      await propertyApi.delete(propId);
      loadDashboardData();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await bookingApi.updateStatus(bookingId, { status, remarks: `Status updated to ${status} by owner` });
      loadDashboardData();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleViewRegistration = async (booking) => {
    try {
      const res = await registrationApi.getByBookingId(booking.id);
      if (res.success) {
        setSelectedBookingForReg(booking);
        setRegistrationTracking(res.data);
      }
    } catch {
      alert('Registration tracking will be available once the booking is ACCEPTED into IN_PROGRESS.');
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

  const handleUpdateVisitSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVisit) return;
    try {
      await visitApi.updateStatus(selectedVisit.id, {
        status: visitAction,
        meetingLink: meetingLink || null,
        ownerNotes: ownerNotes || null,
      });
      setShowVisitModal(false);
      setSelectedVisit(null);
      setMeetingLink('');
      setOwnerNotes('');
      loadDashboardData();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge" style={{ backgroundColor: 'var(--accent)', color: 'white' }}>Owner Control Center</span>
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>
              Welcome back, {user?.fullName || 'Property Owner'}!
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Publish land plots, flats, review booking requests, schedule visits, and track registrations</p>
          </div>

          <Link to="/owner/add-property" className="btn btn-primary" style={{ display: 'flex', gap: '8px' }}>
            <PlusCircle size={18} /> Add New Land / Flat
          </Link>
        </div>

        {/* 6 Key Stats Cards */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Building2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalProperties || 0}</div>
                <div className="stat-label">Properties Listed</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.availableProperties || 0}</div>
                <div className="stat-label">Available for Sale</div>
              </div>
            </div>

            <div className="stat-card" style={{ borderColor: stats.pendingApprovals > 0 ? '#F59E0B' : 'var(--border)' }}>
              <div className="stat-icon" style={{ background: '#FEF3C7', color: '#D97706' }}>
                <Clock size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.pendingApprovals || 0}</div>
                <div className="stat-label">Pending Approvals</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#FFFBEB', color: '#B45309' }}>
                <AlertCircle size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.underOfferProperties || 0}</div>
                <div className="stat-label">Ongoing Deals</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                <ShieldCheck size={24} />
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
                <div className="stat-val">{stats.pendingVisits || 0}</div>
                <div className="stat-label">Pending Visits</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs-header">
          <button
            onClick={() => setActiveTab('properties')}
            className={`tab-btn ${activeTab === 'properties' ? 'active' : ''}`}
          >
            <Building2 size={18} /> My Properties ({myProperties.length})
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          >
            <FileCheck2 size={18} /> Customer Bookings & Deals ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('visits')}
            className={`tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
          >
            <Calendar size={18} /> Visit Requests ({visits.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          >
            <User size={18} /> Owner Profile
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <LoadingSpinner message="Loading owner records..." />
        ) : (
          <div>
            {/* 1. My Properties Tab */}
            {activeTab === 'properties' && (
              <div>
                {myProperties.length === 0 ? (
                  <EmptyState
                    title="No Properties Listed Yet"
                    description="You haven't added any land plots or apartments yet. Start listing to attract buyers."
                    actionText="Add Your First Property"
                    actionLink="/owner/add-property"
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Property Title</th>
                          <th>Type</th>
                          <th>Price</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Admin Approval</th>
                          <th>Views</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myProperties.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <Link to={`/properties/${p.id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                {p.title}
                              </Link>
                            </td>
                            <td><span className={`badge ${p.propertyType === 'LAND' ? 'badge-land' : 'badge-flat'}`}>{p.propertyType}</span></td>
                            <td><strong>{formatPrice(p.price)}</strong></td>
                            <td>{p.location}</td>
                            <td><span className={`badge badge-${p.status.toLowerCase().replace('_', '-')}`}>{p.status}</span></td>
                            <td>
                              <div>
                                <span className={`badge ${p.approvalStatus === 'APPROVED' ? 'badge-available' : p.approvalStatus === 'PENDING' ? 'badge-under-offer' : 'badge-rejected'}`}>
                                  {p.approvalStatus}
                                </span>
                                {p.approvalStatus === 'REJECTED' && p.rejectionReason && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: '4px' }}>
                                    Reason: {p.rejectionReason}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>{p.viewsCount}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <Link to={`/properties/${p.id}`} className="btn btn-outline btn-sm">
                                  <Eye size={14} /> View
                                </Link>
                                {p.status !== 'BOOKED' && p.status !== 'UNDER_OFFER' && (
                                  <button
                                    onClick={() => handleDeleteProperty(p.id)}
                                    className="btn btn-outline btn-sm"
                                    style={{ color: 'var(--danger)' }}
                                    title="Delete listing"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 2. Customer Bookings & Deals Tab */}
            {activeTab === 'bookings' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>
                  Customer Booking Inquiries & Active Deals
                </h3>

                {bookings.length === 0 ? (
                  <EmptyState
                    title="No Booking Requests Yet"
                    description="When customers book your properties, their offers will appear here for your review and acceptance."
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Ref #</th>
                          <th>Property</th>
                          <th>Buyer Name</th>
                          <th>Offer Price</th>
                          <th>Token Deposit</th>
                          <th>Status</th>
                          <th>Registration Progress</th>
                          <th>Deal Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b.id}>
                            <td><strong>{b.bookingReference}</strong></td>
                            <td>
                              <Link to={`/properties/${b.propertyId}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                                {b.propertyTitle}
                              </Link>
                            </td>
                            <td>
                              <div>{b.customer?.fullName}</div>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{b.customer?.phone}</span>
                            </td>
                            <td><strong>{formatPrice(b.offerPrice)}</strong></td>
                            <td>{b.tokenAmount ? formatPrice(b.tokenAmount) : 'None'}</td>
                            <td>
                              <span className={`badge badge-${b.status.toLowerCase().replace('_', '-')}`}>
                                {b.status}
                              </span>
                            </td>
                            <td>
                              {b.status === 'IN_PROGRESS' || b.status === 'COMPLETED' ? (
                                <button
                                  onClick={() => handleViewRegistration(b)}
                                  className="btn btn-outline-primary btn-sm"
                                >
                                  Update 7-Stage Tracker
                                </button>
                              ) : (
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                                  Available after Accept
                                </span>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {b.status === 'PENDING' && (
                                  <>
                                    <button
                                      onClick={() => handleBookingStatus(b.id, 'IN_PROGRESS')}
                                      className="btn btn-success btn-sm"
                                      title="Accept deal and move to IN_PROGRESS"
                                    >
                                      Accept Offer
                                    </button>
                                    <button
                                      onClick={() => handleBookingStatus(b.id, 'REJECTED')}
                                      className="btn btn-danger btn-sm"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                                {b.status === 'IN_PROGRESS' && (
                                  <button
                                    onClick={() => handleBookingStatus(b.id, 'COMPLETED')}
                                    className="btn btn-primary btn-sm"
                                    title="Mark deal officially completed"
                                  >
                                    Complete Deal
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Registration Timeline viewer */}
                {selectedBookingForReg && registrationTracking && (
                  <div style={{ marginTop: '40px' }}>
                    <RegistrationTimeline
                      tracking={registrationTracking}
                      canUpdate={true}
                      onUpdated={(updated) => setRegistrationTracking(updated)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* 3. Visit Requests Tab */}
            {activeTab === 'visits' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>
                  Property Visit Requests
                </h3>

                {visits.length === 0 ? (
                  <EmptyState
                    title="No Visit Requests Yet"
                    description="When buyers request an online video walk-through or in-person site visit, they will be listed here."
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Property</th>
                          <th>Buyer</th>
                          <th>Type</th>
                          <th>Preferred Date & Slot</th>
                          <th>Status</th>
                          <th>Meeting Details</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visits.map((v) => (
                          <tr key={v.id}>
                            <td><strong>{v.propertyTitle}</strong></td>
                            <td>
                              <div>{v.customer?.fullName}</div>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{v.customer?.phone}</span>
                            </td>
                            <td>
                              <span className="badge" style={{ background: v.visitType === 'ONLINE' ? '#EFF6FF' : '#ECFDF5', color: v.visitType === 'ONLINE' ? '#1D4ED8' : '#047857' }}>
                                {v.visitType}
                              </span>
                            </td>
                            <td>{v.preferredDate} ({v.preferredTimeSlot})</td>
                            <td><span className={`badge badge-${v.status.toLowerCase()}`}>{v.status}</span></td>
                            <td>
                              {v.meetingLink ? (
                                <a href={v.meetingLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                                  Meeting Link ↗
                                </a>
                              ) : (
                                <span>{v.locationInstructions || 'Site Visit'}</span>
                              )}
                            </td>
                            <td>
                              {v.status === 'PENDING' ? (
                                <button
                                  onClick={() => { setSelectedVisit(v); setShowVisitModal(true); }}
                                  className="btn btn-outline-primary btn-sm"
                                >
                                  Respond to Visit
                                </button>
                              ) : (
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Resolved</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 4. Owner Profile Tab */}
            {activeTab === 'profile' && profile && (
              <div style={{ maxWidth: '640px', margin: '0 auto' }}>
                <div className="card" style={{ padding: '32px', background: 'white' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '8px' }}>
                    Property Owner Profile
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                    Your legal registered name is displayed to prospective buyers and verified on all land deed registrations.
                  </p>

                  {profileSaved && (
                    <div style={{ padding: '12px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem' }}>
                      Profile updated successfully!
                    </div>
                  )}

                  <form onSubmit={handleProfileUpdate}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profile.fullName || ''}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Registered Email (Account ID)</label>
                      <input
                        type="email"
                        className="form-control"
                        value={profile.email || ''}
                        disabled
                        style={{ background: '#F8FAFC' }}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Contact Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Primary City / Operating Address</label>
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

      {/* Respond to Visit Modal */}
      <Modal isOpen={showVisitModal} onClose={() => setShowVisitModal(false)} title="Respond to Property Visit Request">
        <form onSubmit={handleUpdateVisitSubmit}>
          <div className="form-group">
            <label className="form-label">Decision</label>
            <select
              className="form-control"
              value={visitAction}
              onChange={(e) => setVisitAction(e.target.value)}
            >
              <option value="ACCEPTED">Accept Visit Appointment</option>
              <option value="RESCHEDULED">Reschedule Visit</option>
              <option value="REJECTED">Decline / Reject</option>
            </select>
          </div>

          {selectedVisit?.visitType === 'ONLINE' && visitAction === 'ACCEPTED' && (
            <div className="form-group">
              <label className="form-label">Video Meeting Link (Google Meet / Zoom)</label>
              <input
                type="url"
                required
                className="form-control"
                placeholder="https://meet.google.com/xxx-yyyy-zzz"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Notes or Directions to Buyer</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="e.g. Please meet at site gate 2, our representative Mr. Sharma will guide you."
              value={ownerNotes}
              onChange={(e) => setOwnerNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" onClick={() => setShowVisitModal(false)} className="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm">Save Confirmation</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OwnerDashboard;
