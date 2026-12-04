
import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import API from "../services/api";

import {
  FiArrowLeft,
  FiSend,
  FiCpu,
  FiCheckCircle,
  FiAlertCircle
} from "react-icons/fi";

import "./CreateTicket.css";

function CreateTicket() {
  const navigate = useNavigate();
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Ticket form data
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Other",
  });

  // Ticket submission states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // AI analysis states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // Clear old AI result when ticket information changes
    if (name === "title" || name === "description") {
      setAiResult(null);
      setAiError("");
    }
  };

  // Analyze ticket using AI
  const handleAnalyzeTicket = async () => {
    try {
      setAiLoading(true);
      setAiError("");
      setAiResult(null);

      const response = await API.post("/ai/analyze-ticket", {
        title: formData.title,
        description: formData.description,
      });

      setAiResult(response.data);

    } catch (err) {
      console.error("AI Analysis Error:", err);

      setAiError(
        err.response?.data?.detail ||
        "Unable to analyze ticket. Please try again."
      );

    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI suggested category
  const handleApplyCategory = () => {
    if (!aiResult) return;

    setFormData((previousData) => ({
      ...previousData,
      category: aiResult.category,
    }));
  };

  // Submit ticket
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await API.post("/tickets/", formData);

      setSuccess("Your ticket has been created successfully!");

      setFormData({
        title: "",
        description: "",
        category: "Other",
      });

      setAiResult(null);

      console.log("Created Ticket:", response.data);

      setTimeout(() => {
        navigate("/tickets");
      }, 1500);

    } catch (err) {
      console.error("Create Ticket Error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to create ticket. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    navigate("/login", { replace: true });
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

        <div className="dashboard-content create-ticket-page">

          {/* Heading */}
          <div className="create-ticket-heading">
            <div>
              <button
                className="back-button"
                onClick={() => navigate("/tickets")}
              >
                <FiArrowLeft />
                Back to Tickets
              </button>

              <h1>Create New Ticket</h1>

              <p>
                Describe your problem and our support team
                will assist you.
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div className="create-ticket-card">

            <div className="create-ticket-card-heading">
              <h2>Ticket Information</h2>
              <p>Fill in the details below to submit your request.</p>
            </div>

            {/* Success Message */}
            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {/* Ticket Error */}
            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* Ticket Title */}
              <div className="mb-4">
                <label htmlFor="title" className="form-label">
                  Ticket Title
                </label>

                <input
                  type="text"
                  id="title"
                  name="title"
                  className="form-control"
                  placeholder="Example: Unable to access my account"
                  value={formData.title}
                  onChange={handleChange}
                  minLength={5}
                  maxLength={200}
                  required
                />

                <small className="form-text">
                  Enter a short title describing your problem.
                </small>
              </div>

              {/* Category */}
              <div className="mb-4">
                <label htmlFor="category" className="form-label">
                  Category
                </label>

                <select
                  id="category"
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Account">Account</option>
                  <option value="General">General</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label htmlFor="description" className="form-label">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  rows="6"
                  placeholder="Explain your problem in detail..."
                  value={formData.description}
                  onChange={handleChange}
                  minLength={10}
                  maxLength={5000}
                  required
                />

                <small className="form-text">
                  Provide enough information to help the support team
                  understand your issue.
                </small>
              </div>

              {/* AI Analysis Button */}
              <div className="mb-4">

                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={handleAnalyzeTicket}
                  disabled={
                    aiLoading ||
                    loading ||
                    formData.title.trim().length < 5 ||
                    formData.description.trim().length < 10
                  }
                >
                  {aiLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <FiCpu className="me-2" />
                      Analyze with AI
                    </>
                  )}
                </button>

                <small className="d-block text-muted mt-2">
                  AI will suggest the category, priority and sentiment
                  based on your ticket.
                </small>

              </div>

              {/* AI Error */}
              {aiError && (
                <div className="alert alert-danger">
                  <FiAlertCircle className="me-2" />
                  {aiError}
                </div>
              )}

              {/* AI Analysis Result */}
              {aiResult && (
                <div className="card border-primary mb-4">

                  <div className="card-header bg-primary text-white">
                    <FiCpu className="me-2" />
                    AI Ticket Analysis
                  </div>

                  <div className="card-body">

                    <div className="row g-3">

                      <div className="col-12 col-md-6">
                        <strong>Suggested Category</strong>
                        <p className="mt-1">
                          {aiResult.category}
                        </p>
                      </div>

                      <div className="col-12 col-md-6">
                        <strong>Suggested Priority</strong>
                        <p className="mt-1">
                          {aiResult.priority}
                        </p>
                      </div>

                      <div className="col-12 col-md-6">
                        <strong>Customer Sentiment</strong>
                        <p className="mt-1">
                          {aiResult.sentiment}
                        </p>
                      </div>

                      <div className="col-12">
                        <strong>AI Summary</strong>
                        <p className="mt-1">
                          {aiResult.summary}
                        </p>
                      </div>

                    </div>

                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={handleApplyCategory}
                      disabled={formData.category === aiResult.category}
                    >
                      <FiCheckCircle className="me-2" />
                      {formData.category === aiResult.category
                        ? "Category Applied"
                        : "Apply Suggested Category"}
                    </button>

                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="create-ticket-actions">

                <button
                  type="button"
                  className="btn btn-light cancel-button"
                  onClick={() => navigate("/tickets")}
                  disabled={loading || aiLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary submit-ticket-button"
                  disabled={loading || aiLoading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <FiSend className="me-2" />
                      Submit Ticket
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>

          <footer className="dashboard-footer">
            AI Customer Support & Ticket Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

export default CreateTicket;
