// src/components/student/StudentForm.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentService from "../../services/StudentService";

export default function StudentForm({ mode = "register", studentData = null }) {
  const navigate = useNavigate();
  const isEditMode = mode === "edit";

  const [student, setStudent] = useState({
    id: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    birthDate: "",
    courseOrProgram: "",
    yearOrSemester: "",
    password: ""
  });

  const [courseInput, setCourseInput] = useState("");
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
    if (isEditMode && studentData) {
      setStudent({ ...studentData, password: "" });
      setOtpVerified(true);
    }
  }, [isEditMode, studentData]);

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
    if (!isEditMode && student.password && confirmPassword) {
      setPasswordError(
        student.password !== confirmPassword ? "Passwords do not match" : ""
      );
    }
  }, [student.password, confirmPassword, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent(prev => ({ ...prev, [name]: value }));
  };

  const handleAddCourse = () => {
    const course = courseInput.trim();
    if (course && student.courseOrProgram && !student.courseOrProgram.includes(course)) {
      setStudent(prev => ({ 
        ...prev, 
        courseOrProgram: prev.courseOrProgram ? `${prev.courseOrProgram}, ${course}` : course 
      }));
    }
    setCourseInput("");
  };

  const handleRemoveCourse = (course) => {
    setStudent(prev => ({ 
      ...prev, 
      courseOrProgram: prev.courseOrProgram
        .split(', ')
        .filter(c => c !== course)
        .join(', ')
    }));
  };

  const handleImageChange = (e) => {
    setSelectedImage(e.target.files[0]);
  };

  // STEP 1: Temp Registration (Main Submit Button)
  const handleRegisterTemp = async (e) => {
    e?.preventDefault();
    if (!student.email.trim()) {
      setMessage({ type: "error", text: "Email is required" });
      return;
    }

    setIsProcessing(true);
    setMessage(null);
    try {
      const res = await StudentService.registerTempStudent(student, selectedImage);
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
      await StudentService.sendOtp(tempId);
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
      await StudentService.verifyOtp(tempId, otp);
      setOtpVerified(true);
      setMessage({ 
        type: "success", 
        text: "🎉 Registration completed successfully! Redirecting to login..." 
      });
      setTimeout(() => navigate("/student/login"), 2500);
    } catch (err) {
      console.error("Verify OTP error:", err);
      let errorMsg = "Something went wrong";
      
      if (err.message?.includes("already exists") || err.response?.status === 409) {
        errorMsg = "Email or phone already registered. Please <a href='/student/login' className='text-white fw-bold'>login instead</a>.";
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
      await StudentService.updateStudent(student.id, student, selectedImage);
      setMessage({ type: "success", text: "✅ Profile updated successfully" });
      setTimeout(() => navigate("/student/profile"), 1500);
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
                {isEditMode ? "Edit Profile" : "Student Registration"}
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
                      value={student.firstName} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="First Name *" 
                      required 
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <input 
                      name="lastName" 
                      value={student.lastName} 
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
                    value={student.email} 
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
                      value={student.phone} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Phone Number *" 
                      required 
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <select 
                      name="gender" 
                      value={student.gender} 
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
                      value={student.birthDate} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                    />
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <input 
                      name="courseOrProgram" 
                      value={student.courseOrProgram} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Course/Program" 
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <input 
                      name="yearOrSemester" 
                      type="number"
                      min="1"
                      max="8"
                      value={student.yearOrSemester} 
                      onChange={handleChange}
                      className="form-control form-control-lg" 
                      placeholder="Year/Semester" 
                    />
                  </div>
                </div>

                {/* Password (register only) */}
                {!isEditMode && !otpVerified && (
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <input 
                        name="password" 
                        type="password"
                        value={student.password} 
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
