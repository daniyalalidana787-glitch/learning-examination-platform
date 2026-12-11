import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import { Login, Register } from "./pages/Auth";
import { AdminCourses, AdminDashboard, EnrollmentRequests } from "./pages/Admin";
import { CourseDetail, Courses, Profile, StudentDashboard } from "./pages/Student";

export default function App() {
  const {profile,session,loading} = useAuth();
  if (loading) return <div className="page-loader">Loading platform…</div>;
  return <Routes><Route element={<Layout/>}><Route path="/" element={<Home/>}/><Route path="/login" element={session?<Navigate to={profile?.role==="admin"?"/admin":"/dashboard"}/>:<Login/>}/><Route path="/register" element={session?<Navigate to="/dashboard"/>:<Register/>}/>
    <Route element={<ProtectedRoute role="student"/>}><Route path="/dashboard" element={<StudentDashboard/>}/><Route path="/courses" element={<Courses/>}/><Route path="/courses/:id" element={<CourseDetail/>}/><Route path="/profile" element={<Profile/>}/></Route>
    <Route element={<ProtectedRoute role="admin"/>}><Route path="/admin" element={<AdminDashboard/>}/><Route path="/admin/courses" element={<AdminCourses/>}/><Route path="/admin/requests" element={<EnrollmentRequests/>}/></Route>
    <Route path="*" element={<div className="container page-section"><h1>Page not found</h1><a href="/">Return home</a></div>}/></Route></Routes>;
}
