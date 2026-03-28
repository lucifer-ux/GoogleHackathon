# 🏦 LendFlow AI — Intelligent Loan Origination Platform

> **A full-stack, AI-powered loan origination system built entirely on the Google Cloud ecosystem.** LendFlow AI automates the end-to-end lending journey — from identity verification and document OCR to multilingual agreement explanations and real-time analytics — replacing weeks of manual processing with a seamless digital experience.

---

## 📋 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [User Journey — Step by Step](#-user-journey--step-by-step)
- [Agent Dashboard](#-agent-dashboard)
- [Google Services Used](#-google-services-used)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)

---

## 🔴 The Problem

Loan origination in India is **broken**. The traditional process is slow, opaque, and riddled with friction:

| Pain Point | Impact |
|---|---|
| **Manual KYC verification** | Applicants visit branches, wait in queues, and submit photocopies. Agents manually verify each document — taking 3-5 business days. |
| **No real-time identity checks** | Fraudulent or poor-quality selfies go undetected until a human reviewer catches them days later. |
| **Opaque agreements** | Loan contracts are written in dense legal English. Rural and semi-urban borrowers (40%+ of India's market) cannot understand what they're signing. |
| **Paper-based mandate setup** | Setting up EMI auto-debit requires filling physical NACH forms, mailing them to banks, and waiting for processing. |
| **No centralized tracking** | Agents juggle spreadsheets, emails, and phone calls. There is no single source of truth for application status. |
| **Zero analytics** | Lenders have no real-time visibility into conversion rates, regional demand, or agent performance. Decisions are made on gut feeling. |

**The result?** A process that takes **7-14 days** end-to-end, loses **30-40% of applicants** to drop-off, and costs lenders significantly in operational overhead.

---

## ✅ Our Solution

**LendFlow AI** collapses the entire loan origination lifecycle into a **single, AI-assisted digital session** — typically under 10 minutes. Every step is powered by a specific Google Cloud service, chosen deliberately to solve a specific pain point.

The platform operates as a **dual-persona system**:

- **👤 Borrower (User) Dashboard** — A guided 7-step wizard that takes the applicant from document upload to loan approval.
- **🏢 Agent Dashboard** — A real-time command center with live applicant data, visual analytics, and an AI-powered natural language query assistant.

---

## 🚶 User Journey — Step by Step

Each step directly addresses a specific problem in the traditional loan process.

### Step 1: Document Upload (PAN → Aadhar)

> **Problem it solves:** Manual document collection, photocopying, and data entry errors.

The user uploads a photo of their **PAN card** (mandatory). They are then prompted for their **Aadhar card** (optional, with a skip button). Our AI engine uses **Gemini 2.5 Pro** multimodal vision to:

- Identify the document type (PAN vs. Aadhar)
- Extract structured fields: **Name, Father's Name, DOB, Address, ID Number**
- Automatically **mask sensitive PII** (e.g., `ABCDE****F`) before storing

If the AI extraction fails or returns incomplete data, the user can manually correct any field in the next step — **nothing breaks**.

### Step 2: Details Verification Form

> **Problem it solves:** Incomplete applications and manual data re-entry.

A comprehensive form is presented with **15 fields** — pre-filled from the AI extraction above. This includes:

- Personal: Name, Father's Name, DOB, Employment Type, Monthly Income
- Documents: PAN Number, Aadhar Number
- Address: Street, City, State, Pincode
- Banking: Bank Name, IFSC Code, Account Number
- Loan: Purpose of Loan

The user reviews, corrects if needed, and provides **explicit consent** for a credit bureau pull via checkbox.

### Step 3: Loan Offer Selection

> **Problem it solves:** Opaque eligibility decisions and one-size-fits-all offers.

Based on the verified details and simulated bureau data, the system presents **multiple pre-approved loan offers** (amount, interest rate, tenure). The user selects the offer that best fits their needs.

### Step 4: KYC — Selfie Verification

> **Problem it solves:** Identity fraud and poor-quality KYC images that get rejected downstream.

Using the device camera via `react-webcam`, the applicant takes a live selfie. **Gemini 2.5 Flash** analyzes the image in real-time for:

- **Lighting adequacy** — Is the image too dark or washed out?
- **Face visibility** — Is the face clearly identifiable?

If the check fails, the user gets an instant explanation (e.g., *"The image is too dark and the face is indistinguishable"*) and can retake immediately — no 3-day wait for rejection.

### Step 5: EMI Mandate Setup (Google Pay)

> **Problem it solves:** Paper-based NACH forms and 7-day mandate activation delays.

The user authorizes an auto-debit mandate for their monthly EMI via a **Google Pay UPI** integration. This replaces the traditional paper NACH mandate entirely — setup happens in seconds, not days.

### Step 6: Agreement Review & Multilingual Explanation

> **Problem it solves:** Borrowers signing contracts they don't understand.

This is one of the most impactful steps. The full legal agreement is displayed, and the user can:

1. **Select a language** from a dropdown (English, Hindi, Spanish, Bengali)
2. Click **"Explain with AI"** — this triggers a 3-step pipeline:
   - **Gemini 2.5 Flash** reads the legal text and generates a plain-English 3-sentence summary
   - **Google Cloud Translation API** translates that summary into the user's chosen language
   - **Google Cloud Text-to-Speech API** generates an audio MP3 of the translated summary and plays it aloud

A rural borrower in Bihar can now **hear** the agreement explained **in Hindi** before signing. This is transformative for financial inclusion.

### Step 7: OTP Verification & Submission

> **Problem it solves:** Unauthorized signature risk and final submission coordination.

The user enters a 6-digit OTP to authenticate their agreement acceptance. Upon verification:

1. A **4-second loading state** shows *"Lender is accepting your loan application..."*
2. In the background, three things happen simultaneously:
   - **Google Sheets API** — The application record is appended to the master spreadsheet
   - **Google Calendar API** — A verification meeting is auto-scheduled for the next day at 10 AM with a Google Meet link
   - **Google BigQuery API** — A structured analytics event is streamed to the data warehouse
3. The user sees a success screen: *"Loan is under process. We will notify you once processed."*

---

## 📊 Agent Dashboard

The Agent Dashboard is a comprehensive command center with **three tabs**:

### 📋 Applications Tab
- **Live data table** pulled directly from **Google Sheets** via the Sheets API
- Search and filter applicants by name or masked document ID
- Quick-action buttons per row: Email, View Calendar, Open in Sheet
- Status badges: `PROCESSING`, `MEETING_SCHEDULED`, `APPROVED`
- **"Open Sheet"** button opens the raw Google Spreadsheet in a new tab
- **"Sync Data"** button refreshes data from the Sheet in real-time

### 📈 Analytics Tab
- **KPI cards**: Total Disbursed, Total Loans, Conversion Rate, Avg Loan Size
- **Regional distribution chart**: Bar visualization of loans by city
- **Loan type breakdown**: Personal, Home, Business, Education with percentage splits
- *Currently mocked — designed to be plugged into live BigQuery queries*

### 🤖 AI Assistant Tab (Text-to-SQL Chatbot)
The crown jewel of the agent experience. A conversational interface where agents ask questions in plain English:

> *"How many personal loans were disbursed in Mumbai?"*

Behind the scenes, a 3-step pipeline executes:
1. **Gemini 2.5 Flash** receives the natural language question + the BigQuery table schema and generates a valid **BigQuery Standard SQL** query
2. **BigQuery REST API** executes the query (or falls back to context-aware mock data)
3. **Gemini 2.5 Flash** summarizes the query results into a human-readable insight

The agent sees both the **plain-English summary** and the **raw data table** — no SQL knowledge required.

---

## 🔧 Google Services Used

Every Google service in this project was chosen to solve a **specific, real problem** in loan origination. Here is the complete mapping:

### 1. Google OAuth 2.0 (`@react-oauth/google`)
| | |
|---|---|
| **What it does** | Authenticates users via their Google account using the implicit OAuth flow |
| **Why we chose it** | Provides secure, passwordless authentication while giving us an **OAuth2 Access Token** with scoped permissions for Sheets, Calendar, and BigQuery — all from a single login |
| **Problem solved** | Eliminates the need for a separate auth system. Users log in once and get authorized access to all downstream Google services |

### 2. Gemini 2.5 Flash & Pro (`@google/generative-ai`)
| | |
|---|---|
| **What it does** | Multimodal AI for image analysis, document OCR, agreement summarization, and SQL generation |
| **Why we chose it** | Gemini's vision capabilities can process PAN/Aadhar card images, evaluate selfie quality, summarize legal text, and generate BigQuery SQL — all through a single API |
| **Where it's used** | Selfie lighting analysis (Flash), Document field extraction (Pro), Agreement explanation (Flash), Text-to-SQL chatbot (Flash) |
| **Problem solved** | Replaces 4 separate manual review processes with instant AI analysis |

### 3. Google Sheets API (v4)
| | |
|---|---|
| **What it does** | Acts as a lightweight, real-time database for applicant records |
| **Why we chose it** | For a hackathon demo, Sheets provides a visual, shareable, instantly-accessible data store that agents can open and edit directly — no database setup required |
| **Where it's used** | Writing applicant data on submission, Reading data on the Agent Dashboard |
| **Problem solved** | Gives agents a single source of truth that's always up-to-date and accessible from any device |

### 4. Google Calendar API (v3)
| | |
|---|---|
| **What it does** | Auto-creates verification meetings with Google Meet links on the user's and agent's calendars |
| **Why we chose it** | Automates the scheduling step that traditionally requires phone calls and email chains. The `conferenceData` parameter auto-generates a Google Meet link |
| **Where it's used** | Auto-scheduled after successful OTP verification |
| **Problem solved** | Zero-touch meeting scheduling. Both parties get a calendar invite with a click-to-join video call link |

### 5. Google Cloud Translation API (v2)
| | |
|---|---|
| **What it does** | Translates Gemini's English agreement summary into the user's preferred language |
| **Why we chose it** | India has 22 official languages. The Translation API supports all of them with production-grade accuracy. Paired with Gemini's summarization, it creates a powerful explain-in-any-language pipeline |
| **Where it's used** | Agreement explanation step (Hindi, Spanish, Bengali, English) |
| **Problem solved** | Makes loan agreements accessible to non-English-speaking borrowers — a critical financial inclusion requirement |

### 6. Google Cloud Text-to-Speech API (v1)
| | |
|---|---|
| **What it does** | Converts the translated agreement summary into spoken audio (MP3) |
| **Why we chose it** | For borrowers with low literacy levels, hearing the explanation is more effective than reading it. The TTS API supports language-specific voices (Hindi-IN, Bengali-IN, etc.) |
| **Where it's used** | "Read Aloud" button in the Agreement step |
| **Problem solved** | Addresses the literacy barrier — borrowers can listen to what they're agreeing to in their own language |

### 7. Google Maps Platform (Geocoding + Places)
| | |
|---|---|
| **What it does** | Captures the user's GPS coordinates, converts them to a street address, and finds the nearest bank branch |
| **Why we chose it** | Enables location-aware loan processing — the system knows where the borrower is applying from and can route them to the nearest physical branch for asset verification |
| **Where it's used** | KYC selfie step and agreement signing step (geotagging) |
| **Problem solved** | Automates address capture and enables agents to coordinate physical verification at the nearest branch |

### 8. Google BigQuery (Streaming Insert + Query)
| | |
|---|---|
| **What it does** | A serverless data warehouse that stores every loan event and powers the analytics layer |
| **Why we chose it** | BigQuery can handle millions of rows with sub-second query times. Combined with Gemini's SQL generation, it enables agents to query the entire loan portfolio using plain English |
| **Where it's used** | Loan event streaming on submission, AI chatbot SQL execution, Analytics dashboard (future) |
| **Problem solved** | Replaces gut-feeling decisions with data-driven insights. Agents can instantly answer "Which region has the highest default rate?" without writing SQL |

### 9. Google Pay API (UPI Mandate)
| | |
|---|---|
| **What it does** | Enables borrowers to set up EMI auto-debit mandates via Google Pay UPI |
| **Why we chose it** | UPI is India's dominant payment rail (12B+ monthly transactions). Google Pay integration means mandate setup takes seconds instead of the 7-day paper NACH process |
| **Where it's used** | Mandate setup step |
| **Problem solved** | Eliminates paper-based mandate forms entirely |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (Vite)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  User Flow   │  │  Agent Flow  │  │  Shared Context  │  │
│  │  (7 steps)   │  │  (3 tabs)    │  │  Auth + Persona  │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │            │
│  ┌──────┴─────────────────┴────────────────────┴─────────┐  │
│  │                    Service Layer                       │  │
│  │  gemini · sheets · calendar · maps · bigquery · cloud  │  │
│  └──────────────────────┬────────────────────────────────┘  │
└─────────────────────────┼───────────────────────────────────┘
                          │ OAuth2 Access Token
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Google Cloud Platform                      │
│                                                             │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │ Gemini  │ │ Sheets  │ │ Calendar │ │  Translation    │  │
│  │ 2.5     │ │ API v4  │ │ API v3   │ │  + TTS APIs     │  │
│  └─────────┘ └─────────┘ └──────────┘ └─────────────────┘  │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐                      │
│  │ Maps    │ │BigQuery │ │ Google   │                      │
│  │Platform │ │         │ │ Pay      │                      │
│  └─────────┘ └─────────┘ └──────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + TypeScript + Vite |
| **Routing** | React Router DOM v7 |
| **Styling** | Vanilla CSS with CSS Custom Properties (dark theme, agent/user theming) |
| **Icons** | Lucide React |
| **Camera** | react-webcam |
| **Auth** | @react-oauth/google (Implicit flow) |
| **AI** | @google/generative-ai (Gemini 2.5 Flash + Pro) |
| **APIs** | Google Sheets v4, Calendar v3, Translation v2, TTS v1, Maps Geocoding, Places, BigQuery v2 |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── agent/
│   │   ├── AnalyticsChatbot.tsx    # Gemini-powered text-to-SQL chat
│   │   └── AnalyticsDashboard.tsx  # KPI cards + regional charts
│   ├── auth/
│   │   └── ProtectedRoute.tsx      # Auth guard
│   ├── shared/
│   │   └── PoweredByGoogle.tsx     # "Powered by Google" badge
│   ├── user/
│   │   ├── DocumentUploader.tsx    # PAN/Aadhar upload + OCR
│   │   ├── ApplicationForm.tsx     # 15-field pre-filled form
│   │   ├── OfferSelection.tsx      # Loan offer picker
│   │   ├── SelfieCapture.tsx       # Webcam + AI lighting check
│   │   ├── MandateSetup.tsx        # Google Pay EMI setup
│   │   ├── AgreementView.tsx       # Translate + TTS agreement
│   │   ├── OTPVerification.tsx     # Mock OTP + submission
│   │   └── MeetingScheduler.tsx    # Calendar event creator
│   └── Layout.tsx                  # Shell with persona switcher
│
├── context/
│   ├── AuthContext.tsx             # OAuth user state + access token
│   └── PersonaContext.tsx          # User/Agent theme switching
│
├── pages/
│   ├── Login.tsx                   # Google OAuth login
│   ├── UserDashboard.tsx           # 7-step borrower wizard
│   └── AgentDashboard.tsx          # 3-tab agent command center
│
├── services/
│   ├── geminiService.ts            # Selfie check, Document OCR, Agreement summary
│   ├── sheetsService.ts            # Read/write Google Sheets
│   ├── calendarService.ts          # Create Calendar events + Meet links
│   ├── googleCloudService.ts       # Translation + Text-to-Speech
│   ├── mapsService.ts              # Geocoding + Nearby Banks
│   └── bigQueryService.ts          # Streaming insert + SQL query runner
│
├── styles/
│   └── design-tokens.css           # CSS custom properties
├── App.tsx                         # Router setup
└── main.tsx                        # Entry point with providers
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- A **Google Cloud Project** with the following APIs enabled:
  - Gemini API (via AI Studio)
  - Google Sheets API
  - Google Calendar API
  - Cloud Translation API
  - Cloud Text-to-Speech API
  - Maps JavaScript API + Geocoding API + Places API
  - BigQuery API

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd googleHackathon

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in your API keys in .env (see section below)

# Start the development server
npm run dev

#test the code and its quality
npm test
```

The app will be available at `http://localhost:5173`.

### Google Cloud Console Setup

1. **Create an OAuth 2.0 Client ID** in APIs & Services → Credentials
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:5173`
2. **Enable all required APIs** listed above in APIs & Services → Library
3. **Configure OAuth Consent Screen** with the required scopes:
   - `spreadsheets`, `calendar.events`, `bigquery`, `userinfo.profile`, `userinfo.email`

---

## 🔐 Environment Variables

Create a `.env` file in the project root with the following keys:

```env
# Google OAuth Client ID
VITE_GOOGLE_CLIENT_ID=your_oauth_client_id

# Gemini AI (from AI Studio)
VITE_GEMINI_API_KEY=your_gemini_api_key

# Google Sheets
VITE_GOOGLE_SHEETS_API_KEY=your_sheets_api_key
VITE_GOOGLE_SHEET_ID=your_spreadsheet_id

# Google Calendar
VITE_GOOGLE_CALENDAR_API_KEY=your_calendar_api_key

# Google Cloud (Translation + TTS)
VITE_GOOGLE_CLOUD_API_KEY=your_cloud_api_key

# Google Maps Platform
VITE_GOOGLE_MAPS_API_KEY=your_maps_api_key

# BigQuery
VITE_GCP_PROJECT_ID=your_gcp_project_id
VITE_BQ_DATASET_ID=loans_analytics
VITE_BQ_TABLE_ID=loan_events
```

> ⚠️ **Security Note:** These API keys are exposed in the frontend bundle. For a production deployment, all sensitive operations (Sheets writes, Calendar events, BigQuery inserts) should be proxied through a secure backend server. This architecture is designed for a hackathon demonstration.

---

## 📄 License

Built with ❤️ for the Google Cloud Hackathon 2026.

*Every feature in this application is powered by a Google service. No third-party AI, translation, storage, or analytics providers were used.*
