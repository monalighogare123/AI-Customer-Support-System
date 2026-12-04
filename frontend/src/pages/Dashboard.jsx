
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import API from "../services/api";

import {
  FiTag,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowUpRight,
} from "react-icons/fi";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State for API data
  const [stats, setStats] = useState(null);
  const [recentTickets, setRecentTickets] = useState([]);

  // State for loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data from backend
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // Call both APIs at the same time
      const [statsResponse, ticketsResponse] = await Promise.all([
        API.get("/dashboard/stats"),
        API.get("/tickets/?page=1&page_size=10"),
      ]);

      // Store API responses
      setStats(statsResponse.data);
      setRecentTickets(ticketsResponse.data.items || []);

    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Run when Dashboard component loads
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Logout function
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    navigate("/login", { replace: true });
  };

  // Calculate dashboard statistics
  const dashboardStats = stats
    ? [
        {
          title: "Total Tickets",
          value: stats.total_tickets ?? 0,
          icon: <FiTag />,
          color: "blue",
        },
        {
          title: "Open Tickets",
          value: stats.status_counts?.Open ?? 0,
          icon: <FiClock />,
          color: "orange",
        },
        {
          title: "Resolved Tickets",
          value: stats.status_counts?.Resolved ?? 0,
          icon: <FiCheckCircle />,
          color: "green",
        },
        {
          title: "High Priority",
          value:
            (stats.priority_counts?.High ?? 0) +
            (stats.priority_counts?.Critical ?? 0),
          icon: <FiAlertCircle />,
          color: "red",
        },
      ]
    : [];

  // Format date for ticket table
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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

        <div className="dashboard-content">

          {/* Page Heading */}
          <div className="dashboard-page-heading">
            <div>
              <h1>Dashboard Overview</h1>
              <p>Monitor and manage your customer support tickets.</p>
            </div>

            <div className="dashboard-date">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={fetchDashboardData}
              >
                Retry
              </button>
            </div>
          )}

          {/* Statistics Cards */}
          {loading ? (
            <div className="dashboard-loading">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p>Loading dashboard statistics...</p>
            </div>
          ) : (
            <div className="stats-grid">
              {dashboardStats.map((item, index) => (
                <div className="stat-card" key={index}>
                  <div className={`stat-icon ${item.color}`}>
                    {item.icon}
                  </div>

                  <div className="stat-information">
                    <p>{item.title}</p>
                    <h2>{item.value}</h2>
                  </div>

                  <div className="stat-arrow">
                    <FiArrowUpRight />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recent Tickets Section */}
          <section className="tickets-section">
            <div className="section-heading">
              <div>
                <h2>Recent Tickets</h2>
                <p>Latest customer support requests</p>
              </div>

              <span className="ticket-count">{recentTickets.length} tickets</span>
            </div>

            {loading ? (
              <p className="text-muted p-3">Loading tickets...</p>
            ) : recentTickets.length === 0 ? (
              <div className="alert alert-info">
                No tickets found.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table dashboard-table align-middle">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentTickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td className="ticket-id">
                          #{ticket.id}
                        </td>

                        <td className="ticket-subject">
                          {ticket.title}
                        </td>

                        <td>{ticket.category}</td>

                        <td>
                          <span
                            className={`priority-badge ${ticket.priority?.toLowerCase()}`}
                          >
                            {ticket.priority}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${ticket.status?.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            {ticket.status}
                          </span>
                        </td>

                        <td>{formatDate(ticket.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            AI Customer Support & Ticket Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
