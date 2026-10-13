import axios from "axios";
import { auth } from "./FirebaseConfig";

/* Base axios instance */
export const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 20000,
});

/* Attach fresh Firebase ID token to every request */
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.authToken = `Bearer_${token}`;
  }
  return config;
});

/* =========================================================
   Response interceptor
   Backend contract: { success, message, displayUi, data }
   ========================================================= */
api.interceptors.response.use(
  (res) => {
    const body = res?.data;
    const displayUi = body?.displayUi === true;
    if (body && typeof body === "object") {
      body._showMessage = displayUi && !!body.message;
    }
    return res;
  },
  (err) => {
    const status = err?.response?.status;
    const body = err?.response?.data;
    const displayUi = body?.displayUi === true;
    const serverMessage = body?.message;

    let message;
    if (displayUi && serverMessage) {
      message = serverMessage;
    } else if (!err?.response) {
      message = "Network error. Please check your connection.";
    } else if (status === 401) {
      message = "Session expired. Please sign in again.";
    } else if (status === 403) {
      message = "You don't have permission to do this.";
    } else if (status === 404) {
      message = "The requested resource was not found.";
    } else if (status === 413) {
      message = "File is too large.";
    } else if (status === 422) {
      message = "Invalid input. Please check and try again.";
    } else if (status >= 500) {
      message = "Internal server error. Please try again.";
    } else {
      message = "Something went wrong. Please try again.";
    }

    return Promise.reject(Object.assign(new Error(message), { status }));
  },
);

/* =========================================================
   API functions
   ========================================================= */

/* ---------- Upload a document ---------- */
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/smart-qa/set-doc", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/* ---------- List all chats ---------- */
export async function getChats() {
  const { data } = await api.get("/smart-qa/get-chats");
  // 🔑 Get the Firebase ID token and log it
  try {
    const token = await auth.currentUser.getIdToken();
    console.log("🔐 Firebase ID Token:", token);

    const payload = JSON.parse(atob(token.split(".")[1]));
    console.log("📋 Token payload:", payload);

    const expiresAt = new Date(payload.exp * 1000).toLocaleTimeString();
    console.log("⏰ Token expires at:", expiresAt);
  } catch (err) {
    console.error("Failed to get ID token:", err);
  }
  return data;
}

/* ---------- Get one chat's history ---------- */
export async function getChatHistory(docId) {
  const { data } = await api.get(`/smart-qa/get-chat-history/${docId}`);
  return data;
}

/* ---------- Send a prompt to a chat ---------- */
export async function sendPrompt(docId, userPrompt) {
  const { data } = await api.post(`/smart-qa/prompt/${docId}`, {
    userPrompt,
  });
  return data;
}

/* ---------- Delete a chat (and its document) ---------- */
export async function deleteChat(docId) {
  const { data } = await api.delete(`/smart-qa/del-doc/${docId}`);
  return data;
}

export async function downloadDocument(docId) {
  const res = await api.get(`/smart-qa/down-doc/${docId}`, {
    responseType: "blob", // ← critical: tells axios to keep bytes as-is
  });

  /* Extract filename from Content-Disposition header if present */
  const disposition = res.headers?.["content-disposition"] || "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const fileName = match?.[1] || "document";

  return { blob: res.data, fileName };
}
