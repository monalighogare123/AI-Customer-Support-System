
import { useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import API from "../services/api";

import { FiArrowLeft, FiSend } from "react-icons/fi";

import "./TicketDetails.css";

function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Ticket information
  const [ticket, setTicket] = useState(null);

  // Conversation replies and ticket history
  const [replies, setReplies] = useState([]);
  const [history, setHistory] = useState([]);

  // Reply input
  const [message, setMessage] = useState("");

  // AI suggested reply states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Ticket status and priority
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  // Loading states
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Error and success messages
  const [error, setError] = useState("");
  const [replyError, setReplyError] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");

  // Agent assignment states
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [assignMessage, setAssignMessage] = useState("");

  // Fetch ticket, replies and history
  const fetchTicketDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [ticketResponse, repliesResponse, historyResponse] =
        await Promise.all([
          API.get(`/tickets/${id}`),
          API.get(`/tickets/${id}/replies`),
          API.get(`/tickets/${id}/history`),
        ]);

      const ticketData = ticketResponse.data;

      setTicket(ticketData);
      setStatus(ticketData.status);
      setPriority(ticketData.priority);

      // Select the currently assigned agent
      setSelectedAgentId(
        ticketData.assigned_agent_id
          ? String(ticketData.assigned_agent_id)
          : ""
      );

      setReplies(
        Array.isArray(repliesResponse.data)
          ? repliesResponse.data
          : repliesResponse.data.items || []
      );

      setHistory(
        Array.isArray(historyResponse.data)
          ? historyResponse.data
          : []
      );
    } catch (err) {
      console.error("Ticket Details Error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load ticket details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch available agents (Admin only)
  const fetchAgents = async () => {
    try {
      setAgentsLoading(true);
      setAssignError("");

      const response = await API.get("/auth/agents");

      setAgents(response.data);
    } catch (error) {
      console.error("Fetch Agents Error:", error);

      setAssignError(
        error.response?.data?.detail ||
          "Unable to load agents."
      );
    } finally {
      setAgentsLoading(false);
    }
  };

  // Assign or reassign ticket to an agent
  const handleAssignTicket = async () => {
    if (!selectedAgentId) {
      setAssignError("Please select an agent.");
      setAssignMessage("");
      return;
    }

    try {
      setAssignLoading(true);
      setAssignError("");
      setAssignMessage("");

      const response = await API.patch(
        `/tickets/${id}/assign`,
        {
          assigned_agent_id: Number(selectedAgentId),
        }
      );

      setAssignMessage(
        response.data.message ||
          "Ticket assigned successfully!"
      );

      // Refresh ticket details and activity history
      await fetchTicketDetails();
    } catch (error) {
      console.error("Assign Ticket Error:", error);

      setAssignError(
        error.response?.data?.detail ||
          "Unable to assign ticket."
      );
    } finally {
      setAssignLoading(false);
    }
  };

  // Fetch details when page loads
  useEffect(() => {
    fetchTicketDetails();
  }, [id]);

  // Fetch agents when admin opens the page
  useEffect(() => {
    if (user?.role === "admin") {
      fetchAgents();
    }
  }, [user?.role]);

  // Send a new reply
  const handleSendReply = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setReplyError("Please enter a reply message.");
      return;
    }

    try {
      setSending(true);
      setReplyError("");

      const response = await API.post(
        `/tickets/${id}/replies`,
        {
          message: message.trim(),
        }
      );

      setReplies((previousReplies) => [
        ...previousReplies,
        response.data,
      ]);

      setMessage("");
    } catch (err) {
      console.error("Send Reply Error:", err);

      setReplyError(
        err.response?.data?.detail ||
          "Unable to send reply. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  // Generate AI suggested reply
  const handleGenerateAIReply = async () => {
    if (!ticket) return;

    try {
      setAiLoading(true);
      setAiError("");
      setReplyError("");

      // Convert previous replies into readable conversation text
      const conversationHistory = replies
        .map(
          (reply) =>
            `User #${reply.author_id}: ${reply.message}`
        )
        .join("\n");

      // Send ticket details and conversation to backend
      const response = await API.post(
        "/ai/suggest-reply",
        {
          ticket_title: ticket.title,
          ticket_description: ticket.description,
          conversation_history: conversationHistory,
        }
      );

      // Display AI response inside the reply textarea
      setMessage(response.data.suggested_reply);
    } catch (err) {
      console.error("AI Suggested Reply Error:", err);

      setAiError(
        err.response?.data?.detail ||
          "Unable to generate an AI reply. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Update ticket status and priority
  const handleUpdateTicket = async () => {
    try {
      setUpdating(true);
      setUpdateMessage("");
      setUpdateError("");

      const response = await API.patch(
        `/tickets/${id}`,
        {
          status: status,
          priority: priority,
        }
      );

      setTicket(response.data);
      setStatus(response.data.status);
      setPriority(response.data.priority);

      // Refresh ticket history after updating
      const historyResponse = await API.get(
        `/tickets/${id}/history`
      );

      setHistory(
        Array.isArray(historyResponse.data)
          ? historyResponse.data
          : []
      );

      setUpdateMessage("Ticket updated successfully!");
    } catch (err) {
      console.error("Update Ticket Error:", err);

      setUpdateError(
        err.response?.data?.detail ||
          "Unable to update ticket. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");

    navigate("/login", {
      replace: true,
    });
  };

  // Format date and time
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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

        <div className="dashboard-content ticket-details-content">
          {/* Back Button */}
          <button
            className="ticket-back-button"
            onClick={() => navigate("/tickets")}
          >
            <FiArrowLeft />
            Back to Tickets
          </button>

          {/* Loading State */}
          {loading && (
            <div className="text-center p-5">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2">
                Loading ticket details...
              </p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="alert alert-danger">
              {error}

              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={fetchTicketDetails}
              >
                Retry
              </button>
            </div>
          )}

          {/* Main Ticket Content */}
          {!loading && !error && ticket && (
            <>
              {/* Ticket Information */}
              <section className="ticket-info-card">
                <div className="ticket-details-heading">
                  <div>
                    <span className="ticket-id">
                      Ticket #{ticket.id}
                    </span>

                    <h1>{ticket.title}</h1>
                  </div>

                  <span
                    className={`status-badge ${ticket.status?.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {ticket.status}
                  </span>
                </div>

                <p className="ticket-description">
                  {ticket.description}
                </p>

                <div className="ticket-info-grid">
                  <div>
                    <span>Category</span>
                    <strong>{ticket.category}</strong>
                  </div>

                  <div>
                    <span>Priority</span>
                    <strong>{ticket.priority}</strong>
                  </div>

                  <div>
                    <span>Created At</span>
                    <strong>
                      {formatDate(ticket.created_at)}
                    </strong>
                  </div>
                </div>
              </section>

              {/* Ticket Management Section */}
              <section className="ticket-management-card">
                <h2>Manage Ticket</h2>

                <div className="ticket-management-fields">
                  {/* Status Dropdown */}
                  <div className="management-field">
                    <label htmlFor="ticket-status">
                      Ticket Status
                    </label>

                    <select
                      id="ticket-status"
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value)
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">
                        In Progress
                      </option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  {/* Priority Dropdown */}
                  <div className="management-field">
                    <label htmlFor="ticket-priority">
                      Ticket Priority
                    </label>

                    <select
                      id="ticket-priority"
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value)
                      }
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                {/* Update Success Message */}
                {updateMessage && (
                  <div className="alert alert-success mt-3">
                    {updateMessage}
                  </div>
                )}

                {/* Update Error */}
                {updateError && (
                  <div className="alert alert-danger mt-3">
                    {updateError}
                  </div>
                )}

                {/* Update Ticket Button */}
                <button
                  className="update-ticket-button"
                  onClick={handleUpdateTicket}
                  disabled={updating}
                >
                  {updating
                    ? "Updating..."
                    : "Update Ticket"}
                </button>

                {/* Agent Assignment Section - Admin Only */}
                {user?.role === "admin" && (
                  <div className="assignment-section">
                    <label htmlFor="agentSelect">
                      Assign Ticket to Agent
                    </label>

                    <select
                      id="agentSelect"
                      className="form-select"
                      value={selectedAgentId}
                      onChange={(e) =>
                        setSelectedAgentId(e.target.value)
                      }
                      disabled={
                        agentsLoading || assignLoading
                      }
                    >
                      <option value="">
                        {agentsLoading
                          ? "Loading agents..."
                          : "Select an agent"}
                      </option>

                      {agents.map((agent) => (
                        <option
                          key={agent.id}
                          value={agent.id}
                        >
                          {agent.name} ({agent.email})
                        </option>
                      ))}
                    </select>

                    {/* Assignment Error */}
                    {assignError && (
                      <p className="reply-error">
                        {assignError}
                      </p>
                    )}

                    {/* Assignment Success */}
                    {assignMessage && (
                      <p className="assignment-success">
                        {assignMessage}
                      </p>
                    )}

                    {/* Assign Ticket Button */}
                    <button
                      type="button"
                      className="assign-ticket-button"
                      onClick={handleAssignTicket}
                      disabled={
                        assignLoading ||
                        agentsLoading ||
                        !selectedAgentId
                      }
                    >
                      {assignLoading
                        ? "Assigning..."
                        : "Assign Ticket"}
                    </button>
                  </div>
                )}
              </section>

              {/* Ticket Activity Timeline */}
              <section className="ticket-history-card">
                <div className="history-heading">
                  <div>
                    <h2>Ticket Activity</h2>

                    <p>
                      Track all changes made to this ticket.
                    </p>
                  </div>

                  <span>
                    {history.length} Activities
                  </span>
                </div>

                {history.length === 0 ? (
                  <div className="no-history">
                    <p>No activity recorded yet.</p>
                  </div>
                ) : (
                  <div className="history-timeline">
                    {history.map((item) => (
                      <div
                        className="history-item"
                        key={item.id}
                      >
                        <div className="history-icon">
                          <span>↻</span>
                        </div>

                        <div className="history-content">
                          <div className="history-item-header">
                            <strong>{item.action}</strong>

                            <span>
                              {formatDate(item.created_at)}
                            </span>
                          </div>

                          <p className="history-user">
                            Changed by User #{item.changed_by_id}
                          </p>

                          <div className="history-change">
                            <span className="history-old-value">
                              {item.old_value ?? "N/A"}
                            </span>

                            <span className="history-arrow">
                              →
                            </span>

                            <span className="history-new-value">
                              {item.new_value ?? "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Conversation Section */}
              <section className="ticket-conversation-card">
                <div className="conversation-heading">
                  <h2>Conversation</h2>

                  <span>
                    {replies.length} Replies
                  </span>
                </div>

                {/* Existing Replies */}
                <div className="conversation-messages">
                  {replies.length === 0 ? (
                    <p className="no-replies">
                      No replies yet. Start the conversation below.
                    </p>
                  ) : (
                    replies.map((reply) => (
                      <div
                        className="reply-message"
                        key={reply.id}
                      >
                        <div className="reply-message-header">
                          <strong>
                            User #{reply.author_id}
                          </strong>

                          <span>
                            {formatDate(reply.created_at)}
                          </span>
                        </div>

                        <p>{reply.message}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Reply Form */}
                <form
                  className="reply-form"
                  onSubmit={handleSendReply}
                >
                  <label htmlFor="reply-message">
                    Write a Reply
                  </label>

                  {/* Generate AI Reply Button - Agent/Admin Only */}
                  {(user?.role === "agent" ||
                    user?.role === "admin") && (
                    <button
                      type="button"
                      className="generate-ai-reply-button"
                      onClick={handleGenerateAIReply}
                      disabled={aiLoading || !ticket}
                    >
                      {aiLoading
                        ? "Generating AI Reply..."
                        : "Generate AI Reply"}
                    </button>
                  )}

                  {/* AI Error Message */}
                  {aiError && (
                    <p className="reply-error">
                      {aiError}
                    </p>
                  )}

                  <textarea
                    id="reply-message"
                    rows="4"
                    placeholder="Type your message here..."
                    value={message}
                    onChange={(e) =>
                      setMessage(e.target.value)
                    }
                    maxLength={5000}
                  />

                  {replyError && (
                    <p className="reply-error">
                      {replyError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="send-reply-button"
                    disabled={sending || !message.trim()}
                  >
                    <FiSend />

                    {sending
                      ? "Sending..."
                      : "Send Reply"}
                  </button>
                </form>
              </section>
            </>
          )}

          {/* Footer */}
          <footer className="dashboard-footer">
            AI Customer Support & Ticket Management System
          </footer>
        </div>
      </main>
    </div>
  );
}

export default TicketDetails;
