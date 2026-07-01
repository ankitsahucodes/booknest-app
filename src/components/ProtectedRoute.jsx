import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/auth/me`, {
          withCredentials: true,
        });

        // console.log("Authenticated:", res.data);
        setAuthenticated(true);
      } catch (err) {
        // console.log("Auth failed:", err.response?.status, err.response?.data);
        setAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border"></div>
        <div>Checking authentication...</div>
      </div>
    );
  }

  return authenticated ? children : <Navigate to="/login" replace />;
}
