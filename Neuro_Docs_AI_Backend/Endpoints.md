# Neuro Docs AI Backend — Endpoints Documentation

# Endpoints Architecture

## 1. `GET /`

### Endpoint Description
Public health and welcome endpoint used to verify that the Neuro Docs AI FastAPI backend is running and reachable.

### Endpoint Execution Flow
1. Receives an unauthenticated `GET` request at the root path `/`.
2. Returns a `200 OK` JSON response confirming the backend service is active.

---

## 2. `POST /smart-qa/set-doc`

### Endpoint Description
Protected endpoint for Module 1 (Smart Q&A) that uploads a user document (`.pdf`, `.docx`, `.txt`, or `.md`), extracts and chunks its text, generates vector embeddings, stores the original file in Supabase Storage, stores the vectors in Pinecone, and records the chat metadata in Firestore.

### Endpoint Execution Flow
1. Authenticates the caller via the `verifyToken` dependency using the `authToken` header (`Bearer_<Firebase ID Token>`) and extracts the user's `uid`.
2. Delegates to `handleSetDoc`, which validates that the uploaded file has a filename and reads the upload incrementally in 1 MB chunks, immediately returning `413` if the size exceeds the configured `max_file_size_bytes` limit or `400` if empty.
3. Calls `ingestDocument`, which delegates to the shared `ingestBytes` pipeline.
4. Offloads document loading, text normalization, heading merging, and chunking (`process_document`) to a worker thread.
5. Validates that the extracted content has at least 500 words (returning `422` otherwise) and caps the chunks at `max_chunks_per_source` (270).
6. Runs `runIngestPipeline`:
   - Generates embeddings in parallel batches of 10 across 5 rotated Gemini API keys (`RETRIEVAL_DOCUMENT`).
   - Generates a unique `serialNo` and Pinecone namespace (`{userId}_{serialNo}`).
   - Uploads the raw file bytes to Supabase Storage at `{userId}/{serialNo}`.
   - Upserts vector records and chunk metadata into Pinecone under the generated namespace (rolling back the Supabase upload on failure).
   - Creates a new document in the Firestore `Chats` collection with `uid`, `path`, `namespace`, `fileName` (extension stripped), `updatedAt`, and `sourceType` (`"document"`), rolling back Supabase and Pinecone on failure.
7. Returns a `200 OK` response with a UI-displayable upload confirmation message.

---

## 3. `POST /smart-qa/web-link`

### Endpoint Description
Protected endpoint for Module 1 (Smart Q&A) that accepts a website URL, safely fetches and converts the page's readable content to clean text, chunks and embeds it, stores the extracted `.txt` file in Supabase Storage, stores the embeddings in Pinecone, and creates a corresponding Firestore `Chats` record.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and validates the request body (`WebLinkRequest`) containing a valid HTTP/HTTPS `url`.
2. Delegates to `handleWebLink`, which calls `ingestWebLink`.
3. Calls `webFetcher` to fetch the webpage:
   - Validates the URL scheme and resolves DNS to block private, loopback, link-local, and non-global IP addresses (SSRF protection).
   - Fetches HTML using `curl_cffi` with manual redirect handling (re-validating every redirect hop up to 5 redirects) and enforces a 5 MB response size cap.
   - Offloads HTML parsing, title extraction, noise-tag removal, and Markdown conversion to a worker thread and verifies minimum extracted text length.
4. Encodes the extracted text as UTF-8 `.txt` bytes and delegates to the shared `ingestBytes` pipeline (offloaded chunking, minimum 500-word validation, 270-chunk cap, Gemini batch embedding, Supabase upload, Pinecone upsert with rollback on failure, and Firestore `Chats` document creation with `sourceType: "website"`, `url`, and extension-stripped `fileName`).
5. Returns `200 OK` with a UI-displayable confirmation message, `422` for invalid/unusable URLs or short content, or a generic `500` error while logging details server-side.

---

## 4. `POST /smart-qa/youtube`

