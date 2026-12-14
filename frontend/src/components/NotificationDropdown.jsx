import React, { useState, useEffect, useCallback } from 'react';
import { notificationApi } from '../api/endpoints';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotificationDropdown = ({ unreadCount, onRefreshCount }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationApi.getAll({ page: 0, size: 8 });
      if (res.success && res.data?.content) {
        setNotifications(res.data.content);
      }
    } catch (err) {
      setError(err.message || 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      if (onRefreshCount) onRefreshCount();
    } catch (err) {
      setError(err.message || 'Unable to update notifications');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      if (onRefreshCount) onRefreshCount();
    } catch (err) {
      setError(err.message || 'Unable to update notifications');
    }
  };

  const handleNotificationClick = (n) => {
    if (!n.read) {
      notificationApi.markAsRead(n.id).then(() => {
        if (onRefreshCount) onRefreshCount();
      }).catch(err => setError(err.message || 'Unable to mark notification read'));
    }
    setIsOpen(false);
    if (n.relatedEntityType === 'BOOKING' || n.relatedEntityType === 'REGISTRATION') {
      navigate('/customer/dashboard?tab=bookings');
    } else if (n.relatedEntityType === 'VISIT') {
      navigate('/customer/dashboard?tab=visits');
    } else if (n.relatedEntityType === 'PROPERTY') {
      navigate(`/properties/${n.relatedEntityId}`);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        className="notif-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell size={20} />
        {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {isOpen && (
        <>
          <div
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 990 }}
            onClick={() => setIsOpen(false)}
          />
          <div className="notif-dropdown">
            <div className="notif-header">
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <CheckCheck size={14} /> Mark all read
                </button>
              )}
            </div>

            <div className="notif-list">
              {error && <div role="alert" style={{ padding: 12 }}>{error} <button type="button" onClick={fetchNotifications}>Retry</button></div>}
              {loading ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No notifications right now
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`notif-item ${!n.read ? 'unread' : ''}`}
                    tabIndex={0}
                    role="button"
                    onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleNotificationClick(n); } }}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                        {n.title}
                      </span>
                      {!n.read && (
                        <span
                          onClick={(e) => handleMarkRead(n.id, e)}
                          title="Mark read"
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--accent)',
                            display: 'inline-block',
                            marginTop: '4px',
                          }}
                        />
                      )}
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '6px', lineHeight: 1.35 }}>
                      {n.message}
                    </p>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {new Date(n.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationDropdown;
