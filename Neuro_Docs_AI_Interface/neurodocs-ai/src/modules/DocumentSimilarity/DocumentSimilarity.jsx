import { useState } from "react";
import { Upload, Play } from "lucide-react";
import DocumentCard from "./components/DocumentCard";
import SimilarityProgress from "./components/SimilarityProgress";
import MatchingSection from "./components/MatchingSection";
import SummaryCard from "./components/SummaryCard";
import ReportCard from "./components/ReportCard";
import { ResultsSkeleton } from "./components/LoadingSkeleton";
import ModuleNavBar from "../smart-qa/components/ModuleNavBar"; // <-- IMPORT ADDED

const DocumentSimilarity = () => {
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "Research_Paper_2024.pdf",
      size: "2.4 MB",
      status: "uploaded",
      icon: "pdf",
    },
    {
      id: 2,
      name: "Project_Proposal.docx",
      size: "1.1 MB",
      status: "uploaded",
      icon: "docx",
    },
    {
      id: 3,
      name: "Meeting_Notes.txt",
      size: "156 KB",
      status: "uploaded",
      icon: "txt",
    },
  ]);
  const [isDragging, setIsDragging] = useState(false);

  const [isComparing, setIsComparing] = useState(false);
  const [comparisonComplete, setComparisonComplete] = useState(false);

  const mockResults = {
    overallScore: 78,
    matchingSections: [
      {
        id: 1,
        title: "Introduction & Objectives",
        similarity: 85,
        matchContent:
          "Both documents emphasize the importance of AI-driven document analysis and its impact on productivity in research environments.",
        diffContent:
          "Document A focuses on academic research applications, while Document B highlights enterprise business use cases.",
      },
      {
        id: 2,
        title: "Methodology & Approach",
        similarity: 72,
        matchContent:
          "Both documents utilize a multi-stage processing pipeline including text extraction, embedding generation, and semantic comparison.",
        diffContent:
          "Document A uses a rule-based approach for initial filtering, whereas Document B relies entirely on machine learning models.",
      },
      {
        id: 3,
        title: "Results & Findings",
        similarity: 65,
        matchContent:
          "Both documents report significant time savings and improved accuracy compared to traditional keyword-based searching.",
        diffContent:
          "Document A reports a 40% efficiency gain, while Document B claims a 55% improvement in relevance scoring.",
      },
    ],
    summary: {
      similarities:
        "Both documents share a strong foundation in AI-driven text analysis, focusing on improving information retrieval and document understanding. They both utilize embedding-based approaches and report positive outcomes in efficiency and accuracy.",
      differences:
        "Document A is more academically oriented, citing research papers and focusing on theoretical foundations. Document B is practically oriented, with a focus on business applications, ROI, and enterprise integration.",
      conclusion:
        "While both documents address similar technical challenges, they diverge significantly in their target audiences and application domains. Document A is better suited for academic researchers, while Document B is tailored for business decision-makers.",
    },
    report: {
      overallScore: 78,
      matchingSections: 3,
      differentSections: 2,
      summary:
        "The comparison reveals that both documents share a common technical foundation but differ in their practical applications and target audiences. The high similarity in methodology suggests a shared knowledge base, while the differences in results and focus indicate distinct use cases.",
    },
  };

  const handleRemoveDocument = (id) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
    if (comparisonComplete) setComparisonComplete(false);
  };

  const handleAddDocument = () => {
    const newDoc = {
      id: Date.now(),
      name: `New_Document_${documents.length + 1}.pdf`,
      size: `${(Math.random() * 3 + 0.5).toFixed(1)} MB`,
      status: "uploaded",
      icon: "pdf",
    };
    setDocuments([...documents, newDoc]);
    if (comparisonComplete) setComparisonComplete(false);
  };

  const handleCompare = () => {
    if (documents.length < 2) return;
    setIsComparing(true);
    setComparisonComplete(false);

    setTimeout(() => {
      setIsComparing(false);
      setComparisonComplete(true);
    }, 2500);
  };

  return (
    <div className={`min-h-screen`}>
      <div className="flex flex-col h-screen bg-light-bg-page dark:bg-dark-bg-page text-light-text-primary dark:text-dark-text-primary transition-colors duration-300">
        {/* --- MODULE NAV BAR FITTED HERE --- */}
        <ModuleNavBar
          // Passing undefined because we don't have a sidebar/history in this module
          onOpenSidebar={undefined}
          onOpenSources={undefined}
          showSourcesButton={false}
        />

        {/* --- Main Content Area --- */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">
                  Document Similarity Analyzer
                </h1>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1 text-sm">
                  Upload multiple documents to compare meaning, context, and
                  structure.
                </p>
              </div>
            </div>

            {/* Upload Area */}
            <div
              className={`w-full bg-light-bg-card dark:bg-dark-bg-card border-2 border-dashed rounded-2xl p-8 lg:p-10 flex flex-col items-center justify-center text-center transition-all duration-200 ${
                isDragging
                  ? "border-primary-accent bg-primary-accent/5 dark:bg-primary-accent/10"
                  : "border-light-border dark:border-dark-border hover:border-primary-accent/50 dark:hover:border-primary-accent/50"
              }`}
              onDragEnter={() => setIsDragging(true)}
              onDragLeave={() => setIsDragging(false)}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleAddDocument();
              }}
            >
              <div className="w-16 h-16 bg-primary-accent/10 rounded-2xl flex items-center justify-center mb-4">
                <Upload
                  className={`w-8 h-8 text-primary-accent ${isDragging ? "animate-bounce" : ""}`}
                />
              </div>
              <h3 className="text-lg font-semibold mb-1">
                Drop your files here
              </h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary text-sm mb-4">
                or click to browse from your computer
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleAddDocument}
                  className="bg-light-bg-input dark:bg-dark-bg-input border border-light-border dark:border-dark-border text-light-text-primary dark:text-dark-text-primary font-medium py-2 px-6 rounded-xl hover:bg-light-hover dark:hover:bg-dark-hover transition-colors"
                >
                  Browse Files
                </button>
              </div>
              <div className="mt-6 flex items-center gap-6 text-xs text-light-text-tertiary dark:text-dark-text-tertiary">
                <span className="flex items-center gap-1">📄 PDF</span>
                <span className="flex items-center gap-1">📝 DOCX</span>
                <span className="flex items-center gap-1">📃 TXT</span>
              </div>
            </div>

            {/* Uploaded Documents List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Uploaded Documents</h2>
                <span className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                  {documents.length} file{documents.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    onRemove={handleRemoveDocument}
                  />
                ))}
              </div>
            </div>

            {/* Compare Button */}
            {documents.length >= 2 && !comparisonComplete && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleCompare}
                  disabled={isComparing}
                  className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white shadow-lg transition-all transform ${
                    isComparing
                      ? "bg-light-text-tertiary dark:bg-dark-text-tertiary cursor-not-allowed scale-95"
                      : "bg-primary-accent hover:bg-primary-accent-hover hover:scale-[1.02]"
                  }`}
                >
                  {isComparing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Comparing Documents...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      Compare Documents
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Comparison Results */}
            {isComparing && <ResultsSkeleton />}

            {comparisonComplete && !isComparing && (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex flex-col items-center p-8 bg-light-bg-card dark:bg-dark-bg-card rounded-2xl border border-light-border dark:border-dark-border shadow-sm">
                  <SimilarityProgress
                    percentage={mockResults.overallScore}
                    label="Overall Similarity"
                  />
                  <p className="mt-4 text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-md text-center">
                    Based on semantic analysis of {documents.length} documents,
                    the overall similarity score is {mockResults.overallScore}%.
                  </p>
                </div>

                <div className="space-y-4">
                  <h2 className="text-lg font-semibold">
                    Detailed Section Analysis
                  </h2>
                  <div className="space-y-3">
                    {mockResults.matchingSections.map((section) => (
                      <MatchingSection
                        key={section.id}
                        title={section.title}
                        similarity={section.similarity}
                        matchContent={section.matchContent}
                        diffContent={section.diffContent}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SummaryCard summary={mockResults.summary} />
                  <ReportCard report={mockResults.report} />
                </div>
              </div>
            )}

            {documents.length < 2 && !isComparing && !comparisonComplete && (
              <div className="text-center p-8 bg-light-bg-card dark:bg-dark-bg-card rounded-xl border border-light-border dark:border-dark-border">
                <p className="text-light-text-secondary dark:text-dark-text-secondary">
                  Upload at least{" "}
                  <span className="font-semibold text-primary-accent">
                    2 documents
                  </span>{" "}
                  to enable comparison.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DocumentSimilarity;
