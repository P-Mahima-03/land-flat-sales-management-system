import React, { useState, useEffect, useCallback } from 'react';
import { adminApi, bookingApi, registrationApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import RegistrationTimeline from '../components/RegistrationTimeline';
import { formatPrice } from '../components/PropertyCard';
import {
  Users, Building2, Layers, CheckCircle2, XCircle, AlertCircle,
  FileCheck2, Eye, ShieldCheck, Clock, Activity, Check, X,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('approvals');

  // Approvals State
  const [pendingProperties, setPendingProperties] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Users State
  const [usersList, setUsersList] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('');

  // Bookings / Deals State
  const [bookingsList, setBookingsList] = useState([]);
  const [selectedBookingForReg, setSelectedBookingForReg] = useState(null);
  const [registrationTracking, setRegistrationTracking] = useState(null);

  // Visits State
  const [visitsList, setVisitsList] = useState([]);

  // Activities State
  const [activities, setActivities] = useState([]);

  // Fetch Dashboard Stats
  const loadStats = useCallback(async () => {
    try {
      const res = await adminApi.getDashboardStats();
      if (res.success && res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Load Tab Data
  const loadTabData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'approvals') {
        const resPending = await adminApi.getPendingProperties({ page: 0, size: 20 });
        if (resPending.success) setPendingProperties(resPending.data.content || []);

        const resAll = await adminApi.getProperties({ page: 0, size: 20 });
        if (resAll.success) setAllProperties(resAll.data.content || []);
      } else if (activeTab === 'users') {
        const res = await adminApi.getUsers({ role: userRoleFilter || undefined, size: 30 });
        if (res.success) setUsersList(res.data.content || []);
      } else if (activeTab === 'bookings') {
        const res = await adminApi.getBookings({ size: 30 });
        if (res.success) setBookingsList(res.data.content || []);
      } else if (activeTab === 'visits') {
        const res = await adminApi.getVisits({ size: 30 });
        if (res.success) setVisitsList(res.data.content || []);
      } else if (activeTab === 'activities') {
        const res = await adminApi.getActivities();
        if (res.success) setActivities(res.data || []);
      }
    } catch (err) {
      console.error('Error loading tab data:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, userRoleFilter]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  // Actions
  const handleApproveProperty = async (propId) => {
    try {
      await adminApi.approveProperty(propId);
      loadStats();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectProperty = async () => {
    if (!selectedProp) return;
    try {
      await adminApi.rejectProperty(selectedProp.id, rejectReason || 'Requirements not met');
      setShowRejectModal(false);
      setRejectReason('');
      loadStats();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await adminApi.updateUserStatus(userId, newStatus);
      loadStats();
      loadTabData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleVerifyDocument = async (docId, currentVerified) => {
    try {
      await adminApi.verifyDocument(docId, {
        verified: !currentVerified,
        remarks: !currentVerified ? 'Verified by Admin Auditor' : 'Revoked verification'
      });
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
      alert('Registration tracking has not been initialized for this booking yet (move status to IN_PROGRESS first).');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await bookingApi.updateStatus(bookingId, { status: newStatus, remarks: `Status changed to ${newStatus} by Admin` });
      loadStats();
      loadTabData();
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
            <span className="badge" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>System Control</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>
            Welcome back, {user?.fullName || 'Administrator'}!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage properties, verify ownership documents, oversee customer bookings and track deals</p>
        </div>

        {/* 10 Required Key Statistics Cards */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Users size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalUsers || 0}</div>
                <div className="stat-label">Total Users</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                <Users size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalOwners || 0}</div>
                <div className="stat-label">Property Owners</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                <Layers size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalLandProperties || 0}</div>
                <div className="stat-label">Land Listings</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#F5F3FF', color: '#7C3AED' }}>
                <Building2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalFlatProperties || 0}</div>
                <div className="stat-label">Flat Listings</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.availableProperties || 0}</div>
                <div className="stat-label">Available Listings</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#FFFBEB', color: '#B45309' }}>
                <Clock size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.underOfferProperties || 0}</div>
                <div className="stat-label">Deals In Progress</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#F0FDF4', color: '#16A34A' }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.completedDeals || 0}</div>
                <div className="stat-label">Completed Deals</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>
                <XCircle size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.rejectedBookings || 0}</div>
                <div className="stat-label">Rejected Bookings</div>
              </div>
            </div>

            <div className="stat-card" style={{ borderColor: stats.pendingApprovals > 0 ? '#F59E0B' : 'var(--border)' }}>
              <div className="stat-icon" style={{ background: '#FEF3C7', color: '#D97706' }}>
                <AlertCircle size={24} />
              </div>
              <div>
                <div className="stat-val" style={{ color: stats.pendingApprovals > 0 ? '#D97706' : 'inherit' }}>
                  {stats.pendingApprovals || 0}
                </div>
                <div className="stat-label">Pending Approvals</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#F1F5F9', color: '#475569' }}>
                <Calendar size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.totalVisits || 0}</div>
                <div className="stat-label">Visits Scheduled</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs-header">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`tab-btn ${activeTab === 'approvals' ? 'active' : ''}`}
          >
            <ShieldCheck size={18} /> Property Approvals ({pendingProperties.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          >
            <Users size={18} /> User Management
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          >
            <FileCheck2 size={18} /> All Bookings & Deals
          </button>
          <button
            onClick={() => setActiveTab('visits')}
            className={`tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
          >
            <Calendar size={18} /> Visit Requests
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`tab-btn ${activeTab === 'activities' ? 'active' : ''}`}
          >
            <Activity size={18} /> Activity Audit Logs
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <LoadingSpinner message="Fetching administrative data..." />
        ) : (
          <div>
            {/* 1. Property Approvals Tab */}
            {activeTab === 'approvals' && (
              <div>
                {/* Pending Approval Section */}
                <div style={{ marginBottom: '40px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={20} style={{ color: '#D97706' }} />
                    Pending Property Submissions ({pendingProperties.length})
                  </h3>

                  {pendingProperties.length === 0 ? (
                    <div style={{ padding: '24px', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', textAlign: 'center', color: 'var(--text-muted)' }}>
                      ✓ All property submissions have been reviewed and approved!
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Property</th>
                            <th>Type</th>
                            <th>Price</th>
                            <th>Owner</th>
                            <th>Documents</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingProperties.map((p) => (
                            <tr key={p.id}>
                              <td>
                                <strong style={{ display: 'block', color: 'var(--text-main)' }}>{p.title}</strong>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.location}</span>
                              </td>
                              <td><span className={`badge ${p.propertyType === 'LAND' ? 'badge-land' : 'badge-flat'}`}>{p.propertyType}</span></td>
                              <td><strong>{formatPrice(p.price)}</strong></td>
                              <td>
                                <div>{p.owner?.fullName}</div>
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.owner?.email}</span>
                              </td>
                              <td>
                                {p.documents && p.documents.length > 0 ? (
                                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    {p.documents.map((d) => (
                                      <button
                                        key={d.id}
                                        onClick={() => handleVerifyDocument(d.id, d.verified)}
                                        className={`badge ${d.verified ? 'badge-available' : 'badge-under-offer'}`}
                                        title="Click to toggle document verification"
                                      >
                                        {d.documentName} {d.verified ? '✓' : '?'}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>None</span>
                                )}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button
                                    onClick={() => handleApproveProperty(p.id)}
                                    className="btn btn-success btn-sm"
                                  >
                                    <Check size={14} /> Approve
                                  </button>
                                  <button
                                    onClick={() => { setSelectedProp(p); setShowRejectModal(true); }}
                                    className="btn btn-danger btn-sm"
                                  >
                                    <X size={14} /> Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* All Properties Table */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '14px' }}>
                    All Property Listings on Platform ({allProperties.length})
                  </h3>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Property Title</th>
                          <th>Type</th>
                          <th>Price</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Approval</th>
                          <th>Views</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allProperties.map((p) => (
                          <tr key={p.id}>
                            <td>#{p.id}</td>
                            <td>
                              <Link to={`/properties/${p.id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                {p.title}
                              </Link>
                            </td>
                            <td><span className={`badge ${p.propertyType === 'LAND' ? 'badge-land' : 'badge-flat'}`}>{p.propertyType}</span></td>
                            <td><strong>{formatPrice(p.price)}</strong></td>
                            <td>{p.location}</td>
                            <td><span className={`badge badge-${p.status.toLowerCase().replace('_', '-')}`}>{p.status}</span></td>
                            <td><span className={`badge ${p.approvalStatus === 'APPROVED' ? 'badge-available' : p.approvalStatus === 'PENDING' ? 'badge-under-offer' : 'badge-rejected'}`}>{p.approvalStatus}</span></td>
                            <td>{p.viewsCount}</td>
                            <td>
                              <Link to={`/properties/${p.id}`} className="btn btn-outline btn-sm">
                                <Eye size={14} /> View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. User Management Tab */}
            {activeTab === 'users' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>User Accounts ({usersList.length})</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      className="form-control"
                      style={{ width: 'auto' }}
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                    >
                      <option value="">All Roles</option>
                      <option value="ROLE_CUSTOMER">Buyers / Customers</option>
                      <option value="ROLE_OWNER">Property Owners</option>
                      <option value="ROLE_ADMIN">Administrators</option>
                    </select>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>User Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Account Status</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.fullName}</strong></td>
                          <td>{u.email}</td>
                          <td>{u.phone || 'N/A'}</td>
                          <td>
                            <span className="badge" style={{
                              background: u.role === 'ROLE_ADMIN' ? '#FEE2E2' : u.role === 'ROLE_OWNER' ? '#ECFDF5' : '#EFF6FF',
                              color: u.role === 'ROLE_ADMIN' ? '#991B1B' : u.role === 'ROLE_OWNER' ? '#065F46' : '#1E40AF'
                            }}>
                              {u.role.replace('ROLE_', '')}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${u.status === 'ACTIVE' ? 'badge-available' : u.status === 'SUSPENDED' ? 'badge-rejected' : 'badge-under-offer'}`}>
                              {u.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td>
                            {u.role !== 'ROLE_ADMIN' && (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {u.status !== 'ACTIVE' && (
                                  <button onClick={() => handleUserStatusChange(u.id, 'ACTIVE')} className="btn btn-outline btn-sm" style={{ color: 'var(--success)' }}>
                                    Activate
                                  </button>
                                )}
                                {u.status === 'ACTIVE' && (
                                  <button onClick={() => handleUserStatusChange(u.id, 'INACTIVE')} className="btn btn-outline btn-sm" style={{ color: 'var(--warning)' }}>
                                    Deactivate
                                  </button>
                                )}
                                {u.status !== 'SUSPENDED' && (
                                  <button onClick={() => handleUserStatusChange(u.id, 'SUSPENDED')} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>
                                    Suspend
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. All Bookings & Deals Tab */}
            {activeTab === 'bookings' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '18px' }}>
                  Platform Booking Requests & Ongoing Deals ({bookingsList.length})
                </h3>

                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Property</th>
                        <th>Buyer</th>
                        <th>Owner</th>
                        <th>Offered Price</th>
                        <th>Status</th>
                        <th>Registration</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookingsList.map((b) => (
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
                          <td>{b.owner?.fullName}</td>
                          <td><strong>{formatPrice(b.offerPrice)}</strong></td>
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
                                View / Update Timeline
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                                Available once Accepted
                              </span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {b.status === 'PENDING' && (
                                <>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(b.id, 'IN_PROGRESS')}
                                    className="btn btn-success btn-sm"
                                    title="Accept deal and move to IN_PROGRESS"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(b.id, 'REJECTED')}
                                    className="btn btn-danger btn-sm"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                              {b.status === 'IN_PROGRESS' && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(b.id, 'COMPLETED')}
                                  className="btn btn-primary btn-sm"
                                  title="Mark deal completed"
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

            {/* 4. Visits Tab */}
            {activeTab === 'visits' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '18px' }}>
                  Property Visit Appointments ({visitsList.length})
                </h3>

                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Buyer</th>
                        <th>Owner</th>
                        <th>Type</th>
                        <th>Date & Time Slot</th>
                        <th>Status</th>
                        <th>Meeting / Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visitsList.map((v) => (
                        <tr key={v.id}>
                          <td><strong>{v.propertyTitle}</strong></td>
                          <td>{v.customer?.fullName} ({v.customer?.phone})</td>
                          <td>{v.owner?.fullName}</td>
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
                                Join Link ↗
                              </a>
                            ) : (
                              <span>{v.locationInstructions || 'Site Visit'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. Activities Tab */}
            {activeTab === 'activities' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '18px' }}>
                  Recent System Activity Logs
                </h3>

                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.map((act) => (
                        <tr key={act.id}>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                            {new Date(act.createdAt).toLocaleString()}
                          </td>
                          <td><strong>{act.userName || act.userEmail || 'System'}</strong></td>
                          <td>
                            <span className="badge" style={{ background: '#F1F5F9', color: '#334155' }}>
                              {act.action}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.9rem' }}>{act.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reject Property Modal */}
      <Modal isOpen={showRejectModal} onClose={() => setShowRejectModal(false)} title="Reject Property Submission">
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '14px' }}>
            Provide the reason why '{selectedProp?.title}' is being rejected. The owner will be notified to correct and re-submit.
          </p>
          <div className="form-group">
            <label className="form-label">Rejection Reason</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="e.g. Missing survey number documentation or layout approval certificates"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button onClick={() => setShowRejectModal(false)} className="btn btn-outline btn-sm">Cancel</button>
            <button onClick={handleRejectProperty} className="btn btn-danger btn-sm">Confirm Rejection</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
