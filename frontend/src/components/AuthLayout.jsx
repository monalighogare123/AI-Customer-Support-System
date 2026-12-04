
import { Link } from "react-router-dom";

function AuthLayout({
  heading,
  description,
  children,
  footerText,
  footerLinkText,
  footerLinkTo,
}) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>SupportDesk</span>
        </div>

        <div className="panel-content">
          <span className="panel-label">
            CUSTOMER SUPPORT PLATFORM
          </span>

          <h1>Support conversations, handled better.</h1>

          <p>
            A central place to raise requests, track progress
            and keep every support conversation organized.
          </p>

          <div className="panel-features">
            <div className="feature-item">
              <span className="feature-check">
                <i className="bi bi-check2"></i>
              </span>
              <span>Track support requests in one place</span>
            </div>

            <div className="feature-item">
              <span className="feature-check">
                <i className="bi bi-check2"></i>
              </span>
              <span>Stay updated on ticket progress</span>
            </div>

            <div className="feature-item">
              <span className="feature-check">
                <i className="bi bi-check2"></i>
              </span>
              <span>Communicate with your support team</span>
            </div>
          </div>
        </div>

        <div className="panel-bottom">
          © 2026 SupportDesk. All rights reserved.
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="mobile-brand">
            <div className="brand-icon">S</div>
            <span>SupportDesk</span>
          </div>

          <div className="auth-heading">
            <h2>{heading}</h2>
            <p>{description}</p>
          </div>

          {children}

          <div className="auth-footer">
            <span>{footerText}</span>{" "}
            <Link to={footerLinkTo}>{footerLinkText}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
