import "./index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import useAuthListener from "./Config/useAuthListener";
import ProtectedRoute from "./Config/ProtectedRoute";
import PublicOnlyRoute from "./Config/PublicOnlyRoute";

import SignupPage from "./SignupPage/SignupPage";
import LoginPage from "./LoginPage/LoginPage";
import ChatsPage from "./ChatsPage/ChatsPage";
import MockInterviewPage from "./MockInterviewPage/MockInterviewPage";
import SimilarityPage from "./SimilarityPage/SimilarityPage";

export default function App() {
  useAuthListener();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/chats" element={<ChatsPage />} />
          <Route path="/compare" element={<SimilarityPage />} />
          <Route path="/interview" element={<MockInterviewPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
