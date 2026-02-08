import React from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Login from "../Pages/auth/login";
import Register from "../Pages/auth/register";
import Home from "../Pages/Home/home";
import Layout from "../layout/layout";
import Dashboard from "../Pages/dashboard/dashboard";
import Team from "../Pages/teams/team";
import MemberAdd from "../Pages/members/memberadd";
import PlanPage from "../Pages/Plans/plan";
import Project from "../Pages/project/project";
import BoardPage from "../Pages/Board/boardPage";
import { getLoggedUser } from "../api/apicall";
import AuthLoader from "../Pages/auth/authLoader";

const ProtectedRoute = ({ children }) => {
  // const token = localStorage.getItem("accessToken");
  const userDataString = localStorage.getItem("userData");
  const location = useLocation();

  if (!userDataString) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userData = JSON.parse(userDataString);
  const hasWorkspace = !!userData?.workspaceId;

  if (!hasWorkspace) {
    return <Navigate to="/plan" replace />;
  }

  return children;
};

const AuthenticatedRoute = ({ children }) => {
  const token = localStorage.getItem("accessToken");
  const userDataString = localStorage.getItem("userData");
  const location = useLocation();

  if (!token || !userDataString) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userData = JSON.parse(userDataString);
  const hasWorkspace = !!userData?.workspaceId;

  if (hasWorkspace) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("accessToken");
  const userDataString = localStorage.getItem("userData");

  if (userDataString) {
    const userData = JSON.parse(userDataString);
    const hasWorkspace = !!userData?.workspaceId;
    return <Navigate to={hasWorkspace ? "/dashboard" : "/plan"} replace />;
  }

  return children;
};

const ProtectedLayout = () => (
  <Layout>
    <Outlet />
  </Layout>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Home />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/plan"
        element={
          // <AuthenticatedRoute>
          //   <PlanPage />
          // </AuthenticatedRoute>
           <PublicRoute>
            <PlanPage />
          </PublicRoute>
        }
      />

           <Route
        path="/auth"
        element={
           <PublicRoute>
            <AuthLoader />
          </PublicRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/teams" element={<Team />} />
        <Route path="/membersadd" element={<MemberAdd />} />
        <Route path="/project" element={<Project />} />
        <Route path="/board/:projectId" element={<BoardPage />} />{" "}
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
