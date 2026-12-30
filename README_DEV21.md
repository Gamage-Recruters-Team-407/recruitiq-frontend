<div align="center">

<!-- Animated Waving Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:312e81,100:0284c7&height=220&section=header&text=RecruitIQ%20Frontend%20%E2%80%A2%20DEV-21&fontSize=40&fontColor=f8fafc&animation=fadeIn&fontAlignY=38&desc=Interviewer%20Workspace%20%E2%80%A2%20AI%20Questions%20%E2%80%A2%20Structured%20Scorecards&descAlignY=62&descSize=15" width="100%" alt="RecruitIQ Frontend DEV-21 Banner" />

<!-- Live Typing Animation -->
<a href="#-quick-start">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=17&duration=3200&pause=1000&color=38BDF8&center=true&vCenter=true&width=820&lines=Next.js+16+App+Router+%2B+Turbopack+%2B+Suspense+Ready;AI+Interview+Questions+with+Inline+Editor+%26+Fallback+Banner;1%E2%80%935+Competency+Scorecards+%2B+Skill+Gap+Verification;Auto-Detects+DEV-04+JWT+Tokens+with+Zero+Code+Changes" alt="DEV-21 Frontend Highlights" />
</a>

<br/>

<!-- Badges -->
![Module](https://img.shields.io/badge/Module-DEV--21-6366f1?style=for-the-badge&logo=react&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Auth](https://img.shields.io/badge/DEV--04-Auto--Auth%20Ready-10b981?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<br/>

[Routes Map](#-interviewer-routes-implemented) •
[User Flow](#-interactive-user-flow) •
[Quick Start](#-quick-start) •
[Auto-Auth](#-zero-change-dev-04-auto-auth) •
[Live QA Checklist](#-live-browser-verification-checklist)

</div>

---

## 🎯 Module Overview

The **DEV-21 Frontend** delivers the complete **Interviewer Portal** inside RecruitIQ's Next.js 16 App Router. Interviewers can review candidate briefings, generate/edit AI interview questions, verify AI-detected skill gaps (**DEV-17**), complete structured competency scorecards, permanently lock submissions, and inspect consolidated panel ratings once their own evaluation is submitted.

> [!NOTE]
> **Next.js 16 Prerender Safe:** Dynamic routes using `useParams()` are wrapped in `<Suspense fallback={...}>` boundaries to prevent blocking prerender errors in Next.js 16 (Turbopack).

---

## 🗺️ Interviewer Routes Implemented

| Route | File Path | Purpose |
| :--- | :--- | :--- |
| **`/interviewer/interviews/[id]`** | `src/app/interviewer/interviews/[id]/page.tsx` | **Main Workspace:** Candidate AI briefing, AI question generator/editor, static fallback alert, 1–5 scorecard form, skill-gap verifier, draft save & permanent lock. |
| **`/interviewer/interviews/[id]/feedback-summary`** | `src/app/interviewer/interviews/[id]/feedback-summary/page.tsx` | **Consolidated Panel Summary:** KPI cards, competency averages, hiring recommendation breakdown, individual panelist reviews & HTTP `403` privacy lock screen. |
| **`/interviewer/scorecards`** | `src/app/interviewer/scorecards/page.tsx` | **My Scorecards Directory:** Lists `DRAFT` and `LOCKED` scorecards with direct resume/view links. |
| **`/interviewer/questions`** | `src/app/interviewer/questions/page.tsx` | **Questions Library:** Displays generated, bank-fallback, and custom-edited interview questions across interviews. |
| **`/interviewer/feedback`** | `src/app/interviewer/feedback/page.tsx` | **Panel Feedback Hub:** Quick-access directory to jump into any interview's consolidated panel results. |

---

## 🧭 Interactive User Flow

```mermaid
flowchart LR
    A["1️⃣ Open Interview<br/>/interviewer/interviews/[id]"] --> B["2️⃣ Generate / Edit<br/>AI Questions"]
    B --> C["3️⃣ Rate Competencies (1–5)<br/>+ Verify DEV-17 Skill Gaps"]
    C --> D{"Action?"}
    D -->|"Save Draft"| E["💾 Editable Draft<br/>Peer Feedback Locked (403)"]
    E --> C
    D -->|"Submit & Lock"| F["🔒 Permanently Locked<br/>Read-Only Mode"]
    F --> G["4️⃣ Panel Summary Unlocked<br/>/feedback-summary"]
    G --> H["📊 Aggregated Averages<br/>& Hire Breakdown"]

    style A fill:#1e293b,stroke:#818cf8,color:#f8fafc
    style B fill:#0c4a6e,stroke:#38bdf8,color:#f8fafc
    style F fill:#78350f,stroke:#f59e0b,color:#fef3c7
    style G fill:#064e3b,stroke:#34d399,color:#ecfdf5
```

---

## 🔐 Zero-Change DEV-04 Auto-Auth

`src/features/scorecards/utils/dev21Auth.ts` eliminates manual integration friction when **DEV-04 (Authentication)** is merged:

* **Before DEV-04 Login is active:** Displays a yellow **Testing Mode** bar allowing instant switching between `Kasun Perera (INTERVIEWER)`, `Dilani Fernando (INTERVIEWER)`, and `HR Recruiter (RECRUITER)` to demonstrate peer privacy locking.
* **The moment DEV-04 Login is active:** Automatically detects JWT tokens in `localStorage` / `sessionStorage` (`accessToken`, `token`, `authToken`, `recruitiq_token`, or auth JSON objects), attaches `Authorization: Bearer <token>`, and **automatically hides the testing bar**.

---

## 📁 Frontend File Structure (DEV-21)

```text
recruitiq-frontend/
└── src/
    ├── app/
    │   └── interviewer/
    │       ├── feedback/
    │       │   └── page.tsx                       # Panel feedback directory
    │       ├── interviews/
    │       │   └── [id]/
    │       │       ├── page.tsx                   # Assessment, AI Qs & Scorecard (<Suspense>)
    │       │       └── feedback-summary/
    │       │           └── page.tsx               # Consolidated panel summary (<Suspense>)
    │       ├── questions/
    │       │   └── page.tsx                       # Generated questions library
    │       └── scorecards/
    │           └── page.tsx                       # My draft & locked scorecards
    └── features/
        └── scorecards/
            └── utils/
                └── dev21Auth.ts                   # Auto-JWT detector & API header builder
```

---

## 🚀 Quick Start

### 1️⃣ Ensure Backend Services Are Running
* **Node.js Backend:** `http://localhost:5000`
* **Python FastAPI AI Service:** `http://localhost:8000` *(optional — static fallback works even if stopped)*

### 2️⃣ Configure Environment (`.env`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3️⃣ Install & Start Frontend (Port `3000`)
```powershell
npm install
npm run dev
```

### 4️⃣ Open in Browser
```text
http://localhost:3000/interviewer/interviews/int-dev21-001
```

---

## ✅ Live Browser Verification Checklist

Use this quick 6-step walkthrough during your final module demo:

| Step | Action in Browser | Expected Result |
| :---: | :--- | :--- |
| **1** | Click **Generate Questions** | Loads 5 tailored questions (`AI_GENERATED`) with rubrics & evidence. |
| **2** | Click **Edit Question** → save text | Updates question in MongoDB and flips badge to `CUSTOM_EDITED`. |
| **3** | Stop FastAPI (`:8000`) → click **Regenerate** | Shows amber **Static Fallback Mode Active** banner with approved bank questions. |
| **4** | Click **View Consolidated Panel Feedback →** before submitting | Displays **Peer Feedback Is Locked** privacy screen (`HTTP 403`). |
| **5** | Fill 1–5 scores + justifications → **Submit & Permanently Lock** | Shows `LOCKED & SUBMITTED` badge, disables all inputs, removes action buttons. |
| **6** | Open Panel Feedback → switch to **Dilani Fernando** | Kasun sees panel summary; Dilani is locked out until she submits her own scorecard, after which live panel averages update. |

---

<details>
<summary><b>🎨 Design System & Teammate Handoff Notes</b></summary>

* **DEV-03 (Shared UI Library):** Native controls can be incrementally swapped with `src/components/ui/` (`Button`, `Card`, `Badge`, `Alert`, `ConfirmDialog`) for 100% Figma visual parity without altering any API logic.
* **Responsive Layout:** Uses Tailwind responsive grids (`grid-cols-1 lg:grid-cols-12`) for desktop, tablet, and mobile viewports.
* **Route Isolation:** All DEV-21 screens live strictly under `src/app/interviewer/` and `src/features/scorecards/` to prevent merge conflicts.

</details>

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0284c7,50:312e81,100:0f172a&height=110&section=footer" width="100%" alt="Footer Wave" />
  <sub>Built for <b>RecruitIQ • Module DEV-21</b> — Next.js 16 App Router</sub>
</div>