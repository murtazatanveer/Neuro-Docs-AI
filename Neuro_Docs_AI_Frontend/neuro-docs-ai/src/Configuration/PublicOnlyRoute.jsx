import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "./authStore";
import { isVerifiedUser } from "./authActions";
import ChatsSkeleton from "../Common/Components/ChatsSkeleton";

export default function PublicOnlyRoute() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  if (loading) return <ChatsSkeleton />;
  if (isVerifiedUser(user)) return <Navigate to="/chats" replace />;

  return <Outlet />;
}
