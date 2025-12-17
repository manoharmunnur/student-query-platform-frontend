import { useEffect, useState } from "react";
import StudentService from "../../services/StudentService";
import StudentForm from "./StudentForm";

export default function EditStudent() {
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("student");
    const user = JSON.parse(stored);

    StudentService.getStudentById(user.id)
      .then((res) => setStudent(res.data))
      .catch((err) => console.log(err));
  }, []);

  if (!student) return <p>Loading...</p>;

  return <StudentForm studentData={student} mode="edit" />;
}
