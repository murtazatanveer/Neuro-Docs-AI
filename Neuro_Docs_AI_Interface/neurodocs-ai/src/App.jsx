import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./auth/pages/LoginPage";
import SignUpPage from "./auth/pages/SignUpPage";
import SmartQAPage from "./modules/smart-qa/pages/SmartQAPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import DocumentSimilarity from "./modules/DocumentSimilarity/DocumentSimilarity";
import MockInterviewPage from "./modules/mock-interview/pages/MockInterviewPage";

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
      <Route
        path="/documents-similarity"
        element={
          <ProtectedRoute>
            <DocumentSimilarity />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mock-interview"
        element={
          <ProtectedRoute>
            <MockInterviewPage />
          </ProtectedRoute>
        }
      />

      <Route path="/dashboard" element={<Navigate to="/smart-qa" replace />} />
      <Route path="*" element={<Navigate to="/smart-qa" replace />} />
    </Routes>
  );
}
