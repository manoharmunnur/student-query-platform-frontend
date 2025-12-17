import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  // Dynamic service getter
  const getService = () => role === "faculty" ? FacultyService : StudentService;
  const getLocalStorageKey = () => role === "faculty" ? "faculty" : "student";
  const getBasePath = () => `/${role}`;
  const getEditPath = () => `${getBasePath()}/edit-profile`;
  const getHomePath = () => `${getBasePath()}/home`;

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      // Check faculty first
      const facultyStored = localStorage.getItem("faculty");
      if (facultyStored) {
        try {
          const loggedFaculty = JSON.parse(facultyStored);
          const res = await FacultyService.getFacultyById(loggedFaculty.id);
          setUser(res.data);
          setRole("faculty");

          if (res.data.facultyImage) {
            setImageUrl(`data:image/jpeg;base64,${res.data.facultyImage}`);
          }
          setIsLoading(false);
          return;
        } catch (err) {
          console.error("Faculty profile load error:", err);
          localStorage.removeItem("faculty");
        }
      }

      // Check student
      const studentStored = localStorage.getItem("student");
      if (studentStored) {
        try {
          const loggedStudent = JSON.parse(studentStored);
          const res = await StudentService.getStudentById(loggedStudent.id);
          setUser(res.data);
          setRole("student");

          if (res.data.studentImage) {
            setImageUrl(`data:image/jpeg;base64,${res.data.studentImage}`);
          }
          setIsLoading(false);
          return;
        } catch (err) {
          console.error("Student profile load error:", err);
          localStorage.removeItem("student");
        }
      }

      // No valid session
      navigate("/");
      setIsLoading(false);
    };

    checkAuthAndLoad();
  }, [navigate]);

  const handleDelete = async () => {
    if (!window.confirm(`⚠️ Delete your ${role} account? This cannot be undone!`)) return;
    
    try {
      await getService()[`delete${role.charAt(0).toUpperCase() + role.slice(1)}`](user.id);
      localStorage.removeItem(getLocalStorageKey());
      alert("✅ Account deleted successfully!");
      navigate(`${getBasePath()}/login`);
    } catch (error) {
      alert("❌ Delete failed. Try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3 bg-light">
        <div className="spinner-border text-primary" role="status" style={{width: "3rem", height: "3rem"}}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-fluid mt-5 p-3">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="alert alert-warning text-center rounded-4 shadow">
              Profile not found. <Link to="/" className="alert-link fw-bold">Go to Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 py-4 py-md-5 bg-light">
      {/* Mobile Back Button */}
      <div className="container-fluid px-3 px-md-4">
        <div className="row mb-4">
          <div className="col-12">
            <button 
              className="btn btn-outline-primary mb-3 d-md-none shadow-sm"
              onClick={() => navigate(getHomePath())}
            >
              <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="container-fluid px-3 px-lg-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-9 col-xl-8 col-xxl-7">
            
            {/* Header Card */}
            <div className="card shadow-xl border-0 rounded-5 mb-4 overflow-hidden">
              <div className={`card-header bg-gradient text-white p-4 p-md-5 text-center position-relative overflow-hidden ${
                role === 'faculty' ? 'bg-primary' : 'bg-info'
              }`}>
                <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark opacity-10"></div>
                <h1 className="display-5 display-md-4 fw-bold mb-2 lh-1 position-relative">
                  <i className={`bi bi-${role === 'faculty' ? 'person-briefcase-fill' : 'person-lines-fill'} fs-1 me-3 d-inline-block`}></i>
                  {role.charAt(0).toUpperCase() + role.slice(1)} Profile
                </h1>
                <p className="lead opacity-90 fw-bold mb-0 position-relative">
                  {user.firstName} {user.lastName}
                </p>
              </div>
            </div>

            {/* Profile Content */}
            <div className="card shadow-xl border-0 rounded-5 overflow-hidden">
              <div className="card-body p-3 p-md-4 p-lg-5">
                
                {/* Profile Image */}
                <div className="text-center mb-5">
                  <div className="position-relative mx-auto d-inline-block" style={{width: '140px'}}>
                    <img
                      src={imageUrl || "https://via.placeholder.com/140x140/6c757d/ffffff?text=👤"}
                      alt="Profile"
                      className="rounded-5 shadow-lg border border-5 border-white w-100 h-auto object-fit-cover"
                      style={{height: '140px'}}
                    />
                    <div className={`position-absolute bottom-0 end-0 bg-${role === 'faculty' ? 'success' : 'info'} rounded-4 p-2 shadow-lg border border-4 border-white translate-middle`}>
                      <i className="bi bi-check-circle-fill text-white fs-5"></i>
                    </div>
                  </div>
                </div>

                {/* Dynamic Info Cards */}
                <div className="row g-3 g-md-4 mb-5">
                  
                  {/* Personal Info */}
                  <div className="col-12 col-lg-6">
                    <div className="card border-0 h-100 shadow-sm bg-white rounded-4 p-3 p-md-4 overflow-hidden">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-4">
                          <div className="bg-primary rounded-circle p-2 me-3 shadow-sm">
                            <i className="bi bi-person-badge-fill text-white fs-5"></i>
                          </div>
                          <h5 className="fw-bold text-primary mb-0">Personal Info</h5>
                        </div>
                        
                        <div className="row g-3 g-sm-2">
                          <div className="col-6 col-sm-5"><strong>ID:</strong></div>
                          <div className="col-6 col-sm-7 small fw-semibold">{user.id}</div>
                          
                          <div className="col-6 col-sm-5"><strong>First Name:</strong></div>
                          <div className="col-6 col-sm-7 fw-semibold">{user.firstName}</div>
                          
                          <div className="col-6 col-sm-5"><strong>Last Name:</strong></div>
                          <div className="col-6 col-sm-7 fw-semibold">{user.lastName}</div>
                          
                          <div className="col-6 col-sm-5"><strong>Email:</strong></div>
                          <div className="col-6 col-sm-7 text-primary small">{user.email}</div>
                          
                          <div className="col-6 col-sm-5"><strong>Phone:</strong></div>
                          <div className="col-6 col-sm-7">{user.phone || "N/A"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Role-Specific Info */}
                  <div className="col-12 col-lg-6">
                    <div className="card border-0 h-100 shadow-sm bg-white rounded-4 p-3 p-md-4 overflow-hidden">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-4">
                          <div className={`bg-${role === 'faculty' ? 'success' : 'info'} rounded-circle p-2 me-3 shadow-sm`}>
                            <i className={`bi bi-${role === 'faculty' ? 'briefcase-fill' : 'book-half-fill'} text-white fs-5`}></i>
                          </div>
                          <h5 className={`fw-bold text-${role === 'faculty' ? 'success' : 'info'} mb-0`}>
                            {role === 'faculty' ? 'Professional' : 'Academic'} Info
                          </h5>
                        </div>
                        
                        <div className="row g-3 g-sm-2">
                          {role === 'faculty' ? (
                            <>
                              <div className="col-6 col-sm-5"><strong>Gender:</strong></div>
                              <div className="col-6 col-sm-7">{user.gender || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Department:</strong></div>
                              <div className="col-6 col-sm-7 text-info fw-semibold">{user.department || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Qualification:</strong></div>
                              <div className="col-6 col-sm-7">{user.qualification || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Experience:</strong></div>
                              <div className="col-6 col-sm-7 fw-semibold">{user.experience || 0} years</div>
                            </>
                          ) : (
                            <>
                              <div className="col-6 col-sm-5"><strong>Gender:</strong></div>
                              <div className="col-6 col-sm-7">{user.gender || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Course/Program:</strong></div>
                              <div className="col-6 col-sm-7 text-info fw-semibold">{user.courseOrProgram || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Year/Semester:</strong></div>
                              <div className="col-6 col-sm-7 fw-semibold">{user.yearOrSemester || "N/A"}</div>
                              
                              <div className="col-6 col-sm-5"><strong>Birth Date:</strong></div>
                              <div className="col-6 col-sm-7">{user.birthDate || "N/A"}</div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Card */}
                  <div className="col-12">
                    <div className="card border-0 shadow-sm bg-white rounded-4 p-3 p-md-4 overflow-hidden">
                      <div className="card-body">
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
                          <div className="d-flex align-items-center">
                            <div className="bg-warning rounded-circle p-2 me-3 shadow-sm">
                              <i className="bi bi-shield-check text-white fs-5"></i>
                            </div>
                            <h5 className="fw-bold text-warning mb-0">Account Status</h5>
                          </div>
                          <div className={`badge fs-5 px-4 py-3 fw-bold shadow-sm rounded-pill ${
                            user.verified 
                              ? 'bg-success text-white' 
                              : 'bg-warning text-dark'
                          }`}>
                            <i className={`bi bi-${user.verified ? 'check-circle-fill' : 'clock-fill'} me-2`}></i>
                            {user.verified ? 'Verified' : 'Pending Verification'}
                          </div>
                        </div>
                        
                        {role === 'faculty' && user.subjects?.length > 0 && (
                          <div className="mb-4">
                            <strong>Subjects:</strong>
                            <div className="mt-2">
                              {user.subjects.map((subject, idx) => (
                                <span key={idx} className="badge bg-success-subtle text-success border border-success-subtle me-2 mb-2 fs-6 px-3 py-2 rounded-pill">
                                  {subject}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="row g-3 g-md-4">
                  <div className="col-12 col-sm-6 col-md-4">
                    <button
                      className="btn btn-primary w-100 btn-lg py-3 fw-bold shadow-lg rounded-4 fs-6"
                      onClick={() => navigate(getEditPath())}
                    >
                      <i className="bi bi-pencil-square me-2"></i>
                      Edit Profile
                    </button>
                  </div>
                  <div className="col-12 col-sm-6 col-md-4">
                    <button
                      className="btn btn-outline-secondary w-100 btn-lg py-3 fw-bold shadow-lg rounded-4 fs-6"
                      onClick={() => navigate(getHomePath())}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Back to Home
                    </button>
                  </div>
                  <div className="col-12 col-sm-12 col-md-4">
                    <button
                      className="btn btn-danger w-100 btn-lg py-3 fw-bold shadow-lg rounded-4 fs-6"
                      onClick={handleDelete}
                    >
                      <i className="bi bi-trash3 me-2"></i>
                      Delete Account
                    </button>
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
