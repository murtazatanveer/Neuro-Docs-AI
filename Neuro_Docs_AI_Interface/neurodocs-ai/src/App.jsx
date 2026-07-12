import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./auth/pages/LoginPage";
import SignUpPage from "./auth/pages/SignUpPage";
import SmartQAPage from "./modules/smart-qa/pages/SmartQAPage";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/smart-qa" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route
        path="/smart-qa"
        element={
          <ProtectedRoute>
            <SmartQAPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/smart-qa/:chatTopic"
        element={
          <ProtectedRoute>
            <SmartQAPage />
          </ProtectedRoute>
        }
      />
      <Route path="/dashboard" element={<Navigate to="/smart-qa" replace />} />
      <Route path="*" element={<Navigate to="/smart-qa" replace />} />
    </Routes>
  );
}
