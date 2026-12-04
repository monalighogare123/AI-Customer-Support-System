import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import API from "../services/api";

function ProtectedRoute() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {
      const token = sessionStorage.getItem("access_token");

      // No token means the user is not logged in
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // Ask FastAPI to verify the token
        const response = await API.get("/auth/me");

        setUser(response.data);
        setIsAuthenticated(true);
      } catch (error) {
        // Invalid or expired token
        sessionStorage.removeItem("access_token");
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Show loading while checking the token
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <p>Verifying your account...</p>
      </div>
    );
  }

  // Redirect unauthenticated users
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Pass the verified user information to the protected page
  return <Outlet context={{ user }} />;
}

export default ProtectedRoute;