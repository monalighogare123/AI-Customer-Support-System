import { NavLink } from "react-router-dom";

import {
  FiGrid,
  FiMessageSquare,
  FiPlusCircle,
  FiBookOpen,
  FiSettings,
  FiHeadphones,
  FiX,
} from "react-icons/fi";

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}

      <aside className={`dashboard-sidebar ${isOpen ? "show" : ""}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <FiHeadphones />
          </div>

          <span>SupportDesk</span>

          <button className="sidebar-close" onClick={onClose} type="button">
            <FiX />
          </button>
        </div>

        {/* Workspace */}
        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <FiGrid />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/tickets"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <FiMessageSquare />
            <span>Tickets</span>
          </NavLink>

          <NavLink
            to="/create-ticket"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <FiPlusCircle />
            <span>Create Ticket</span>
          </NavLink>
        </nav>

        {/* Preferences */}
        <div className="sidebar-section-label">PREFERENCES</div>

        <nav className="sidebar-nav">
          {/* Knowledge Base - Coming Soon */}
          {/* Knowledge Base */}
          <NavLink
            to="/knowledge-base"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <FiBookOpen />
            <span>Knowledge Base</span>
          </NavLink>
          {/* Settings */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <FiSettings />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <FiHeadphones />

            <div>
              <strong>Need help?</strong>
              <p>Our team is here for you.</p>
            </div>
          </div>

          <p className="sidebar-version">SupportDesk · v1.0</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
