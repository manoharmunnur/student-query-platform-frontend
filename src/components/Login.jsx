// src/components/auth/UnifiedLogin.jsx - ✅ SIMPLE BOOTSTRAP
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Detect role from URL
  const pathSegments = location.pathname.split('/');
  const urlRole = pathSegments[1] === 'faculty' ? 'faculty' : 'student';
  
  const [role, setRole] = useState(urlRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const getService = () => role === 'faculty' ? FacultyService : StudentService;
  const getLocalStorageKey = () => role === 'faculty' ? 'faculty' : 'student';
  const getHomePath = () => `/${role}/home`;
  const getRegisterPath = () => `/${role}/register`;

  const switchRole = (newRole) => {
    setRole(newRole);
    setEmail("");
    setPassword("");
    setError("");
    navigate(`/${newRole}/login`, { replace: true });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const service = getService();
      const loginMethod = `login${role.charAt(0).toUpperCase() + role.slice(1)}`;
      const res = await service[loginMethod](email, password);
      const data = res.data;

      if (!data.verified) {
        setError("Account not verified. Please complete registration first.");
        return;
      }

      localStorage.setItem(getLocalStorageKey(), JSON.stringify(data));
      navigate(getHomePath());
    } catch (err) {
      const msg = err.response?.data?.error || "Invalid email or password";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-5 px-3 bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5">
            
            {/* Role Tabs */}
            <div className="text-center mb-5">
              <div className="btn-group w-100" role="group">
                <button 
                  type="button" 
                  className={`btn btn-outline-primary btn-lg fw-bold fs-5 px-4 py-3 flex-fill ${role === 'faculty' ? 'text-primary fw-bolder text-decoration-underline border-primary shadow-sm' : ''}`}
                  onClick={() => switchRole('faculty')}
                >
                  👨‍🏫 Faculty Sign In
                </button>
                <button 
                  type="button" 
                  className={`btn btn-outline-info btn-lg fw-bold fs-5 px-4 py-3 flex-fill ${role === 'student' ? 'text-info fw-bolder text-decoration-underline border-info shadow-sm' : ''}`}
                  onClick={() => switchRole('student')}
                >
                  🎓 Student Sign In
                </button>
              </div>
              <small className="text-muted mt-2 d-block">
                Active: <strong>{role === 'faculty' ? 'Faculty' : 'Student'}</strong>
              </small>
            </div>

            {/* Login Card */}
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4 p-md-5">
                
                {/* Header */}
                <div className="text-center mb-4">
                  <h2 className="h3 fw-bold mb-2">
                    <i className={`bi bi-${role === 'faculty' ? 'person-briefcase' : 'person-lines-fill'} me-2 text-${role === 'faculty' ? 'primary' : 'info'}`}></i>
                    {role === 'faculty' ? 'Faculty' : 'Student'} Sign In
                  </h2>
                  <p className="text-muted mb-0">Enter your credentials to continue</p>
                </div>

                {/* Error Alert */}
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                    <button type="button" className="btn-close" onClick={() => setError("")}></button>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleLogin}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold fs-6 mb-2">
                      <i className={`bi bi-${role === 'faculty' ? 'person-briefcase' : 'person-lines-fill'} me-2 text-${role === 'faculty' ? 'primary' : 'info'}`}></i>
                      {role.toUpperCase()} Email
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg border-0 shadow-sm rounded-3 py-3"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold fs-6 mb-2">
                      <i className="bi bi-lock me-2 text-dark"></i>Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg border-0 shadow-sm rounded-3 py-3"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className={`btn w-100 btn-lg py-3 fw-bold rounded-3 shadow-lg mb-3 ${role === 'faculty' ? 'btn-primary' : 'btn-info'}`}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Signing In...
                      </>
                    ) : (
                      <>
                        <i className={`bi bi-box-arrow-in-right me-2`}></i>
                        Sign In
                      </>
                    )}
                  </button>
                </form>

                {/* Links */}
                <div className="text-center">
                  <Link 
                    to={`/${role}/forgot-password`} 
                    className="btn btn-link p-0 text-decoration-none fw-semibold text-danger mb-2 d-block"
                  >
                    <i className="bi bi-question-diamond me-1"></i>
                    Forgot Password?
                  </Link>
                  
                  <p className="text-muted mb-0 fs-6">
                    Don't have an account?{" "}
                    <Link 
                      to={getRegisterPath()} 
                      className="text-primary fw-bold text-decoration-none"
                    >
                      Sign Up
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
