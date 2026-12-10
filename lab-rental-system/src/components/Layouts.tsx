import React, { useMemo, useState } from 'react';
import {
  Bell,
  ClipboardList,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Microscope,
  PackageCheck,
  PlusCircle,
  RotateCcw,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLab } from '../context/LabContext';

export const PublicLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="user-navbar">
        <div className="user-navbar-inner">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, fontSize: '1.1rem' }}>
            <FlaskConical size={22} color="#60a5fa" />
            <span>SciLab Rent</span>
          </Link>

          <nav className="nav-links" aria-label="Public navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            {currentUser ? (
              <>
                <Link
                  to={currentUser.role === 'ADMIN' ? '/admin' : '/user'}
                  className="nav-link"
                >
                  {currentUser.role === 'ADMIN' ? 'Admin Portal' : 'My Portal'}
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)', background: 'transparent' }}
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Login
                </NavLink>
                <NavLink to="/register" className="btn btn-accent btn-sm">
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
};

export const AdminLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { notifications } = useLab();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (n) => !n.isRead && (n.recipientRole === 'ADMIN' || n.recipientRole === 'ALL')
      ).length,
    [notifications]
  );

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
    { to: '/admin/equipment', label: 'Equipment', icon: <Microscope size={18} /> },
    { to: '/admin/categories', label: 'Categories', icon: <FolderKanban size={18} /> },
    { to: '/admin/users', label: 'Users', icon: <Users size={18} /> },
    { to: '/admin/rentals', label: 'Rental Requests', icon: <ClipboardList size={18} /> },
    { to: '/admin/returns', label: 'Equipment Returns', icon: <PackageCheck size={18} /> },
    { to: '/admin/notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { to: '/admin/profile', label: 'Admin Profile', icon: <UserIcon size={18} /> },
  ];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <FlaskConical size={22} color="#60a5fa" />
          <span>SciLab Admin</span>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Admin sidebar">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            type="button"
            className="sidebar-link"
            style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer' }}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
              Laboratory Operations Console
            </span>
          </div>

          <div className="topbar-actions">
            <Link to="/admin/notifications" className="icon-btn" aria-label="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </Link>
            <Link
              to="/admin/profile"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy-900)' }}
            >
              <UserIcon size={18} />
              <span>{currentUser?.fullName}</span>
            </Link>
          </div>
        </header>

        <div className="main-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export const UserLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { notifications } = useLab();
  const navigate = useNavigate();

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (n) =>
          !n.isRead &&
          (n.recipientUserId === currentUser?.id || n.recipientRole === 'ALL')
      ).length,
    [notifications, currentUser]
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="user-navbar">
        <div className="user-navbar-inner">
          <Link to="/user" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 700, fontSize: '1.05rem' }}>
            <FlaskConical size={22} color="#60a5fa" />
            <span>SciLab Rent</span>
          </Link>

          <nav className="nav-links" aria-label="User navigation">
            <NavLink to="/user" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Dashboard
            </NavLink>
            <NavLink to="/user/catalog" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Microscope size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Catalog
            </NavLink>
            <NavLink to="/user/request" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <PlusCircle size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Request
            </NavLink>
            <NavLink to="/user/rentals" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ClipboardList size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              My Rentals
            </NavLink>
            <NavLink to="/user/returns" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <RotateCcw size={15} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Return
            </NavLink>
          </nav>

          <div className="topbar-actions">
            <Link
              to="/user/notifications"
              className="icon-btn"
              style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'transparent', color: '#fff' }}
              aria-label="User notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </Link>
            <Link to="/user/profile" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <UserIcon size={16} />
              <span>{currentUser?.fullName.split(' ').slice(-1)[0]}</span>
            </Link>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)', background: 'transparent' }}
              onClick={() => {
                logout();
                navigate('/login');
              }}
              aria-label="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '2.5rem', flex: 1, width: '100%' }}>
        <Outlet />
      </main>
    </div>
  );
};
