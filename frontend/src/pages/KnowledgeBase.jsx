
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";

import {
  FiSearch,
  FiBookOpen,
  FiCreditCard,
  FiUser,
  FiTool,
  FiChevronDown,
} from "react-icons/fi";

import "./KnowledgeBase.css";

const articles = [
  {
    category: "Account",
    icon: <FiUser />,
    title: "How do I create an account?",
    content:
      "Open the Register page, enter your name, email address and password, and submit the form. After successful registration, you can log in to your account.",
  },
  {
    category: "Tickets",
    icon: <FiBookOpen />,
    title: "How do I create a support ticket?",
    content:
      "Log in to your account, open Create Ticket, enter the ticket title and description, select the relevant category and priority, and submit your request.",
  },
  {
    category: "Tickets",
    icon: <FiBookOpen />,
    title: "How can I track my ticket?",
    content:
      "Open the Tickets page to view your support requests. Select a ticket to see its details, current status, replies and available history.",
  },
  {
    category: "Billing",
    icon: <FiCreditCard />,
    title: "How do I report a billing issue?",
    content:
      "Create a support ticket and select the Billing category. Explain the issue clearly so the support team can review your request.",
  },
  {
    category: "Technical",
    icon: <FiTool />,
    title: "How do I report a technical problem?",
    content:
      "Create a ticket under the Technical category. Include the error message, steps to reproduce the problem and any relevant details.",
  },
];

function KnowledgeBase() {
  const { user } = useOutletContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);

  const filteredArticles = articles.filter((article) =>
    `${article.title} ${article.category} ${article.content}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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

        <div className="knowledge-content">
          <div className="knowledge-heading">
            <div>
              <h1>Knowledge Base</h1>
              <p>
                Find answers and helpful information about using SupportDesk.
              </p>
            </div>
          </div>

          <div className="knowledge-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedArticle(null);
              }}
            />
          </div>

          <div className="knowledge-articles">
            <h2>Help Articles</h2>

            {filteredArticles.length === 0 ? (
              <p className="knowledge-empty">
                No articles found. Try another search.
              </p>
            ) : (
              filteredArticles.map((article, index) => (
                <div className="knowledge-article" key={index}>
                  <button
                    type="button"
                    className="knowledge-article-button"
                    onClick={() =>
                      setSelectedArticle(
                        selectedArticle === index ? null : index
                      )
                    }
                  >
                    <span className="knowledge-article-icon">
                      {article.icon}
                    </span>

                    <span className="knowledge-article-title">
                      <small>{article.category}</small>
                      <strong>{article.title}</strong>
                    </span>

                    <FiChevronDown
                      className={
                        selectedArticle === index ? "rotate-icon" : ""
                      }
                    />
                  </button>

                  {selectedArticle === index && (
                    <div className="knowledge-article-content">
                      {article.content}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <footer className="dashboard-footer">
            AI Customer Support & Ticket Management System
          </footer>
        </div>
      </main>
    </div>
  );
}

export default KnowledgeBase;
