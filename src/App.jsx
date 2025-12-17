import { BrowserRouter, Routes, Route } from "react-router-dom";

// Common
import Header from "./components/Header";
import Home from "./components/Home";
import Register from "./components/Register";
import Login from "./components/Login";
import ForgotPassword from "./components/ForgotPassword";
import Index from "./components/Index";
import Profile from "./components/Profile";
import UpdateDetails from "./components/UpdateDetails";
import FacultyDashboard from "./components/faculty/FacultyDashboard";
import StudentDashboard from "./components/student/StudentDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Header />

      <Routes>

        {/* -----------------------------------------------------
            Default Landing Page (CHOOSE ONE)
        ------------------------------------------------------*/}
        <Route path="/" element={<Index />} />

        {/* Faculty Login as default */}
        <Route path="/faculty" element={<Login />} />

        {/* Student Login as default */}
        <Route path="/student" element={<Login />} />

        {/* Or Home as default */}

        {/* -----------------------------------------------------
            FACULTY ROUTES
        ------------------------------------------------------*/}
        <Route path="/faculty/register" element={<Register />} />
        <Route path="/faculty/login" element={<Login />} />
        <Route path="/faculty/forgot-password" element={<ForgotPassword />} />
        <Route path="/faculty/home" element={<Home />} />
        <Route path="/faculty/profile" element={<Profile />} />
        <Route path="/faculty/edit-profile" element={<UpdateDetails />} />
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />

        {/* -----------------------------------------------------
            STUDENT ROUTES
        ------------------------------------------------------*/}
        <Route path="/student/register" element={<Register />} />
        <Route path="/student/login" element={<Login />} />
        <Route path="/student/forgot-password" element={<ForgotPassword />} />
        <Route path="/student/home" element={<Home />} />
        <Route path="/student/profile" element={<Profile />} />
        <Route path="/student/edit-profile" element={<UpdateDetails />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />


      </Routes>
    </BrowserRouter>
  );
}
