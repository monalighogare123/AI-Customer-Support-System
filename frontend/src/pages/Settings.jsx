
import { useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";

import { useState } from "react";

import "./Settings.css";

function Settings() {
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    window.location.href = "/login";
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dashboard-main">
        <Navbar
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <div className="settings-content">
          <div className="settings-heading">
            <h1>Settings</h1>
            <p>Manage your account and application preferences.</p>
          </div>

          <div className="settings-card">
            <h2>Account Information</h2>

            <div className="settings-info">
              <div>
                <label>Name</label>
                <p>{user?.name || "N/A"}</p>
              </div>

              <div>
                <label>Email</label>
                <p>{user?.email || "N/A"}</p>
              </div>

              <div>
                <label>Role</label>
                <p className="settings-role">
                  {user?.role || "N/A"}
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Settings;
