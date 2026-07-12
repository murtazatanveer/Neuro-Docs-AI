export const FILE_TYPES = {
  pdf: { label: "PDF", accept: ".pdf" },
  docx: { label: "Word", accept: ".doc,.docx" },
  txt: { label: "Text", accept: ".txt" },
  url: { label: "Website", accept: null },
  youtube: { label: "YouTube", accept: null },
};

export const MOCK_SUGGESTED_QUESTIONS = [
  "What are the main topics covered in my documents?",
  "Summarize the key findings in simple language.",
  "What definitions are important for my research?",
  "Compare the conclusions across my uploaded sources.",
];

export const MOCK_SOURCES = [
  {
    id: "src-1",
    documentName: "Neural Networks Overview.pdf",
    fileType: "pdf",
    reference: "Page 12 · Section 2.3",
    snippet:
      "...deep learning models use layered architectures to automatically learn hierarchical representations from raw data...",
  },
  {
    id: "src-2",
    documentName: "AI Research Notes.docx",
    fileType: "docx",
    reference: "Section 4 · Paragraph 2",
    snippet:
      "...transformer-based models have significantly improved natural language understanding tasks...",
  },
  {
    id: "src-3",
    documentName: "https://example.com/ml-guide",
    fileType: "url",
    reference: "Chapter 3 · Feature Engineering",
    snippet:
      "...feature selection remains one of the most critical steps in building reliable machine learning pipelines...",
  },
];

export const MOCK_AI_RESPONSE =
  "Based on your uploaded materials, the core themes center on neural network fundamentals, transformer architectures, and practical feature engineering. Your documents emphasize that deep learning models learn hierarchical representations automatically, while transformers have advanced natural language understanding significantly. Feature selection is highlighted as a critical step for reliable ML pipelines.";

export const MOCK_CONVERSATIONS = [];

export const MOCK_UPLOADED_FILES = [];

export function createMockFileFromInput({ name, type, size = "1.2 MB" }) {
  return {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    type,
    size,
    status: "uploading",
    uploadedAt: "Just now",
    progress: 0,
  };
}

export function createMockUserMessage(content) {
  return {
    id: `msg-${Date.now()}-user`,
    role: "user",
    content,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

export function createMockAssistantMessage() {
  return {
    id: `msg-${Date.now()}-assistant`,
    role: "assistant",
    content: MOCK_AI_RESPONSE,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    }),
    sources: MOCK_SOURCES,
  };
}
