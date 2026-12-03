import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Flower,
  LayoutDashboard,
  Package,
  Sparkles,
  MapPin,
  Image as ImageIcon,
  Calendar,
  MessageSquare,
  Tag,
  Star,
  Settings,
  LogOut,
  ExternalLink,
  Car,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { logout, isAuthenticated, loading } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, loading, navigate]);

  React.useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-cream)' }}>
        <p style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Car Decorations', path: '/admin/car-decorations', icon: Car },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Locations', path: '/admin/locations', icon: MapPin },
    { name: 'Services', path: '/admin/services', icon: Sparkles },
    { name: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
    { name: 'Bookings & Dates', path: '/admin/bookings', icon: Calendar },
    { name: 'Enquiries', path: '/admin/enquiries', icon: MessageSquare },
    { name: 'Offers Banner', path: '/admin/offers', icon: Tag },
    { name: 'Reviews', path: '/admin/reviews', icon: Star },
    { name: 'Business Settings', path: '/admin/settings', icon: Settings }
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout">
      {/* Mobile Top Bar */}
      <header className="admin-mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
          <div className="brand-icon" style={{ width: 34, height: 34 }}>
            <Flower size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#ffffff', lineHeight: 1.15 }}>
              Kamlesh Admin
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--color-gold)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Nashik Platform
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hamburger-btn"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open admin menu"
        >
          <Menu size={22} />
        </button>
      </header>

      {/* Mobile Overlay */}
      <div
        className={`admin-mobile-overlay ${mobileSidebarOpen ? 'open' : ''}`}
        onClick={() => setMobileSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`admin-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="brand-icon" style={{ width: 36, height: 36 }}>
            <Flower size={20} />
          </div>
          <div className="brand-title-wrap">
            <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>Kamlesh Admin</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-gold)' }}>Nashik Platform</span>
          </div>
          <button
            type="button"
            className="admin-mobile-close-btn"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileSidebarOpen(false)}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/"
            target="_blank"
            className="admin-nav-item"
            style={{ marginBottom: '0.5rem', color: 'var(--color-gold)' }}
          >
            <ExternalLink size={16} />
            <span>View Live Site</span>
          </Link>
          <button
            onClick={handleLogout}
            className="admin-nav-item"
            style={{ width: '100%', color: '#f87171' }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );
}
