import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Dynamic getters
  const getLocalStorageKey = () => role === "faculty" ? "faculty" : "student";
  const getBasePath = () => `/${role}`;

  useEffect(() => {
    const loadUser = () => {
      setIsLoading(true);
      
      const facultyStored = localStorage.getItem("faculty");
      const studentStored = localStorage.getItem("student");

      if (facultyStored) {
        try {
          const fac = JSON.parse(facultyStored);
          setUser(fac);
          setRole("faculty");
        } catch (err) {
          console.error("Faculty data error:", err);
        }
      } else if (studentStored) {
        try {
          const stu = JSON.parse(studentStored);
          setUser(stu);
          setRole("student");
        } catch (err) {
          console.error("Student data error:", err);
        }
      } else {
        navigate("/");
      }
      setIsLoading(false);
    };

    loadUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("faculty");
    localStorage.removeItem("student");
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="spinner-border text-primary" style={{width: "3rem", height: "3rem"}}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 col-xl-8">
            
            {/* Welcome Card */}
            <div className="card shadow-lg border-0 rounded-4 mb-5 overflow-hidden">
              <div className={`card-header text-white text-center py-5 ${role === 'faculty' ? 'bg-primary' : 'bg-info'}`}>
                <h4 className="h3 fw-bold mb-0">
                  <i className={`bi bi-${role === 'faculty' ? 'person-briefcase-fill' : 'person-lines-fill'} me-3 fs-1`}></i>
                  Welcome
                </h4>
                <h2 className="display-5 fw-bold mb-0">{user.firstName} {user.lastName}</h2>
              </div>
              
              <div className="card-body p-5 text-center">
                <div className={`display-1 text-${role === 'faculty' ? 'primary' : 'info'} mb-4 opacity-75`}>
                  <i className={`bi bi-${role === 'faculty' ? 'easel-fill' : 'journal-bookmark-fill'}`}></i>
                </div>
                
                <h3 className="h2 fw-bold mb-4 text-primary">
                  {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
                </h3>
                
                <p className="lead text-muted mb-5 fs-5">
                  Get started with your {role} portal
                </p>

                {/* Quick Actions */}
                <div className="row g-4 mb-5">
                  <div className="col-md-6 col-lg-4">
                    <Link to={`${getBasePath()}/dashboard`} className="text-decoration-none">
                      <div className="card h-100 border-0 shadow-sm hover-shadow-lg rounded-3 p-4 text-center">
                        <i className="bi bi-speedometer2 fs-1 text-primary mb-3"></i>
                        <h5 className="fw-bold mb-2">Dashboard</h5>
                        <p className="text-muted mb-0">Overview & Stats</p>
                      </div>
                    </Link>
                  </div>
                  
                  <div className="col-md-6 col-lg-4">
                    <Link to={`${getBasePath()}/profile`} className="text-decoration-none">
                      <div className="card h-100 border-0 shadow-sm hover-shadow-lg rounded-3 p-4 text-center">
                        <i className="bi bi-person-circle fs-1 text-success mb-3"></i>
                        <h5 className="fw-bold mb-2">Profile</h5>
                        <p className="text-muted mb-0">Manage details</p>
                      </div>
                    </Link>
                  </div>
                  
                  <div className="col-md-6 col-lg-4">
                    <Link to={`${getBasePath()}/profile`} className="text-decoration-none">
                      <div className="card h-100 border-0 shadow-sm hover-shadow-lg rounded-3 p-4 text-center">
                        <i className="bi bi-gear-fill fs-1 text-warning mb-3"></i>
                        <h5 className="fw-bold mb-2">Profile Settings</h5>
                        <p className="text-muted mb-0">Preferences</p>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex flex-column flex-md-row gap-3 justify-content-center">
                  <Link 
                    to={`${getBasePath()}/dashboard`} 
                    className={`btn btn-lg px-5 py-3 fw-bold shadow-lg rounded-3 ${role === 'faculty' ? 'btn-primary' : 'btn-info'}`}
                  >
                    <i className="bi bi-speedometer2 me-2"></i>
                    Go to Dashboard
                  </Link>
                  
                  <button 
                    className="btn btn-outline-secondary btn-lg px-5 py-3 fw-bold shadow rounded-3"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* Role Info Card */}
            <div className="card shadow border-0 rounded-4">
              <div className="card-body p-4 text-center">
                <h5 className="fw-bold text-muted mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  Quick Info
                </h5>
                <div className="row text-start">
                  <div className="col-md-6">
                    <strong>Email:</strong> <span className="text-primary">{user.email}</span>
                  </div>
                  <div className="col-md-6">
                    {role === 'faculty' && user.department && (
                      <>
                        <strong>Department:</strong> <span className="text-info">{user.department}</span>
                      </>
                    )}
                    {role === 'student' && user.courseOrProgram && (
                      <>
                        <strong>Course:</strong> <span className="text-info">{user.courseOrProgram}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
