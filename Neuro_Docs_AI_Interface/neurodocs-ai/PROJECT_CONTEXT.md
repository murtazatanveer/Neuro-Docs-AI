# NeuroDocs AI - Project Context for Frontend Development

## 1. Project Overview

NeuroDocs AI is a smart platform that helps users easily understand, compare, and interact with information from documents and online sources without needing technical knowledge. The system has three main features divided into ten connected modules. First, it works as a smart Q&A system where users shall upload PDFs, Word files, text documents, website links, or YouTube videos and ask questions in simple language to get accurate answers with source references. Second, it acts as a document comparison tool that compares multiple documents, finds similar content, and generates easy-to-understand reports explaining the similarities and differences. Third, it works as an AI-based mock interview system that creates interview questions from the user’s own material, accepts voice or text answers, checks responses, and provides detailed feedback with performance reports and improvement suggestions. The platform has a simple web interface. Overall, Neuro Docs AI makes learning, document analysis, and interview preparation easier and more interactive for everyday user.

## 2. Introduction

The purpose of this project proposal is to present the plan for developing Neuro Docs AI, a smart platform that helps users understand and work with information from documents and online content using AI. The document explains the system features, development plan, technical structure, and feasibility of the project. Today, students, researchers, and professionals deal with large amounts of information spread across PDFs, Word files, websites, and videos, which makes finding useful information difficult and time-consuming. People often must-read multiple documents manually, take notes, and prepare study material on their own. In addition, most available tools do not provide document comparison or personalized interview preparation on one platform. To solve these problems, the platform provides three main features. First, it allows users to upload content and ask questions to receive quick answers with source references. Second, it compares multiple documents and explains their similarities and differences in simple language. Third, it creates personalized mock interviews based on the user’s own material and provides feedback on their performance. Overall, the project aims to provide an easy, secure, and all-in-one AI platform for learning, document analysis, and interview preparation.

## 3.Brief Introduction

Proposed web application allow users to create profile and sign-in using their credentials. User shall upload any document such as a PDF, Word file, or text note, and the system will quickly read and understand it.User shall also provide a website link or a YouTube video link, and it will extract the most useful information from it.
Once user content is added, user shall ask questions in simple everyday language, and the system will give clear answers.
It also remembers your conversation, so user shall continue asking follow-up questions without losing context.
User shall upload multiple documents, and the system will compare them to show how they are similar or different.Our system will also generate a simple report explaining whether the documents share the same ideas or only appear similar on the surface.
In addition, the system will convert any content into a practice interview by generating relevant questions based on the content provided.
During the mock interview, user shall either speak or type your answers, and the system will understand them and provide feedback with a score.At the end of the session, user receive a complete performance report that highlights your strengths, identifies weak areas, and gives an overall preparation score.

## 4. Core Features (3 Main Functions)

1. Smart Q&A System
This module allows users to upload documents, website links, or YouTube videos and ask questions in simple, everyday language. The system intelligently reads and understands the uploaded content to provide accurate, source-referenced answers. It also remembers the conversation history, enabling users to ask natural follow-up questions without losing context. This makes studying, research, and information retrieval fast and effortless.

2. Multi-Document Similarity Analyzer
This module enables users to upload multiple documents and compare them to identify similarities and differences. Instead of just matching exact words, the system analyzes the actual meaning and context of the content to find related ideas. It generates a detailed, easy-to-understand report that highlights overlapping sections and explains whether the documents truly share the same concepts or only appear similar in structure.

3. AI Mock Interview Simulator
This module transforms the user’s own uploaded study material, job descriptions, or research content into a personalized mock interview. The system generates relevant questions at different difficulty levels and conducts a live session where users can respond by typing or speaking. It evaluates each answer, provides instant feedback with a score out of 10, and generates a final performance report that highlights strengths, weaknesses, and overall preparation level.

## 5. Project Scope

