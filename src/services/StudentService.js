import axios from "axios";

const STUDENT_BASE = "http://localhost:8080/sqp/student";
const FORGOT_BASE = "http://localhost:8080/forgot-password";

// const STUDENT_BASE = "https://student-query-platform-backend.onrender.com/sqp/student";
// const FORGOT_BASE = "https://student-query-platform-backend.onrender.com/forgot-password";

class StudentService {

  
  // Register student (multipart form-data)
  registerTempStudent(student, imageFile) {
    const formData = new FormData();

    const tempStudent = {
      firstName: student.firstName || "",
      lastName: student.lastName || "",
      email: student.email || "",
      phone: parseInt(student.phone) || 0,
      password: student.password || "",
      gender: student.gender || null,
      birthDate: student.birthDate || null,
      courseOrProgram: student.courseOrProgram || null,
      yearOrSemester: parseInt(student.yearOrSemester) || null
    };

    // Convert faculty object → JSON string
    formData.append("student", JSON.stringify(student));

    // Add image if selected
    if (imageFile) {
      formData.append("image", imageFile);
    }
    
    console.log("Sending temp student:", tempStudent);

    return axios.post(`${STUDENT_BASE}/register-temp`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
  // 1. Send OTP
  sendOtp(tempId) {
    return axios.post(`${STUDENT_BASE}/send-otp/${tempId}`);
  }

  // 2. Verify OTP
  verifyOtp(tempId, otp) {
    return axios.post(`${STUDENT_BASE}/verify-otp`, { 
      userId: tempId, 
      emailOtp: otp 
    }).catch(error => {
      if (error.response?.status === 409) {
        const errorMsg = error.response.data?.message || 
                        error.response.data?.error || 
                        "Email or phone already exists";
        throw new Error(errorMsg);
      }
      throw error;
    });
  }

  

  loginStudent(email, password) {
    return axios.post(`${STUDENT_BASE}/login`, { email, password });
  }


  // Get student by ID
  getStudentById(id) {
    console.log(id)
    return axios.get(`${STUDENT_BASE}/id/${id}`);
  }

  // ⭐ NEW: Fetch student image
  getStudentImage(id) {
    console.log(id)
    return axios.get(`${STUDENT_BASE}/${id}/image`, {
      responseType: "blob"   // <--- very important
    });
  }

  // Get student by email
  getStudentByEmail(email) {
    return axios.get(`${STUDENT_BASE}/email/${email}`);
  }

  // Get Student by phone
  getStudentByPhone(phone) {
    return axios.get(`${STUDENT_BASE}/phone/${phone}`);
  }

  // Update Student
  updateStudent(studentId, student, imageFile) {
    const formData = new FormData();
    formData.append("student", JSON.stringify(student));

    if (imageFile) {
      formData.append("image", imageFile);
    }

    return axios.put(`${STUDENT_BASE}/update/${studentId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
  }

  // Delete Student
  deleteStudent(studentId) {
    return axios.delete(`${STUDENT_BASE}/delete/${studentId}`);
  }

  
  // FORGOT PASSWORD (separate base URL)
  forgotPasswordSendOtp(email) {
    return axios.post(`${FORGOT_BASE}/request`, null, {
      params: { email }
    });
  }

  forgotPasswordVerifyOtp(email, otp) {
    return axios.post(`${FORGOT_BASE}/verify-otp`, null, {
      params: { email, otp }
    });
  }

  forgotPasswordReset(resetToken, newPassword) {
    return axios.patch(`${FORGOT_BASE}/reset-password`, null, {
      params: { resetToken, newPassword }
    });
  }

}

export default new StudentService();
