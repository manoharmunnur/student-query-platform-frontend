import axios from "axios";

const FACULTY_BASE = "http://localhost:8080/sqp/faculty";
const FORGOT_BASE = "http://localhost:8080/forgot-password";

// const FACULTY_BASE = "https://student-query-platform-backend.onrender.com/sqp/faculty";
// const FORGOT_BASE = "https://student-query-platform-backend.onrender.com/forgot-password";

class FacultyService {
  // TEMP REGISTRATION + OTP FLOW
  registerTempFaculty(faculty, imageFile) {
    const formData = new FormData();
    
    const tempFaculty = {
      firstName: faculty.firstName || "",
      lastName: faculty.lastName || "",
      email: faculty.email || "",
      phone: parseInt(faculty.phone) || 0,
      password: faculty.password || "",
      gender: faculty.gender || null,
      birthDate: faculty.birthDate || null,
      department: faculty.department || null,
      qualification: faculty.qualification || null,
      subjects: faculty.subjects || [],
      experience: parseInt(faculty.experience) || 0
    };

    formData.append("faculty", JSON.stringify(tempFaculty));
    if (imageFile) formData.append("image", imageFile);

    console.log("Sending temp faculty:", tempFaculty);
    return axios.post(`${FACULTY_BASE}/register-temp`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
  }

  sendOtp(tempId) {
    return axios.post(`${FACULTY_BASE}/send-otp/${tempId}`);
  }

  verifyOtp(tempId, otp) {
    return axios.post(`${FACULTY_BASE}/verify-otp`, { 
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

  // LOGIN
  loginFaculty(email, password) {
    return axios.post(`${FACULTY_BASE}/login`, { email, password });
  }

  // CRUD
  getFacultyById(id) {
    return axios.get(`${FACULTY_BASE}/id/${id}`);
  }

  getFacultyByEmail(email) {
    return axios.get(`${FACULTY_BASE}/email/${email}`);
  }

  getFacultyByPhone(phone) {
    return axios.get(`${FACULTY_BASE}/phone/${phone}`);
  }

  getFacultyImage(id) {
    return axios.get(`${FACULTY_BASE}/${id}/image`, { 
      responseType: "blob" 
    });
  }

  updateFaculty(facultyId, faculty, imageFile) {
    const formData = new FormData();
    formData.append("faculty", JSON.stringify(faculty));
    if (imageFile) formData.append("image", imageFile);

    return axios.put(`${FACULTY_BASE}/update/${facultyId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
  }

  deleteFaculty(facultyId) {
    return axios.delete(`${FACULTY_BASE}/delete/${facultyId}`);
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

export default new FacultyService();
