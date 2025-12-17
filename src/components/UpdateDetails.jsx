// src/components/profile/UpdateDetails.jsx - ✅ SINGLE COMPONENT
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";
import FacultyForm from "./faculty/FacultyForm";
import StudentForm from "./student/StudentForm";

export default function UpdateDetails() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Detect role from URL
  const pathSegments = location.pathname.split('/');
  const urlRole = pathSegments[1] === 'faculty' ? 'faculty' : 'student';

  // Dynamic service getter
  const getService = () => role === "faculty" ? FacultyService : StudentService;
  const getLocalStorageKey = () => role === "faculty" ? "faculty" : "student";
  const getLoginPath = () => `/${role}/login`;

  useEffect(() => {
    const loadUser = async () => {
      setRole(urlRole);
      
      const stored = localStorage.getItem(getLocalStorageKey());
      if (!stored) {
        navigate(getLoginPath());
        return;
      }

      try {
        const userData = JSON.parse(stored);
        const service = getService();
        const res = await service[`get${role.charAt(0).toUpperCase() + role.slice(1)}ById`](userData.id);
        setUser(res.data);
      } catch (err) {
        console.error("Load user error:", err);
        localStorage.removeItem(getLocalStorageKey());
        navigate(getLoginPath());
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, [navigate, role, urlRole, getLocalStorageKey, getLoginPath, getService]);

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-5 bg-light">
        <div className="spinner-border text-primary" role="status" style={{width: "3rem", height: "3rem"}}>
          <span className="visually-hidden">Loading profile...</span>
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
              Profile not found. <a href={getLoginPath()} className="alert-link fw-bold">Login again</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render appropriate form based on role
  return role === 'faculty' ? (
    <FacultyForm facultyData={user} mode="edit" />
  ) : (
    <StudentForm studentData={user} mode="edit" />
  );
}
