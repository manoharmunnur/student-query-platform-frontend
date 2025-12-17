// src/pages/Register.jsx
import FacultyForm from "../components/faculty/FacultyForm";
import StudentForm from "./student/StudentForm";

export default function Register() {
  return (
    <div className="min-vh-100 bg-gradient" 
         style={{ 
           background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
         }}>
          <StudentForm mode="register" />
      {/* <FacultyForm mode="register" /> */}
    </div>
  );
}
