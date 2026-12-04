
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import API from "../services/api";

import {
  FiSearch,
  FiPlus,
  FiEye,
  FiFilter,
} from "react-icons/fi";

import "./Tickets.css";

function Tickets() {
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Tickets API data
  const [tickets, setTickets] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Fetch tickets from backend
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/tickets/?page=1&page_size=10"
      );

      setTickets(response.data.items || []);
    } catch (err) {
      console.error("Tickets API Error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load tickets. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Call API when component loads
  useEffect(() => {
    fetchTickets();
  }, []);

  // Logout function
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    navigate("/login", { replace: true });
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search and filter tickets
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.id?.toString().includes(searchTerm);

    const matchesStatus =
      statusFilter === "All" ||
      ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      ticket.priority === priorityFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority
    );
  });

  return (
    <div className="dashboard-layout">

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dashboard-main">

        {/* Navbar */}
        <Navbar
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <div className="dashboard-content tickets-page">

          {/* Page Heading */}
          <div className="tickets-page-heading">
            <div>
              <h1>Tickets Management</h1>
              <p>
                View, search and manage customer support tickets.
              </p>
            </div>

            {/* Create Ticket Button */}
            <button
              className="btn btn-primary create-ticket-btn"
              onClick={() => navigate("/create-ticket")}
            >
              <FiPlus />
              Create Ticket
            </button>
          </div>

          {/* Tickets Section */}
          <section className="tickets-management-section">

            {/* Section Heading */}
            <div className="tickets-section-heading">
              <div>
                <h2>All Tickets</h2>
                <p>
                  Manage and track all support requests.
                </p>
              </div>

              <span className="ticket-count">
                {filteredTickets.length} Tickets
              </span>
            </div>

            {/* Search and Filters */}
            <div className="tickets-toolbar">

              {/* Search */}
              <div className="ticket-search-box">
                <FiSearch />

                <input
                  type="text"
                  placeholder="Search by ticket title or ID..."
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                />
              </div>

              {/* Status Filter */}
              <div className="ticket-filter-box">
                <FiFilter />

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                >
                  <option value="All">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div className="ticket-filter-box">
                <select
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value)
                  }
                >
                  <option value="All">All Priorities</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="alert alert-danger">
                {error}

                <button
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={fetchTickets}
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className="text-center p-5">
                <div
                  className="spinner-border text-primary"
                  role="status"
                >
                  <span className="visually-hidden">
                    Loading...
                  </span>
                </div>

                <p className="text-muted mt-2">
                  Loading tickets...
                </p>
              </div>
            ) : error ? null : (

              /* Tickets Table */
              <div className="table-responsive">
                <table className="table tickets-table align-middle">

                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTickets.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="empty-tickets"
                        >
                          No matching tickets found.
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.map((ticket) => (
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

                          <td>
                            {formatDate(ticket.created_at)}
                          </td>

                          {/* View Ticket Button */}
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary view-ticket-btn"
                              onClick={() =>
                                navigate(`/tickets/${ticket.id}`)
                              }
                            >
                              <FiEye />
                              View
                            </button>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="dashboard-footer">
            AI Customer Support & Ticket Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Tickets;
