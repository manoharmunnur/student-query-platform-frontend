import { useLocation } from "react-router-dom";
import FacultyForm from "./faculty/FacultyForm";
import StudentForm from "./student/StudentForm";

export default function Register() {
  const location = useLocation();

  // detect role from URL
  const role = location.pathname.includes("faculty") ? "faculty" : "student";

  return (
    <div
      className="min-vh-100 bg-gradient"
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      {role === "student" && <StudentForm mode="register" />}
      {role === "faculty" && <FacultyForm mode="register" />}
    </div>
  );
}
