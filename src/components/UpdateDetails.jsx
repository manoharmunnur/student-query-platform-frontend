import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import FacultyService from "../services/FacultyService";
import StudentService from "../services/StudentService";
import FacultyForm from "./faculty/FacultyForm";
import StudentForm from "./student/StudentForm";

export default function UpdateDetails() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ ROLE comes ONLY from URL
  const role = location.pathname.startsWith("/faculty") ? "faculty" : "student";

  const service = role === "faculty" ? FacultyService : StudentService;
  const storageKey = role === "faculty" ? "faculty" : "student";
  const loginPath = `/${role}/login`;

  useEffect(() => {
    const loadUser = async () => {
      const stored = localStorage.getItem(storageKey);

      if (!stored) {
        navigate(loginPath);
        return;
      }

      try {
        const userData = JSON.parse(stored);
        const method =
          role === "faculty" ? "getFacultyById" : "getStudentById";

        const res = await service[method](userData.id);
        setUser(res.data);
      } catch (err) {
        console.error("Load user error:", err);
        localStorage.removeItem(storageKey);
        navigate(loginPath);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, [navigate, role]);

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-5 bg-light">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="alert alert-warning text-center mt-5">
        Profile not found. <a href={loginPath}>Login again</a>
      </div>
    );
  }

  return role === "faculty" ? (
    <FacultyForm facultyData={user} mode="edit" />
  ) : (
    <StudentForm studentData={user} mode="edit" />
  );
}
