// src/components/AIInterviewSimulator.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ModuleNavBar from "../smart-qa/components/ModuleNavBar";

// --- MOCK DATA ---
const MOCK_QUESTIONS = [
  {
    id: 1,
    question:
      "Explain the difference between supervised and unsupervised learning.",
    userAnswer:
      "Supervised learning uses labeled data, while unsupervised learning finds patterns in unlabeled data.",
    idealAnswer:
      "Supervised learning uses labeled data to train models for classification or regression. Unsupervised learning discovers hidden structures in unlabeled data, such as clustering or dimensionality reduction.",
    score: 8,
    feedback:
      "Good foundational understanding. You missed mentioning specific algorithms like K-means or SVM.",
    correctPoints: [
      "Correctly defined supervised learning",
      "Correctly defined unsupervised learning",
    ],
    missingPoints: [
      "Did not mention specific algorithms",
      "Did not discuss use cases",
    ],
  },
  {
    id: 2,
    question: "What is a neural network and how does it learn?",
    userAnswer:
      "A neural network is a series of algorithms that mimics the human brain. It learns by adjusting weights.",
    idealAnswer:
      "A neural network consists of layers of interconnected nodes (neurons) that process data. It learns by adjusting weights and biases through backpropagation to minimize the loss function.",
    score: 6,
    feedback:
      "You captured the basic concept but missed the mechanics of backpropagation and loss functions.",
    correctPoints: ["Defined a neural network", "Mentioned weight adjustment"],
    missingPoints: [
      "Did not mention backpropagation",
      "Did not mention loss functions",
      "No mention of layers",
    ],
  },
];

const PERFORMANCE_REPORT = {
  overallScore: 78,
  strengths: [
    "Strong understanding of classification",
    "Good use of technical terminology",
  ],
  weaknesses: [
    "Missed details on optimization algorithms",
    "Need more depth on generative models",
  ],
  improvementSuggestions: [
    "Review backpropagation in detail",
    "Practice explaining complex topics in simple terms",
  ],
  questionBreakdown: MOCK_QUESTIONS,
};

// --- REUSABLE UI COMPONENTS ---
const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-dark-text-primary tracking-tight">
      {title}
    </h2>
    {subtitle && <p className="mt-1 text-dark-text-secondary">{subtitle}</p>}
  </div>
);