- **IN SCOPE:** Web application dashboard, user authentication UI, file upload interfaces, interactive Q&A chat, document comparison UI, live mock interview session UI, performance reports dashboard.
- **OUT OF SCOPE:** Generic AI chat (answers are strictly document-specific). Mobile app. Public APIs for external developers.

## 6. Modules (Frontend Architecture Mapping)

The React frontend must handle these user-facing modules:
- **Module 1 (Upload):** Form to accept PDFs, Word, TXT, website URLs, and YouTube links.
- **Module 2 & 3 (Q&A):** Chat interface with message bubbles, context memory indicator, and a side panel showing source references.
- **Module 4, 5 & 6 (Comparison):** Multi-file upload zone, "Compare" button, and a dynamic results page showing similarity scores and highlighted matching text.
- **Module 7, 8 & 9 (Interview):** Start session interface, live question display, voice-to-text recording button, text input area, and a results dashboard with scores and feedback.
- **Module 10 (User):** Login, Signup, and a private Dashboard to view file history, chat history, interview reports, and settings.

## 7. My Primary Goal from You (Frontend Focus)
I want to develop a clean, modern, fully responsive, and accessible user interface for NeuroDocs AI using React and Tailwind CSS. My main goal from you is to develop complete frontend of the project including authentication using firebase.
- The UI must support seamless toggling between Light and Dark modes.
- The UI must prioritize user experience (UX) for non-technical users.
- The code should be modular, reusable, and scalable.
- I want to use Cursor to accelerate the coding of these components, pages, and layouts.

## 8. Tech Stack & Tools
- **Framework:** React (Vite)
- **Styling:** Tailwind CSS (with class-based dark mode)
- **Routing:** React Router DOM
- **Icons:** Lucide React (or any icon library)
- **State Management:** React Context API (for theme and auth)


## 7. Design System (COLORS COMBINATION)

**Primary Colors (Fixed in both Light & Dark Mode):**
- Primary Dark (Main text/header/bg): `#2A2A2A`
- Primary Accent (Buttons/Links/Highlights): `#FFA726`

**☀️ LIGHT MODE (Ghost White BG):**
- Page Background: `#F8F8FF` (Ghost White)
- Card Background: `#F5F5F5` (Whisper White)
- Input Background: `#FAFAFA` (Off-White)
- Primary Text: `#1A1A1A` (Very Dark Charcoal)
- Secondary Text: `#666666` (Medium Gray)
- Tertiary Text: `#999999` (Light Gray)
- Borders & Dividers: `#E0E0E0` (Light Gray)
- Hover States: `#EEEEEE` (Very Light Gray)
- Highlight Sections: `#FFF3E0` (Very Light Orange)

**🌙 DARK MODE (Deep Charcoal BG):**
- Page Background: `#2A2A2A` (Deep Charcoal)
- Card Background: `#333333` (Slightly Lighter Charcoal)
- Input Background: `#1F1F1F` (Very Dark Gray)
- Primary Text: `#FFFFFF` (Pure White)
- Secondary Text: `#B0B0B0` (Light Gray)
- Tertiary Text: `#808080` (Darker Gray)
- Borders & Dividers: `rgba(255,255,255,0.1)` (Subtle Gray)
- Hover States: `#3A3A3A` (Lighter Charcoal)
- Highlight Sections: `#3D2A1A` (Dark Orange Tint)

**Support & Status Colors (Shared across modes):**
- Support Navy: `#1A3A5C`
- Support Gold: `#FFD54F`
- Success: `#4CAF50`
- Error: `#F44336`
- Warning: `#FFC107`

**Button & Link Styles:**
- **Primary Button:** BG: `#FFA726` | Text: `#2A2A2A` | Hover: Slightly darker orange.
- **Secondary Button:** Light Mode: BG: `#2A2A2A` / Text: `#FFFFFF` | Dark Mode: BG: Transparent / Text: `#FFA726` / Border: `#FFA726`.
- **Links:** Color: `#FFA726` | Hover: `#F57C00` (Darker Orange).