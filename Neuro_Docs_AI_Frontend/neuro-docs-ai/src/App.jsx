import "./index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import useAuthListener from "./Common/Hooks/useAuthListener";
import usePageTitle from "./Common/Hooks/usePageTitle";
import ProtectedRoute from "./Configuration/ProtectedRoute";
import PublicOnlyRoute from "./Configuration/PublicOnlyRoute";

import SignupPage from "./SignupPage/SignupPage";
import LoginPage from "./LoginPage/LoginPage";
import ChatsPage from "./ChatsPage/ChatsPage";
import InterviewHubPage from "./MockInterviewPage/InterviewHubPage";
import MockInterviewPage from "./MockInterviewPage/MockInterviewPage";
import SimilarityPage from "./SimilarityPage/SimilarityPage";
import NotFoundPage from "./Common/Components/NotFoundPage";

function RouteTitleManager() {
  usePageTitle();
  return null;
}

export default function App() {
  useAuthListener();

  return (
    <BrowserRouter>
      <RouteTitleManager />
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/chats" element={<ChatsPage />} />
          <Route path="/docs-similarity" element={<SimilarityPage />} />
          <Route path="/interview" element={<InterviewHubPage />} />
          <Route
            path="/interview/setup-interview"
            element={<MockInterviewPage />}
          />
        </Route>

        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
