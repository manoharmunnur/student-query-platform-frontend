// src/components/faculty/FacultyForm.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FacultyService from "../../services/FacultyService";

export default function FacultyForm({ mode = "register", facultyData = null }) {
  const navigate = useNavigate();
  const isEditMode = mode === "edit";

  const [faculty, setFaculty] = useState({
    id: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    birthDate: "",
    department: "",
    qualification: "",
    subjects: [],
    experience: "",
    password: ""
  });

  const [subjectInput, setSubjectInput] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Flow states
  const [tempId, setTempId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null);

  // Registration validation
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Load edit data
  useEffect(() => {
    if (isEditMode && facultyData) {
      setFaculty({ ...facultyData, password: "" });
      setOtpVerified(true);
    }
  }, [isEditMode, facultyData]);

  // Image preview
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview(null);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(selectedImage);
  }, [selectedImage]);

  // Password validation
  useEffect(() => {
    if (!isEditMode && faculty.password && confirmPassword) {
      setPasswordError(
        faculty.password !== confirmPassword ? "Passwords do not match" : ""
      );
    }
  }, [faculty.password, confirmPassword, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFaculty(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubject = () => {
    const sub = subjectInput.trim();
    if (sub && !faculty.subjects.includes(sub)) {
      setFaculty(prev => ({ 
        ...prev, 
        subjects: [...prev.subjects, sub] 
      }));
    }
    setSubjectInput("");
  };

  const handleRemoveSubject = (sub) => {
    setFaculty(prev => ({ 
      ...prev, 
      subjects: prev.subjects.filter(s => s !== sub) 
    }));
  };

  const handleImageChange = (e) => {
    setSelectedImage(e.target.files[0]);
  };

  // STEP 1: Temp Registration (Main Submit Button)
  const handleRegisterTemp = async (e) => {
    e?.preventDefault();
    if (!faculty.email.trim()) {
      setMessage({ type: "error", text: "Email is required" });
      return;
    }

    setIsProcessing(true);
    setMessage(null);
    try {
      const res = await FacultyService.registerTempFaculty(faculty, selectedImage);
      const returnedTempId = res.data.tempId;
      setTempId(returnedTempId);
      setOtpSent(true);
      setMessage({ 
        type: "success", 
        text: "✅ Temp registration created. Check your email for OTP!" 
      });
    } catch (err) {
      console.error(err);
      setMessage({ 
        type: "error", 
        text: err.response?.data?.message || "Temp registration failed" 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // STEP 2: Resend OTP
  const handleResendOtp = async () => {
    if (!tempId) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      await FacultyService.sendOtp(tempId);
      setMessage({ type: "success", text: "✅ OTP resent successfully" });
    } catch (err) {
      setMessage({ type: "error", text: "Failed to resend OTP" });
    } finally {
      setIsProcessing(false);
    }
  };

  // STEP 3: Verify OTP (FINAL STEP)
  const handleVerifyOtp = async () => {
    if (!tempId || !otp.trim()) {
      setMessage({ type: "error", text: "Please enter the 6-digit OTP" });
      return;
    }

    setIsProcessing(true);
    setMessage(null);
    try {
      await FacultyService.verifyOtp(tempId, otp);
      setOtpVerified(true);
      setMessage({ 
        type: "success", 
        text: "🎉 Registration completed successfully! Redirecting to login..." 
      });
      setTimeout(() => navigate("/faculty/login"), 2500);
    } catch (err) {
      console.error("Verify OTP error:", err);
      let errorMsg = "Something went wrong";
      
      if (err.message?.includes("already exists") || err.response?.status === 409) {
        errorMsg = "Email or phone already registered. Please <a href='/faculty/login' className='text-white fw-bold'>login instead</a>.";
      } else if (err.message?.includes("expired")) {
        errorMsg = "OTP expired. Please request a new one.";
      } else if (err.message?.includes("Incorrect")) {
        errorMsg = "Incorrect OTP. Please check and try again.";
      } else {
        errorMsg = err.message || "Please try again";
      }
      
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setIsProcessing(false);
    }
  };

  // EDIT MODE: Update
  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setMessage(null);
    try {
      await FacultyService.updateFaculty(faculty.id, faculty, selectedImage);
      setMessage({ type: "success", text: "✅ Profile updated successfully" });
      setTimeout(() => navigate("/faculty/profile"), 1500);
    } catch (err) {
      setMessage({ type: "error", text: "Update failed" });
    } finally {
      setIsProcessing(false);
    }
  };

  // Main submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditMode) {
      return handleUpdate(e);
    }

    // Registration flow
    if (!tempId) {
      return handleRegisterTemp(e);
    }

    if (tempId && !otpVerified) {
      return handleVerifyOtp();
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow">
            <div className="card-body p-5">
              <h3 className="text-center mb-4 fw-bold">
                {isEditMode ? "Edit Profile" : "Faculty Registration"}
              </h3>

              {/* Messages */}
              {message && (
                <div className={`alert alert-${message.type === 'error' ? 'danger' : 'success'} 
                  alert-dismissible fade show mb-4`}>
                  <div dangerouslySetInnerHTML={{ __html: message.text }} />
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={() => setMessage(null)}
                  />
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Names */}
                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <input 
                      name="firstName" 
                      value={faculty.firstName} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="First Name *" 
                      required 
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <input 
                      name="lastName" 
                      value={faculty.lastName} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Last Name *" 
                      required 
                    />
                  </div>
                </div>

                {/* Email (SIMPLIFIED - No Send OTP button) */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Email Address *</label>
                  <input 
                    name="email" 
                    type="email"
                    value={faculty.email} 
                    onChange={handleChange}
                    className="form-control form-control-lg" 
                    placeholder="your.email@example.com" 
                    required 
                    disabled={Boolean(tempId)}
                  />
                  <small className="text-muted">
                    Fill all fields and click "Register & Send OTP" at bottom
                  </small>
                </div>

                {/* Other fields */}
                <div className="row mb-4">
                  <div className="col-md-4 mb-3">
                    <input 
                      name="phone" 
                      type="tel"
                      value={faculty.phone} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Phone Number *" 
                      required 
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <select 
                      name="gender" 
                      value={faculty.gender} 
                      onChange={handleChange} 
                      className="form-select form-select-lg"
                    >
                      <option value="">Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <input 
                      name="birthDate" 
                      type="date"
                      value={faculty.birthDate} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                    />
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <input 
                      name="department" 
                      value={faculty.department} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Department" 
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <input 
                      name="qualification" 
                      value={faculty.qualification} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Qualification" 
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Experience (years)</label>
                  <input 
                    name="experience" 
                    type="number"
                    min="0"
                    value={faculty.experience} 
                    onChange={handleChange}
                    className="form-control form-control-lg" 
                  />
                </div>

                {/* Password (register only) */}
                {!isEditMode && !otpVerified && (
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <input 
                        name="password" 
                        type="password"
                        value={faculty.password} 
                        onChange={handleChange}
                        className="form-control form-control-lg" 
                        placeholder="Password *" 
                        required 
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <input 
                        type="password"
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`form-control form-control-lg ${passwordError ? 'is-invalid' : ''}`} 
                        placeholder="Confirm Password *" 
                        required 
                      />
                      {passwordError && (
                        <small className="text-danger">{passwordError}</small>
                      )}
                    </div>
                  </div>
                )}

                {/* Subjects */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Subjects</label>
                  <div className="input-group mb-3">
                    <input 
                      value={subjectInput} 
                      onChange={(e) => setSubjectInput(e.target.value)}
                      className="form-control form-control-lg" 
                      placeholder="Type subject name" 
                    />
                    <button 
                      type="button" 
                      className="btn btn-outline-success btn-lg" 
                      onClick={handleAddSubject}
                    >
                      Add
                    </button>
                  </div>
                  <div>
                    {faculty.subjects.map((subject, idx) => (
                      <span key={idx} className="badge bg-primary me-2 mb-1 px-3 py-2">
                        {subject}
                        <button 
                          type="button" 
                          className="btn-close btn-close-white ms-2" 
                          onClick={() => handleRemoveSubject(subject)}
                        />
                      </span>
                    ))}
                  </div>
                </div>

                {/* Image */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Profile Image (optional)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="form-control form-control-lg" 
                    onChange={handleImageChange} 
                  />
                  {imagePreview && (
                    <div className="mt-3">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="img-thumbnail rounded shadow-sm mt-2" 
                        style={{ maxWidth: "150px", maxHeight: "150px" }}
                      />
                    </div>
                  )}
                </div>

                {/* OTP Verification - MOVED ABOVE REGISTER BUTTON */}
                {tempId && !otpVerified && (
                  <div className="mb-4 p-4 border rounded bg-light">
                    <h6 className="mb-3 fw-semibold">
                      <i className="bi bi-envelope-check me-2 text-success"></i>
                      Verify Email
                    </h6>
                    <div className="row g-3">
                      <div className="col-md-7">
                        <input 
                          value={otp} 
                          onChange={(e) => setOtp(e.target.value)}
                          className="form-control form-control-lg" 
                          placeholder="Enter 6-digit OTP" 
                          maxLength="6"
                        />
                      </div>
                      <div className="col-md-5">
                        <div className="d-grid gap-2">
                          <button 
                            className="btn btn-success btn-lg" 
                            onClick={handleVerifyOtp}
                            disabled={isProcessing || !otp.trim()}
                          >
                            {isProcessing ? "Verifying..." : "Verify OTP"}
                          </button>
                          <button 
                            className="btn btn-outline-secondary" 
                            onClick={handleResendOtp}
                            disabled={isProcessing}
                          >
                            Resend OTP
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <span className="badge bg-success">OTP Sent ✓</span>
                    </div>
                  </div>
                )}

                {otpVerified && (
                  <div className="alert alert-success border-0 mb-4">
                    <i className="bi bi-check-circle-fill me-2"></i>
                    Registration completed! Redirecting to login...
                  </div>
                )}

                {/* Submit - Now handles ALL steps */}
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 btn-lg py-3 fw-bold" 
                  disabled={isProcessing || passwordError}
                >
                  {isProcessing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-3"></span>
                      Processing...
                    </>
                  ) : isEditMode ? (
                    "💾 Update Profile"
                  ) : otpVerified ? (
                    "✅ Registration Complete!"
                  ) : tempId ? (
                    "🔐 Verify OTP"
                  ) : (
                    "📧 Register & Send OTP"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
