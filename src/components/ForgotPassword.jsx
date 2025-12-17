// src/components/auth/UnifiedForgotPassword.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Detect role from URL path
  const pathSegments = location.pathname.split('/');
  const role = pathSegments[1] === 'faculty' ? 'faculty' : 'student';
  
  const [email, setEmail] = useState("");
  const [step, setStep] = useState(0); // 0: email, 1: otp, 2: reset
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Get correct service based on role
  const getService = () => role === 'faculty' ? FacultyService : StudentService;
  const getLoginPath = () => `/${role}/login`;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await getService().forgotPasswordSendOtp(email);
      setStep(1);
      setMessage("✅ OTP sent to your email!");
    } catch (err) {
      setMessage("❌ Email not found or error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await getService().forgotPasswordVerifyOtp(email, otp);
      setResetToken(res.data.resetToken);
      setStep(2);
      setMessage("✅ OTP verified! Set new password below.");
    } catch (err) {
      setMessage("❌ Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await getService().forgotPasswordReset(resetToken, newPassword);
      setMessage("✅ Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        navigate(getLoginPath());
      }, 2000);
    } catch (err) {
      setMessage("❌ Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setStep(0);
    setEmail("");
    setOtp("");
    setNewPassword("");
    setMessage("");
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-5 px-3 bg-gradient" 
         style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div className="row justify-content-center w-100">
        <div className="col-12 col-md-10 col-lg-8 col-xl-6 col-xxl-5">
          <div className="card shadow-xl border-0 rounded-5 overflow-hidden">
            <div className="card-body p-4 p-md-5 p-lg-6">
              
              {/* Header */}
              <div className="text-center mb-5">
                <div className={`display-1 mb-4 opacity-75 text-${role === 'faculty' ? 'primary' : 'info'}`}>
                  <i className={`bi bi-${role === 'faculty' ? 'shield-lock-fill' : 'lock-fill'}`}></i>
                </div>
                <h1 className="display-5 fw-bold mb-3 lh-1">
                  Reset {role.charAt(0).toUpperCase() + role.slice(1)} Password
                </h1>
                <p className="lead text-muted mb-0">
                  Enter your {role} email to receive reset instructions
                </p>
              </div>

              {/* Messages */}
              {message && (
                <div className={`alert alert-${message.includes("✅") ? "success" : "danger"} 
                  alert-dismissible fade show mb-4 border-0 shadow-sm rounded-4`}>
                  <i className={`bi bi-${message.includes("✅") ? "check-circle-fill" : "x-circle-fill"} me-2`}></i>
                  {message}
                  <button 
                    type="button" 
                    className="btn-close float-end" 
                    onClick={() => setMessage("")}
                  />
                </div>
              )}

              {/* STEP 1: Enter Email */}
              {step === 0 && (
                <form onSubmit={handleSendOtp}>
                  <div className="mb-4">
                    <label className="form-label fw-bold fs-4 mb-3">
                      <i className={`bi bi-${role === 'faculty' ? 'person-briefcase' : 'person-lines-fill'} me-2`}></i>
                      {role.charAt(0).toUpperCase() + role.slice(1)} Email
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg shadow-sm border-0 rounded-4 py-3"
                      placeholder={`Enter your ${role} email address`}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <small className="text-muted mt-2 d-block">
                      We'll send a 6-digit verification code to this email
                    </small>
                  </div>
                  
                  <div className="d-grid gap-3">
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg py-4 fw-bold shadow-lg rounded-4 fs-5"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-3"></span>
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-envelope-fill me-2"></i>
                          Send Verification Code
                        </>
                      )}
                    </button>
                    
                    <button 
                      type="button"
                      className="btn btn-outline-secondary py-4 fw-bold rounded-4"
                      onClick={() => navigate(getLoginPath())}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Back to Login
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: Verify OTP */}
              {step === 1 && (
                <form onSubmit={handleVerifyOtp}>
                  <div className="text-center mb-4">
                    <div className="badge bg-success-subtle text-success border border-success-subtle px-4 py-3 fs-5 mb-3 rounded-pill shadow-sm">
                      <i className="bi bi-check-circle-fill me-2"></i>
                      OTP sent to <strong>{email}</strong>
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="form-label fw-bold fs-4 mb-3 text-center d-block">
                      Enter 6-digit Verification Code
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg text-center fs-2 py-4 shadow-sm border-0 rounded-4"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength="6"
                      required
                    />
                    <div className="text-center mt-3">
                      <small className="text-muted">
                        Didn't receive? <button 
                          type="button"
                          className="btn btn-link p-0 text-decoration-none fw-semibold"
                          onClick={handleSendOtp}
                          disabled={loading}
                        >
                          Resend OTP
                        </button>
                      </small>
                    </div>
                  </div>
                  
                  <div className="d-grid gap-3">
                    <button 
                      type="submit" 
                      className="btn btn-warning btn-lg py-4 fw-bold shadow-lg rounded-4 fs-5"
                      disabled={loading || otp.length < 6}
                    >
                      {loading ? "Verifying..." : (
                        <>
                          <i className="bi bi-check-circle-fill me-2"></i>
                          Verify OTP
                        </>
                      )}
                    </button>
                    
                    <button 
                      type="button"
                      className="btn btn-outline-secondary py-4 fw-bold rounded-4"
                      onClick={goBack}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Change Email
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: Reset Password */}
              {step === 2 && (
                <form onSubmit={handleResetPassword}>
                  <div className="text-center mb-4">
                    <div className="badge bg-success px-4 py-3 fs-5 mb-3 rounded-pill shadow-sm">
                      <i className="bi bi-check-circle-fill me-2"></i>
                      Step 2 Complete ✓
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="form-label fw-bold fs-4 mb-3">
                      Create New Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg shadow-sm border-0 rounded-4 py-3"
                      placeholder="Enter new password (min 6 characters)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      minLength="6"
                      required
                    />
                    <small className="text-muted mt-2">
                      Password must be at least 6 characters long
                    </small>
                  </div>
                  
                  <div className="d-grid gap-3">
                    <button 
                      type="submit" 
                      className="btn btn-success btn-lg py-4 fw-bold shadow-lg rounded-4 fs-5"
                      disabled={loading || newPassword.length < 6}
                    >
                      {loading ? "Resetting..." : (
                        <>
                          <i className="bi bi-key-fill me-2"></i>
                          Reset Password
                        </>
                      )}
                    </button>
                    
                    <button 
                      type="button"
                      className="btn btn-outline-secondary py-4 fw-bold rounded-4"
                      onClick={() => setStep(1)}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Back to OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-4">
            <Link 
              to={getLoginPath()} 
              className="btn btn-link text-decoration-none fw-semibold fs-6"
            >
              <i className="bi bi-arrow-left me-2"></i>
              Return to {role.charAt(0).toUpperCase() + role.slice(1)} Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
