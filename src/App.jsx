
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Student pages
import Welcome from "./pages/Welcome";
import Calendar from "./pages/Calendar";
import DailyWords from "./pages/DailyWords";
import Challenge from "./pages/Challenge";
import Results from "./pages/Results";
import StudentAuth from "./pages/StudentAuth";

// Student authentication
import StudentProtectedRoute from "./components/auth/StudentProtectedRoute";

// Admin pages
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import ManageWords from "./admin/pages/ManageWords";
import DailySchedule from "./admin/pages/DailySchedule";
import ManageQuiz from "./admin/pages/ManageQuiz";
import AdminSettings from "./admin/pages/AdminSettings";
import ManageStudents from "./admin/pages/ManageStudents";

// Admin components
import ProtectedRoute from "./admin/components/ProtectedRoute";
import AdminLayout from "./admin/components/AdminLayout";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public student pages */}
        <Route path="/" element={<Welcome />} />

        <Route
          path="/login"
          element={<StudentAuth mode="login" />}
        />

        <Route
          path="/register"
          element={<StudentAuth mode="register" />}
        />

        {/* Protected student pages */}
        <Route element={<StudentProtectedRoute />}>
          <Route path="/calendar" element={<Calendar />} />

          <Route path="/words/:date" element={<DailyWords />} />

          <Route path="/challenge/:date" element={<Challenge />} />

          <Route path="/results/:date" element={<Results />} />
        </Route>

        {/* Admin login remains separate */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Protected admin pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>

            <Route
              path="/admin"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/words"
              element={<ManageWords />}
            />

            <Route
              path="/admin/schedule"
              element={<DailySchedule />}
            />

            <Route
              path="/admin/quizzes"
              element={<ManageQuiz />}
            />

            <Route
  path="/admin/students"
  element={<ManageStudents />}
/>

            <Route
              path="/admin/settings"
              element={<AdminSettings />}
            />

            

          </Route>
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
