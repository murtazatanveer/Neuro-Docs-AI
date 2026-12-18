import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const APP_NAME = "Neuro Docs AI";

const ROUTE_TITLES = {
  "/login": `Sign In · ${APP_NAME}`,
  "/signup": `Create Account · ${APP_NAME}`,
  "/chats": `Smart Q&A · ${APP_NAME}`,
  "/docs-similarity": `Document Similarity · ${APP_NAME}`,
  "/interview": `Mock Interview · ${APP_NAME}`,
  "/interview/setup-interview": `Setup Mock Interview · ${APP_NAME}`,
};

export default function usePageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || `Page Not Found · ${APP_NAME}`;
  }, [pathname]);
}