const Card = ({ children, className = "" }) => (
  <div
    className={`bg-dark-bg-card rounded-xl border border-dark-border-DEFAULT shadow-dark-shadow-DEFAULT p-6 ${className}`}
  >
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const styles = {
    success:
      "bg-status-success/20 text-status-success border border-status-success/30",
    error: "bg-status-error/20 text-status-error border border-status-error/30",
    warning:
      "bg-status-warning/20 text-status-warning border border-status-warning/30",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || styles.warning}`}
    >
      {status || "Pending"}
    </span>
  );
};

// --- MAIN COMPONENT ---
export default function AIInterviewSimulator() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("upload"); // upload | config | session | evaluation | report
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([
    { id: 1, name: "ML_Basics.pdf", size: "2.4 MB", type: "PDF" },
    { id: 2, name: "Neural_Networks.docx", size: "1.1 MB", type: "DOCX" },
  ]);

  // URL Submission State
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isWebsiteSubmitted, setIsWebsiteSubmitted] = useState(false);
  const [isYoutubeSubmitted, setIsYoutubeSubmitted] = useState(false);

  // Interview Mode State
  const [interviewMode, setInterviewMode] = useState("voice"); // voice | text

  // --- RENDER HELPERS ---

  // 1. Study Material Upload
  if (currentStep === "upload") {
    return (
      <div className="min-h-screen h-screen bg-dark-bg-page overflow-y-auto">
        <ModuleNavBar onOpenSidebar={() => {}} showSourcesButton={false} />
        <div className="p-6 md:p-10 pb-20">
          <div className="max-w-5xl mx-auto">
            <SectionHeader
              title="Study Material Upload"
              subtitle="Upload the content you want to be interviewed on."
            />

            {/* Drag & Drop Area */}
            <Card className="border-dashed border-2 border-dark-border-strong hover:border-primary-accent transition-all cursor-pointer mb-6 flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-full bg-primary-accent/10 flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-primary-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <p className="text-dark-text-secondary text-sm mb-2">
                Drag & drop your files here, or
              </p>
              <button className="bg-primary-accent hover:bg-primary-accent-hover text-white px-6 py-2 rounded-lg font-medium transition-all">
                Browse Files
              </button>
              <p className="mt-4 text-dark-text-tertiary text-xs">
                Supports PDF, DOCX, TXT
              </p>
            </Card>

            {/* URL Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <Card>
                <label className="text-sm font-medium text-dark-text-primary block mb-2">
                  Website URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://example.com/article"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    disabled={isWebsiteSubmitted}
                    className="flex-1 w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-2 text-dark-text-primary focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    onClick={() => {
                      if (websiteUrl) setIsWebsiteSubmitted(true);
                    }}
                    disabled={isWebsiteSubmitted || !websiteUrl}
                    className="bg-primary-accent hover:bg-primary-accent-hover text-white px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isWebsiteSubmitted ? "Added" : "Add"}
                  </button>
                </div>
              </Card>
              <Card>
                <label className="text-sm font-medium text-dark-text-primary block mb-2">
                  YouTube URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    disabled={isYoutubeSubmitted}
                    className="flex-1 w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-2 text-dark-text-primary focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    onClick={() => {
                      if (youtubeUrl) setIsYoutubeSubmitted(true);
                    }}
                    disabled={isYoutubeSubmitted || !youtubeUrl}
                    className="bg-primary-accent hover:bg-primary-accent-hover text-white px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isYoutubeSubmitted ? "Added" : "Add"}
                  </button>
                </div>
              </Card>
            </div>

            {/* Uploaded Material List */}
            <Card className="mb-8">
              <h3 className="text-lg font-semibold text-dark-text-primary mb-4">
                Uploaded Materials
              </h3>
              <div className="space-y-2">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-dark-bg-page rounded-lg border border-dark-border-DEFAULT hover:border-primary-accent transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-accent/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary-accent">
                          {file.type}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-dark-text-primary">
                          {file.name}
                        </p>
                        <p className="text-xs text-dark-text-tertiary">
                          {file.size}
                        </p>
                      </div>
                    </div>
                    <button className="text-status-error hover:text-status-error-dark transition-colors">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex justify-end">
              <button
                onClick={() => setCurrentStep("config")}
                className="bg-primary-accent hover:bg-primary-accent-hover text-white px-8 py-3 rounded-lg font-semibold shadow-lg shadow-primary-accent/25 transition-all hover:scale-105"
              >
                Continue to Configuration
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Interview Configuration
  if (currentStep === "config") {
    return (
      <div className="min-h-screen h-screen bg-dark-bg-page overflow-y-auto">
        <ModuleNavBar onOpenSidebar={() => {}} showSourcesButton={false} />
        <div className="p-6 md:p-10 pb-20">
          <div className="max-w-3xl mx-auto">
            <SectionHeader
              title="Interview Configuration"
              subtitle="Set up your interview parameters."
            />

            <Card className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-dark-text-primary mb-2">
                  Interview Title
                </label>
                <input
                  type="text"
                  defaultValue="AI Mock Interview - Module 3"
                  className="w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-3 text-dark-text-primary focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-text-primary mb-2">
                    Difficulty Level
                  </label>
                  <select className="w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-3 text-dark-text-primary focus:outline-none focus:border-primary-accent">
                    <option>Beginner</option>
                    <option selected>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-text-primary mb-2">
                    Number of Questions
                  </label>
                  <select className="w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-3 text-dark-text-primary focus:outline-none focus:border-primary-accent">
                    <option>5</option>
                    <option selected>10</option>
                    <option>15</option>
                  </select>
                </div>
              </div>

              {/* Interview Mode - Radio Buttons */}
              <div>
                <label className="block text-sm font-medium text-dark-text-primary mb-2">
                  Interview Mode
                </label>
                <div className="flex gap-6 mt-1">
                  <label className="flex items-center gap-2 text-dark-text-secondary cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value="voice"
                      checked={interviewMode === "voice"}
                      onChange={() => setInterviewMode("voice")}
                    />{" "}
                    Voice
                  </label>
                  <label className="flex items-center gap-2 text-dark-text-secondary cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value="text"
                      checked={interviewMode === "text"}
                      onChange={() => setInterviewMode("text")}
                    />{" "}
                    Text
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-dark-border-DEFAULT flex gap-4">
                <button
                  onClick={() => setCurrentStep("upload")}
                  className="flex-1 py-3 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep("session")}
                  className="flex-2 bg-primary-accent hover:bg-primary-accent-hover text-white py-3 rounded-lg font-semibold shadow-lg shadow-primary-accent/25 transition-all hover:scale-105"
                >
                  Start Live Interview
                </button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // 3. Interview Session
  if (currentStep === "session") {
    const currentQ = MOCK_QUESTIONS[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / MOCK_QUESTIONS.length) * 100;
    const isLast = currentQuestionIndex === MOCK_QUESTIONS.length - 1;

    return (
      <div className="min-h-screen h-screen bg-dark-bg-page overflow-y-auto">
        <ModuleNavBar onOpenSidebar={() => {}} showSourcesButton={false} />
        <div className="p-6 md:p-10 pb-20">
          <div className="max-w-4xl mx-auto">
            {/* Live Progress Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-dark-text-primary">
                  Live Interview
                </h2>
                <p className="text-dark-text-secondary text-sm">
                  Question {currentQuestionIndex + 1} of {MOCK_QUESTIONS.length}
                </p>
              </div>
              <div className="flex items-center gap-4 text-dark-text-secondary">
                <span className="flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>{" "}
                  02:45
                </span>
                <StatusBadge status="success" />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-dark-bg-input rounded-full mb-8 overflow-hidden">
              <div
                className="h-full bg-primary-accent rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Question Card */}
            <Card className="mb-6">
              <h3 className="text-xl font-semibold text-dark-text-primary mb-4">
                Question {currentQuestionIndex + 1}
              </h3>
              <p className="text-dark-text-secondary leading-relaxed mb-6">
                {currentQ.question}
              </p>

              <button className="flex items-center gap-2 text-primary-accent hover:text-primary-accent-hover transition-colors text-sm font-medium">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
                Read aloud
              </button>
            </Card>

            {/* Mode-specific Answer Area */}
            {interviewMode === "voice" ? (
              // --- VOICE INTERVIEW UI ---
              <Card className="mb-6 flex flex-col items-center justify-center py-10 gap-6">
                <div className="relative">
                  <div className="absolute -inset-1 rounded-full bg-primary-accent/20 animate-pulse" />
                  <button className="relative w-28 h-28 rounded-full bg-primary-accent flex items-center justify-center text-white hover:bg-primary-accent-hover transition-all shadow-lg shadow-primary-accent/25">
                    <svg
                      className="w-12 h-12"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                      />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center gap-2 text-sm text-dark-text-secondary">
                  <span className="w-2 h-2 rounded-full bg-status-error animate-pulse" />
                  <span>Listening...</span>
                  <span className="font-mono text-primary-accent ml-2">
                    00:32
                  </span>
                </div>
                <div className="flex gap-1 h-6 items-center">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-primary-accent rounded-full animate-pulse"
                      style={{
                        height: `${Math.random() * 100 + 20}%`,
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
                <p className="text-dark-text-tertiary text-xs">
                  Speak your answer clearly into your microphone
                </p>
              </Card>
            ) : (
              // --- TEXT INTERVIEW UI ---
              <Card className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-medium text-dark-text-primary">
                    Your Answer
                  </label>
                  <span className="text-xs text-dark-text-tertiary">
                    142 / 500 characters
                  </span>
                </div>
                <textarea
                  rows="6"
                  placeholder="Type your answer here. Be thorough and detailed for the best evaluation."
                  className="w-full bg-dark-bg-input border border-dark-border-DEFAULT rounded-lg px-4 py-3 text-dark-text-primary focus:outline-none focus:border-primary-accent resize-none min-h-[200px]"
                />
                <div className="flex justify-end mt-2">
                  <span className="text-xs text-dark-text-tertiary">
                    Typing mode • Press Enter to submit
                  </span>
                </div>
              </Card>
            )}

            {/* Navigation Controls */}
            <div className="flex flex-wrap gap-3 justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentQuestionIndex === 0}
                  className="px-4 py-2 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button className="px-4 py-2 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input transition-colors">
                  Skip
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    // FIX: Properly end the interview and go to evaluation
                    setCurrentStep("evaluation");
                  }}
                  className="px-4 py-2 rounded-lg text-status-error border border-status-error/30 hover:bg-status-error/10 transition-colors"
                >
                  End Interview
                </button>
                <button
                  onClick={() => {
                    if (isLast) setCurrentStep("evaluation");
                    else setCurrentQuestionIndex((prev) => prev + 1);
                  }}
                  className="px-6 py-2 rounded-lg bg-primary-accent hover:bg-primary-accent-hover text-white font-medium transition-all"
                >
                  {isLast ? "Submit & Evaluate" : "Next Question"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. AI Evaluation (Per Question)
  if (currentStep === "evaluation") {
    const q = MOCK_QUESTIONS[0];
    return (
      <div className="min-h-screen h-screen bg-dark-bg-page overflow-y-auto">
        <ModuleNavBar onOpenSidebar={() => {}} showSourcesButton={false} />
        <div className="p-6 md:p-10 pb-20">
          <div className="max-w-4xl mx-auto">
            <SectionHeader
              title="AI Evaluation"
              subtitle="Review the AI's analysis of your answer."
            />

            <Card className="mb-6">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-lg font-semibold text-dark-text-primary">
                  {q.question}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-primary-accent">
                    {q.score}
                  </span>
                  <span className="text-dark-text-tertiary text-sm">/ 10</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-dark-text-secondary mb-2">
                    Your Answer
                  </h4>
                  <p className="text-dark-text-primary bg-dark-bg-input p-3 rounded-lg border border-dark-border-DEFAULT">
                    {q.userAnswer}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-dark-text-secondary mb-2">
                    Ideal Answer
                  </h4>
                  <p className="text-dark-text-primary bg-dark-bg-input p-3 rounded-lg border border-dark-border-DEFAULT border-status-success/30">
                    {q.idealAnswer}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-dark-border-DEFAULT grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-status-success mb-2 flex items-center gap-2">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    What was correct
                  </h4>
                  <ul className="list-disc list-inside text-dark-text-secondary text-sm space-y-1">
                    {q.correctPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-status-warning mb-2 flex items-center gap-2">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    What was missing
                  </h4>
                  <ul className="list-disc list-inside text-dark-text-secondary text-sm space-y-1">
                    {q.missingPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-dark-border-DEFAULT">
                <h4 className="text-sm font-medium text-dark-text-secondary mb-2">
                  Feedback
                </h4>
                <p className="text-dark-text-primary">{q.feedback}</p>
              </div>
            </Card>

            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep("session")}
                className="flex-1 py-3 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input transition-colors"
              >
                Back to Interview
              </button>
              <button
                onClick={() => setCurrentStep("report")}
                className="flex-2 bg-primary-accent hover:bg-primary-accent-hover text-white py-3 rounded-lg font-semibold transition-all"
              >
                View Full Report
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. Final Performance Report
  if (currentStep === "report") {
    return (
      <div className="min-h-screen h-screen bg-dark-bg-page overflow-y-auto">
        <ModuleNavBar onOpenSidebar={() => {}} showSourcesButton={false} />
        <div className="p-6 md:p-10 pb-20">
          <div className="max-w-5xl mx-auto">
            <SectionHeader
              title="Performance Report"
              subtitle="Your AI Mock Interview results are ready."
            />

            {/* Overall Score */}
            <Card className="mb-8 text-center py-10">
              <div className="w-32 h-32 rounded-full border-8 border-primary-accent/30 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl font-bold text-primary-accent">
                  {PERFORMANCE_REPORT.overallScore}%
                </span>
              </div>
              <h3 className="text-xl font-bold text-dark-text-primary mb-1">
                Good Performance
              </h3>
              <p className="text-dark-text-secondary">
                You have a solid grasp of the fundamentals.
              </p>
            </Card>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card>
                <h4 className="text-sm font-semibold text-status-success mb-3 flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                  Strengths
                </h4>
                <ul className="list-disc list-inside text-dark-text-secondary text-sm space-y-1">
                  {PERFORMANCE_REPORT.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </Card>
              <Card>
                <h4 className="text-sm font-semibold text-status-warning mb-3 flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  Areas to Improve
                </h4>
                <ul className="list-disc list-inside text-dark-text-secondary text-sm space-y-1">
                  {PERFORMANCE_REPORT.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Suggestions */}
            <Card className="mb-8">
              <h4 className="text-sm font-semibold text-dark-text-primary mb-3">
                Improvement Suggestions
              </h4>
              <ul className="list-disc list-inside text-dark-text-secondary text-sm space-y-1">
                {PERFORMANCE_REPORT.improvementSuggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </Card>

            {/* Question Breakdown */}
            <SectionHeader
              title="Question Breakdown"
              subtitle="Detailed review of each question."
            />
            <div className="space-y-4 mb-8">
              {PERFORMANCE_REPORT.questionBreakdown.map((q) => (
                <Card
                  key={q.id}
                  className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="flex-1">
                    <p className="text-dark-text-primary font-medium text-sm mb-1">
                      {q.question}
                    </p>
                    <div className="flex gap-3 text-xs text-dark-text-tertiary">
                      <span>
                        Score:{" "}
                        <span className="text-primary-accent font-semibold">
                          {q.score}/10
                        </span>
                      </span>
                      <span>•</span>
                      <span>{q.feedback.substring(0, 40)}...</span>
                    </div>
                  </div>
                  <button className="text-primary-accent hover:text-primary-accent-hover text-sm font-medium transition-colors">
                    View Details
                  </button>
                </Card>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setCurrentStep("upload")}
                className="flex-1 bg-primary-accent hover:bg-primary-accent-hover text-white py-3 rounded-lg font-semibold transition-all"
              >
                Start New Interview
              </button>
              <button className="flex-1 py-3 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input transition-colors">
                Download Report
              </button>
              <button
                onClick={() => setCurrentStep("config")}
                className="flex-1 py-3 rounded-lg border border-dark-border-DEFAULT text-dark-text-secondary hover:bg-dark-bg-input transition-colors"
              >
                Retake Interview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