### Endpoint Description
Protected endpoint for Module 1 (Smart Q&A) that accepts a YouTube video URL, fetches the video's title and transcript (falling back to the video description if captions are unavailable), chunks and embeds the text, stores the transcript as a `.txt` file in Supabase Storage, stores the embeddings in Pinecone, and creates a Firestore `Chats` record with the transcript language.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and validates the request body (`YoutubeRequest`) containing a valid `url`.
2. Delegates to `handleYoutube`, which calls `ingestYoutube`.
3. Calls `fetchYoutubeContent`:
   - Extracts and validates the YouTube `videoId` from supported YouTube URL formats (`watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, `/v/`) on official YouTube hostnames only.
   - Fetches the video title via YouTube oEmbed (falling back to `YouTube Video {videoId}` on failure).
   - Offloads transcript retrieval to a worker thread using the waterfall strategy: original English → list available tracks → manual English → auto-generated English → translate any translatable track to English → original language untranslated.
   - If transcripts are disabled or unavailable (and the video is not private/removed), falls back to scraping the watch page description meta tags.
   - Sanitizes the video title for safe file naming and rejects empty content.
4. Encodes the text as UTF-8 `.txt` bytes and delegates to the shared `ingestBytes` pipeline (offloaded chunking, minimum 500-word validation, 270-chunk cap, Gemini batch embedding, Supabase upload, Pinecone upsert, and Firestore `Chats` document creation with `sourceType: "youtube"`, `url`, `lan`, and extension-stripped `fileName`).
5. Returns `200 OK` with a UI-displayable confirmation message, `422` for invalid/unavailable videos or short content, or a generic `500` error while logging details server-side.

---

## 5. `POST /smart-qa/prompt/{docId}`

### Endpoint Description
Protected RAG question-answering endpoint for Module 1 (Smart Q&A) that answers a user's question against a specific uploaded document, website, or YouTube video, persists the Q&A turn in Firestore `ChatHistory`, and returns the generated answer.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and validates the request body (`PromptRequest`) containing `userPrompt`.
2. Delegates to `handlePrompt`, which verifies the prompt is non-empty (returning `400` if blank) and calls `answerPrompt`.
3. Fetches the `Chats/{docId}` document via `getOwnedChat` and verifies that it exists and belongs to the authenticated user (returning `404` otherwise), and confirms its Pinecone `namespace` is present.
4. Updates the `Chats/{docId}` document's `updatedAt` server timestamp.
5. Classifies the user's query using the main Gemini client (`classifyQuery`) into one of three routing strategies: `1` (Specific Question, `topK=3`), `2` (Overview, `topK=15`), or `3` (Broad Topic, `topK=6`).
6. Embeds the user prompt (`RETRIEVAL_QUERY`) and queries Pinecone in the document's namespace for the top-K relevant chunks.
7. If no chunks are retrieved, saves a fallback response to `ChatHistory` and returns it immediately.
8. Builds the RAG prompt via `_buildRagPrompt`: uses `createYoutubeRagPrompt` (passing `transcriptLanguage` from `doc.lan`) when `sourceType` is `"youtube"`, and `createRagPrompt` for all other sources.
9. Sends the constructed prompt to the main Gemini model to generate the answer.
10. Persists the prompt and generated answer as a new document in the Firestore `ChatHistory` collection with a server `createdAt` timestamp.
11. Returns `200 OK` with `data.answer`.

---

## 6. `GET /smart-qa/get-chats`

### Endpoint Description
Protected endpoint that retrieves the authenticated user's list of chats (uploaded documents, websites, and YouTube videos), ordered from most recently updated to oldest.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`, plus optional query params `limit` (default `5`, range `1–50`) and `cursor` (last chat ID from previous page).
2. Delegates to `handleGetChats`, which calls `fetchUserChats`.
3. Queries matching documents from the Firestore `Chats` collection filtered by `uid == userId`, ordered by `updatedAt` descending, using cursor pagination (`start_after` + `limit + 1`) via `queryDocsPaginated`.
4. Formats each chat record with `id`, `fileName`, `path`, `namespace`, `sourceType`, and ISO-formatted `updatedAt`.
5. Returns `200 OK` with `data.chats`, `data.count`, `data.nextCursor`, and `data.hasMore`.

---

## 7. `GET /smart-qa/get-chat-history/{docId}`

### Endpoint Description
Protected endpoint that retrieves all saved question-and-answer turns for a specific chat owned by the authenticated user, ordered from newest to oldest.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`, plus optional query params `limit` (default `5`, range `1–50`) and `cursor` (last turn ID from previous page).
2. Delegates to `handleGetChatHistory`, which calls `fetchChatHistory`.
3. Verifies that `Chats/{docId}` exists and belongs to `userId` via `getOwnedChat` (returning `404` otherwise).
4. Queries matching documents from the Firestore `ChatHistory` collection filtered by `docId == docId`, ordered by `createdAt` descending, using cursor pagination (`start_after` + `limit + 1`) via `queryDocsPaginated`.
5. Formats each turn with `id`, `prompt`, `response`, and ISO-formatted `createdAt`.
6. Returns `200 OK` with `data.history`, `data.count`, `data.nextCursor`, and `data.hasMore`.

---

## 8. `DELETE /smart-qa/del-doc/{docId}`

### Endpoint Description
Protected endpoint that permanently deletes a user's chat and all of its associated resources across Supabase Storage, Pinecone, and Firestore.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`.
2. Delegates to `handleDelDoc`, which calls `deleteDocument`.
3. Verifies ownership of `Chats/{docId}` via `getOwnedChat` (returning `404` if missing or unauthorized) and confirms `path` and `namespace` exist.
4. Deletes the stored source file from Supabase Storage using `path`.
5. Deletes all vector embeddings in the document's Pinecone `namespace`.
6. Batch-deletes all matching turns from the Firestore `ChatHistory` collection where `docId == docId`.
7. Deletes the parent document from the Firestore `Chats` collection.
8. Returns `200 OK` with a UI-displayable deletion confirmation message.

---

## 9. `GET /smart-qa/down-doc/{docId}`

### Endpoint Description
Protected endpoint that downloads the original uploaded document or extracted `.txt` source file for a chat owned by the authenticated user.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`.
2. Delegates to `handleDownDoc`, which calls `downloadDocument`.
3. Verifies ownership of `Chats/{docId}` via `getOwnedChat` (returning `404` if missing or unauthorized) and reads `path` and `fileName`.
4. Downloads the raw file bytes from Supabase Storage using `path`.
5. Sanitizes `fileName` into an ASCII-safe fallback for the `filename` parameter and a UTF-8 percent-encoded value for `filename*` in the `Content-Disposition` header.
6. Returns a raw binary `Response` (`application/octet-stream`) with the attachment `Content-Disposition` header.

---

## 10. `POST /similarity/compare`

### Endpoint Description
Protected endpoint for Module 2 (Documents Similarity Calculation) that accepts 2 to 5 uploaded documents (`.pdf`, `.docx`, `.txt`, or `.md`), computes semantic section-level similarity across all document pairs, generates a plain-language explanation distinguishing true idea overlap from structural similarity, and returns the report directly. Uploaded files, embeddings, and similarity results are kept ephemeral and are not persisted to Supabase Storage, Pinecone, or Firestore.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`.
2. Delegates to `handleCompare`, which validates that between 2 and 5 files were uploaded with non-empty filenames and reads each file incrementally in 1 MB chunks, enforcing the per-file size limit (`max_file_size_bytes`, 12 MB) and a 25 MB combined request limit (`413` if exceeded, `400` if empty).
3. Calls `compareUploadedDocuments`, which calculates the dynamic per-document chunk cap (`325 // len(files)`) to stay within the 5-key Gemini embedding rate budget.
4. Offloads document loading, text normalization, and chunking (`process_document`) for all uploaded files to parallel worker threads, rejecting any file with no readable text (`422`) and capping each document's chunks to the dynamic per-document cap.
5. Pools all chunks across the uploaded documents and generates 3072-dimensional embeddings in a single parallel pass using `embedBatch` (batches of 10 rotated across the 5 Gemini API keys), then unit-normalizes every vector.
6. Offloads pairwise bidirectional cosine similarity (`_compareAllPairs` using vectorized NumPy matrix multiplication with baseline rescaling) to a worker thread to compute `overallScore` (`0–100%`) and the top ranked `matchedSections`.
7. Generates a plain-language 3–6 sentence `explanation` via the main Gemini client (`createSimilarityExplanationPrompt`), falling back to a deterministic summary if generation fails.
8. Returns `200 OK` with `data` containing `docNames`, `overallScore`, `matchedSections`, and `explanation`.

---

## 11. `POST /mock-interview/generate`

### Endpoint Description
Protected endpoint for Module 3 (Conducting Interview) that accepts a single uploaded source document (`.pdf`, `.docx`, `.txt`, or `.md`, max 12 MB) along with `difficulty` (`easy`, `medium`, `hard`, or `mixed`) and `numQuestions` (`1` to `20`), stores the document in Supabase Storage, embeds and indexes its chunks in a dedicated Pinecone namespace, generates personalized source-grounded interview questions, persists a new session in the Firestore `MockInterviews` collection, and returns the session ID and questions.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and parses `multipart/form-data` (`file`, `difficulty`, `numQuestions`).
2. Delegates to `handleGenerateInterview`, which validates the filename and reads the upload incrementally in 1 MB chunks, enforcing `max_file_size_bytes` (12 MB, returning `413` if exceeded or `400` if empty).
3. Calls `generateInterviewQuestions`, which offloads `process_document` to a worker thread, rejects empty/unreadable files (`422`), and caps chunks at `max_chunks_per_source` (270).
4. Uploads the raw document bytes to Supabase Storage at `{userId}/{serialNo}` (`setDoc`).
5. Embeds the chunks in parallel batches of 10 across the 5 rotated Gemini keys (`embedBatch`) and upserts them into a dedicated Pinecone namespace (`interview_{userId}_{serialNo}`), rolling back Supabase on failure.
6. Builds the length-bounded context (`buildContext`) and interview prompt (`createMockInterviewPrompt`) and calls the main Gemini model in JSON mode (`response_mime_type: application/json`), rolling back Supabase and Pinecone on failure.
7. Parses and validates the JSON response (`parseJsonObject` and `_normaliseQuestions`), ensuring the exact requested question count and balanced difficulty distribution when `difficulty` is `"mixed"`.
8. Creates a new session document in the Firestore `MockInterviews` collection with `uid`, `fileName` (extension stripped), `path` (Supabase storage path), `namespace`, `difficulty`, `totalQuestions`, `questions`, `evaluations` (empty list), `overallScore` (`0.0`), `status` (`"in_progress"`), and `updatedAt` (rolling back Supabase and Pinecone on write failure).
9. Returns `200 OK` with `data` containing `interviewId` and `questions`.

---

## 12. `POST /mock-interview/evaluate`

### Endpoint Description
Protected endpoint for Module 3 (Conducting Interview) that grades a candidate's typed or voice-transcribed answer against the source material indexed for an existing mock interview session, updates the session's evaluations, running `overallScore`, and completion `status` in Firestore `MockInterviews`, and returns detailed scoring and feedback.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and validates the request body (`EvaluateAnswerRequest`: `interviewId`, `question`, `userAnswer`).
2. Delegates to `handleEvaluateAnswer`, which calls `evaluateInterviewAnswer`.
3. Verifies ownership of `MockInterviews/{interviewId}` via `getOwnedInterview` (returning `404` if missing or unauthorized) and reads its dedicated Pinecone `namespace`.
4. Embeds the interview `question` via `embedBatch` and retrieves the top 8 relevant source chunks from Pinecone (`retrieveChunks`), assembling the evaluation context (`buildContext`).
5. Builds the grading prompt via `createEvaluationPrompt` (including prompt-injection guards on both source text and candidate answer) and calls the main Gemini model in JSON mode (`response_mime_type: application/json`).
6. Parses and normalizes the JSON response (`parseJsonObject` and `_normaliseEvaluation`), clamping `score` to `0.0–10.0` in half-point increments and normalizing `correctness` (`correct`, `partial`, `incorrect`), `feedback`, `matchedPoints`, `missingPoints`, and `referenceAnswer`.
7. Appends the graded turn to `MockInterviews/{interviewId}.evaluations`, recalculates the average `overallScore` across all evaluated turns, updates `status` to `"completed"` once evaluated turns reach `totalQuestions` (otherwise `"in_progress"`), and updates `updatedAt` in Firestore.
8. Returns `200 OK` with `data` containing `score`, `maxScore`, `correctness`, `feedback`, `matchedPoints`, `missingPoints`, `referenceAnswer`, `overallScore`, and `status`.

---

## 13. `GET /mock-interview/get-interviews`

### Endpoint Description
Protected endpoint for Module 3 (Conducting Interview) that retrieves the authenticated user's list of mock interviews from the Firestore `MockInterviews` collection, ordered from most recently updated to oldest.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`, plus optional query params `limit` (default `5`, range `1–50`) and `cursor` (last interview `docId` from previous page).
2. Delegates to `handleGetInterviews`, which calls `fetchUserInterviews`.
3. Queries matching documents from the Firestore `MockInterviews` collection filtered by `uid == userId`, ordered by `updatedAt` descending, using cursor pagination (`start_after` + `limit + 1`) via `queryDocsPaginated`.
4. Formats each interview record with `docId`, `fileName`, `overallScore`, `status`, `difficulty`, and `totalQuestions`.
5. Returns `200 OK` with `data.interviews`, `data.count`, `data.nextCursor`, and `data.hasMore`.

---

## 14. `GET /mock-interview/get-interview/{interviewId}`

### Endpoint Description
Protected endpoint for Module 3 (Conducting Interview) that retrieves the complete session state of a single mock interview owned by the authenticated user so the client can display full completed interview details or resume an in-progress session from its exact state.

### Endpoint Execution Flow
1. Authenticates the caller via `verifyToken` and extracts `uid`.
2. Delegates to `handleGetInterview`, which calls `fetchInterviewById`.
3. Verifies ownership of `MockInterviews/{interviewId}` via `getOwnedInterview` (returning `404` if missing or owned by another user).
4. Formats the document with `docId`, `fileName`, `difficulty`, `totalQuestions`, `questions`, `evaluations`, `overallScore`, `status`, and ISO-formatted `updatedAt`.
5. Returns `200 OK` with `data.interview`.
