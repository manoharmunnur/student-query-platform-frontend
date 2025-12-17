// src/pages/Index.jsx - ✅ ULTRA SIMPLE
import React from "react";
import { Link } from "react-router-dom";

export default function Index() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5 text-center">
            
            {/* Welcome Header */}
            <div className="mb-5">
              <div className="display-1 mb-4 text-primary opacity-75">
                <i className="bi bi-book-half"></i>
              </div>
              <h1 className="display-4 fw-bold mb-3 lh-1">
                Welcome to
              </h1>
              <h1 className="display-3 fw-bold text-primary mb-0 lh-1">
                Student Query Platform
              </h1>
              <p className="lead text-muted mt-4 mb-0 fs-4">
                Choose your role to continue
              </p>
            </div>

            {/* Two Big Buttons */}
            <div className="row g-4 justify-content-center">
              
              {/* Faculty Button */}
              <div className="col-12 col-md-6">
                <Link to="/faculty/login" className="text-decoration-none">
                  <button className="btn btn-primary btn-lg w-100 py-4 fw-bold shadow-lg rounded-4 fs-4 border-0">
                    <div className="d-flex align-items-center justify-content-center">
                      <i className="bi bi-person-briefcase-fill fs-1 me-3"></i>
                      <div>
                        <div className="h4 mb-1">Faculty Portal</div>
                        <div className="text-primary-emphasis small fw-semibold">Login as Faculty</div>
                      </div>
                    </div>
                  </button>
                </Link>
              </div>

              {/* Student Button */}
              <div className="col-12 col-md-6">
                <Link to="/student/login" className="text-decoration-none">
                  <button className="btn btn-info btn-lg w-100 py-4 fw-bold shadow-lg rounded-4 fs-4 border-0">
                    <div className="d-flex align-items-center justify-content-center">
                      <i className="bi bi-person-lines-fill fs-1 me-3"></i>
                      <div>
                        <div className="h4 mb-1">Student Portal</div>
                        <div className="text-info-emphasis small fw-semibold">Login as Student</div>
                      </div>
                    </div>
                  </button>
                </Link>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
