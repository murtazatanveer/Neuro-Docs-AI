import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "./authStore";
import ChatsSkeleton from "../Common/ChatsSkeleton";

export default function PublicOnlyRoute() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  if (loading) return <ChatsSkeleton />;
  if (user) return <Navigate to="/chats" replace />;

  return <Outlet />;
}
