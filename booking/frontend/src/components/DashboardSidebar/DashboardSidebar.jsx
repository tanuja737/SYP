import { NavLink } from 'react-router-dom';
import { HiX } from 'react-icons/hi';
import './DashboardSidebar.css';

const DashboardSidebar = ({ title, links, mobileOpen, onClose }) => {
  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`dashboard-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">{title}</h2>
          <button className="sidebar-close" onClick={onClose}>
            <HiX />
          </button>
        </div>
        <nav className="sidebar-nav">
          {links.map((link) => {
            const key = link.key || link.path || link.label;
            if (typeof link.onClick === 'function') {
              return (
                <button
                  key={key}
                  type="button"
                  className={`sidebar-link ${link.isActive ? 'active' : ''}`}
                  onClick={() => {
                    link.onClick();
                    onClose?.();
                  }}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </button>
              );
            }

            return (
              <NavLink
                key={key}
                to={link.path}
                end={link.end}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default DashboardSidebar;
