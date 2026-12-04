import { FiMenu, FiBell, FiLogOut } from "react-icons/fi";

function Navbar({ user, onMenuClick, onLogout }) {
  return (
    <header className="dashboard-navbar">
      <div className="navbar-left">
        <button className="menu-button" onClick={onMenuClick}>
          <FiMenu />
        </button>

        <div>
          <h2>Dashboard</h2>
          <p>Welcome back, {user?.name || "User"}!</p>
        </div>
      </div>

      <div className="navbar-right">
        <button className="notification-button">
          <FiBell />
        </button>

        <div className="navbar-user">
          <div className="user-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="user-details">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role || "Customer"}</span>
          </div>
        </div>

        <button className="logout-button" onClick={onLogout}>
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;