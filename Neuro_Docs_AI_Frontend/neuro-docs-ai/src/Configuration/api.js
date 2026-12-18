import axios from "axios";
import { auth } from "./FirebaseConfig";

/* Base axios instance */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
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

/* Return server message only when displayUi === true; otherwise return fallback */
export function getUiMessage(response, fallback) {
  if (response?.displayUi === true && response?.message) {
    return response.message;
  }
  return fallback;
}

/* =========================================================
   API functions
   ========================================================= */

/* ---------- Upload a document ---------- */
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/smart-qa/set-doc", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 180000,
  });
  return data;
}

/* ---------- Ingest a website URL as a dedicated source ---------- */
export async function ingestWebLink(url) {
  const { data } = await api.post(
    "/smart-qa/web-link",
    { url },
    { timeout: 180000 },
  );
  return data;
}

/* ---------- Ingest a YouTube video URL as a dedicated source ---------- */
export async function ingestYoutube(url) {
  const { data } = await api.post(
    "/smart-qa/youtube",
    { url },
    { timeout: 180000 },
  );
  return data;
}

/* ---------- List chats (cursor-paginated, default 5) ---------- */
export async function getChats({ limit = 5, cursor } = {}) {
  const params = { limit };
  if (cursor) params.cursor = cursor;
  const { data } = await api.get("/smart-qa/get-chats", { params });
  return data;
}

/* ---------- Get one chat's history (cursor-paginated, default 5) ---------- */
export async function getChatHistory(docId, { limit = 5, cursor } = {}) {
  const params = { limit };
  if (cursor) params.cursor = cursor;
  const { data } = await api.get(
    `/smart-qa/get-chat-history/${encodeURIComponent(docId)}`,
    { params },
  );
  return data;
}

/* ---------- Send a prompt to a chat ---------- */
export async function sendPrompt(docId, userPrompt) {
  const { data } = await api.post(
    `/smart-qa/prompt/${encodeURIComponent(docId)}`,
    { userPrompt },
  );
  return data;
}

/* ---------- Delete a chat (and its document) ---------- */
export async function deleteChat(docId) {
  const { data } = await api.delete(
    `/smart-qa/del-doc/${encodeURIComponent(docId)}`,
  );
  return data;
}

/* ---------- Document Similarity: compare 2–5 uploaded documents ---------- */
export async function compareDocuments(files) {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  const { data } = await api.post("/similarity/compare", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 180000,
  });
  return data;
}

/* ---------- Mock Interview: upload document & generate questions ---------- */
export async function generateInterviewQuestions({
  file,
  difficulty,
  numQuestions,
}) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("difficulty", difficulty);
  formData.append("numQuestions", String(numQuestions));

  const { data } = await api.post("/mock-interview/generate", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 180000,
  });
  return data;
}

/* ---------- Mock Interview: evaluate one answer against the session ---------- */
export async function evaluateInterviewAnswer({
  interviewId,
  question,
  userAnswer,
}) {
  const { data } = await api.post(
    "/mock-interview/evaluate",
    { interviewId, question, userAnswer },
    { timeout: 120000 },
  );
  return data;
}

/* ---------- Mock Interview: list past interviews (cursor-paginated, default 5) ---------- */
export async function getMockInterviews({ limit = 5, cursor } = {}) {
  const params = { limit };
  if (cursor) params.cursor = cursor;
  const { data } = await api.get("/mock-interview/get-interviews", { params });
  return data;
}

/* ---------- Mock Interview: fetch full session state by docId ---------- */
export async function getMockInterviewById(docId) {
  const { data } = await api.get(
    `/mock-interview/get-interview/${encodeURIComponent(docId)}`,
  );
  return data;
}

export async function downloadDocument(docId) {
  const res = await api.get(
    `/smart-qa/down-doc/${encodeURIComponent(docId)}`,
    {
      responseType: "blob", // ← critical: tells axios to keep bytes as-is
    },
  );

  /* Extract filename from Content-Disposition header if present */
  const disposition = res.headers?.["content-disposition"] || "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const fileName = match?.[1] || "document";

  return { blob: res.data, fileName };
}
