import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { NotificationProvider } from "../page/Settings/NotiContext"; 
import toast, { Toaster } from "react-hot-toast";
import Register from "../page/Login/register";
import StudentForm from "../page/Majors/StudentForm";
import Layout from "../components/layout/layout";
import Dashboard from "../page/Dashboard/dashboard";
import Approval from "../page/Dashboard/Approval";
import IssueDiploma from "../page/Diploma/IssueDiploma";
import IssueCopy from "../page/Copy/Copy";
import Revoke from "../page/Revoke/Revoke";
import HandleExcel from "../page/Diploma/HandleExcel";
import Majors from "../page/Majors/Majors";
import Faculty from "../page/Majors/Faculty";
import Infor from "../page/Majors/Infor";
import SendNoti from "../page/Settings/GetNotification";
import AddNoti from "../page/Settings/AddNoti";
import UserManager from "../page/Settings/UserManager";
import Guest from "../page/Guest/guest";
import Login from "../page/Login/login";
import IssueAmend from "../page/Revoke/Amend";
import CertificatePreview from "../page/Diploma/Show";
import Request from "../page/Request/request";
import Submitted from "../page/Request/submitted";

const ROLES = {
  ADMIN: "Admin",
  STUDENT: "User"
};

const ProtectedRoute = ({ children, roles }) => {
  const role = localStorage.getItem("role");

  if (!role || (role !== ROLES.ADMIN && role !== ROLES.STUDENT)) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const token = localStorage.getItem("accessToken");

  return (
    <Router>
   
      <NotificationProvider token={token}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><Dashboard /></Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/revoke"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><Revoke /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/studentform"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><StudentForm /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/issue"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><IssueDiploma /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/show"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><CertificatePreview /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/copy"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><IssueCopy /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/process"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><HandleExcel /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/majors"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><Majors /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/faculty"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><Faculty /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/manager"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><UserManager /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/sendnoti"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><SendNoti /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/addnoti"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <Layout><AddNoti /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/amend"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><IssueAmend /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/infor"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><Infor /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/result"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><Submitted /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/approval"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><Approval /></Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/request"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT, ROLES.ADMIN]}>
                <Layout><Request /></Layout>
              </ProtectedRoute>
            }
          />

          <Route path="/guest" element={<Guest />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Guest />} />

          <Route path="*" element={<div className="p-10 text-center text-red-500 font-bold">404 Not Found</div>} />
        </Routes>
      </NotificationProvider>
       <Toaster position="bottom-right" />
    </Router>
  );
}

export default App;