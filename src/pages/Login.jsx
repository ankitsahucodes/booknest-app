import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import useBookContext from "../contexts/BookContext";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function Login() {
  const navigate = useNavigate();

  const { fetchUser } = useBookContext();

  const [loginInfo, setLoginInfo] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginInfo({
      ...loginInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const { email, password } = loginInfo;

    if (!email || !password) {
      return toast.error("All fields are required.");
    }

    try {
      const { data } = await axios.post(`${BASE_URL}/auth/login`, loginInfo, {
        withCredentials: true,
      });

      await fetchUser();

      toast.success(data.message);

      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Login failed.");
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${BASE_URL}/auth/google`;
  };

  return (
    <div
      className="container-fluid d-flex justify-content-center align-items-center"
      style={{
        minHeight: "100vh",
        background: "#f8f9fa",
      }}
    >
      <div
        className="card shadow-lg border-0"
        style={{
          maxWidth: "430px",
          width: "100%",
          borderRadius: "18px",
        }}
      >
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <img src="/logo.svg" alt="BookNest" width="70" className="mb-3" />

            <h2 className="fw-bold mb-1">Welcome Back</h2>

            <p className="text-muted">Sign in to continue to BookNest</p>
          </div>

          <button
            className="btn btn-light border w-100 mb-4 d-flex align-items-center justify-content-center"
            onClick={handleGoogleLogin}
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              width="22"
              className="me-2"
            />
            Continue with Google
          </button>

          <div className="text-center text-secondary mb-3">
            <small>OR</small>
          </div>

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Email</label>

              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                name="email"
                value={loginInfo.email}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Password</label>

              <input
                type="password"
                className="form-control"
                placeholder="Enter your password"
                name="password"
                value={loginInfo.password}
                onChange={handleChange}
              />
            </div>

            <button className="btn btn-primary w-100 py-2 fw-semibold">
              Login
            </button>
          </form>

          <p className="text-center mt-4 mb-0">
            Don't have an account?
            <Link
              to="/signup"
              className="text-decoration-none fw-semibold ms-1"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
