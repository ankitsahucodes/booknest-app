import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function Signup() {
  const navigate = useNavigate();

  const [signupInfo, setSignupInfo] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setSignupInfo({
      ...signupInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    const { name, email, password } = signupInfo;

    if (!name || !email || !password) {
      return toast.error("All fields are required.");
    }

    try {
      const { data } = await axios.post(`${BASE_URL}/auth/signup`, signupInfo);

      toast.success(data.message);

      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed.");
    }
  };

  const handleGoogleSignup = () => {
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

            <h2 className="fw-bold mb-1">Create Account</h2>

            <p className="text-muted">
              Join BookNest and start exploring books
            </p>
          </div>

          <button
            className="btn btn-light border w-100 mb-4 d-flex align-items-center justify-content-center"
            onClick={handleGoogleSignup}
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              width="22"
              className="me-2"
              alt="Google"
            />
            Continue with Google
          </button>

          <div className="text-center text-secondary mb-3">
            <small>OR</small>
          </div>

          <form onSubmit={handleSignup}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name</label>

              <input
                type="text"
                className="form-control"
                placeholder="Enter your name"
                name="name"
                value={signupInfo.name}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Email</label>

              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                name="email"
                value={signupInfo.email}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Password</label>

              <input
                type="password"
                className="form-control"
                placeholder="Create a password"
                name="password"
                value={signupInfo.password}
                onChange={handleChange}
              />
            </div>

            <button className="btn btn-primary w-100 py-2 fw-semibold">
              Create Account
            </button>
          </form>

          <p className="text-center mt-4 mb-0">
            Already have an account?
            <Link to="/login" className="text-decoration-none fw-semibold ms-1">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
