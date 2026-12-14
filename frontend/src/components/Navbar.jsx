import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShortlist } from '../hooks/useShortlist';
import NotificationDropdown from './NotificationDropdown';
import { Home, Compass, Layers, Building2, User, LogOut, PlusCircle } from 'lucide-react';

export const Navbar = () => {
  const { user, token, logout, isAdmin, isOwner, unreadCount, fetchUnreadCount, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const { ids } = useShortlist();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <Link to="/" className="nav-brand">
          <div className="nav-brand-logo">
            <Building2 size={24} />
          </div>
          <div>
            <span style={{ color: 'var(--primary)' }}>Land</span>
            <span style={{ color: 'var(--accent)' }}>Flat</span>
            <span style={{ fontSize: '0.78rem', display: 'block', fontWeight: 600, color: 'var(--text-light)', letterSpacing: '0.5px' }}>
              SALES PORTAL
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="nav-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Home size={17} /> Home
          </NavLink>
          <NavLink to="/properties" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Compass size={17} /> Browse All
          </NavLink>
          <NavLink to="/lands" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Layers size={17} /> Land Listings
          </NavLink>
          <NavLink to="/flats" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Building2 size={17} /> Flat Listings
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="nav-actions">
          <Link to="/compare" className="btn btn-outline btn-sm">Compare ({ids.length})</Link>
          {token && user ? (
            <>
              {/* Add property quick button for owner/admin */}
              {(isOwner || isAdmin) && (
                <Link to="/owner/add-property" className="btn btn-accent btn-sm" style={{ display: 'flex', gap: '6px' }}>
                  <PlusCircle size={16} /> Post Property
                </Link>
              )}

              {/* Notification Bell with Dropdown */}
              <NotificationDropdown unreadCount={unreadCount} onRefreshCount={fetchUnreadCount} />

              {/* User Dashboard Link with Registered Person's Name */}
              <Link to={getDashboardPath()} className="btn btn-outline-primary btn-sm" style={{ display: 'flex', gap: '6px', alignItems: 'center' }} title={`Logged in as ${user.fullName} (${user.email})`}>
                <User size={16} />
                <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                  {user.fullName}
                </span>
                <span className="badge" style={{ fontSize: '0.68rem', padding: '2px 6px', backgroundColor: isAdmin ? 'var(--primary)' : isOwner ? 'var(--accent)' : 'var(--success)', color: 'white' }}>
                  {isAdmin ? 'Admin' : isOwner ? 'Owner' : 'Customer'}
                </span>
              </Link>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                title="Log out"
                style={{ padding: '8px 12px' }}
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-primary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
