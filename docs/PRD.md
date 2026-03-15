---
project: GlucaSnap
version: 1.0
status: Initializing
author: 爸爸 (Papa)
stack: [Next.js, Supabase, OpenRouter or equivalent, Claude-3.5-Sonnet or equivalent, MCP]
tags: [health-tech, pwa, diabetes-management, vision-ai]
last_updated: 2026-03-10
---

# 📝 PRD: "GlucaSnap" – Agent-Optimized Version

## 1. Executive Summary
GlucaSnap is a mobile-first PWA for Type 2 Diabetes management. It uses AI vision to provide instant nutritional analysis and "Stoplight" (Red/Yellow/Green) advice based on meal photos.
* **Agentic Goal:** Utilize **Cline** for autonomous building and **Lingma** for logic verification, anchored by a "Memory Bank" to prevent project drift.

---

## 2. Project Architecture & Memory Bank (The "Brain")
To prevent "AI Spaghetti," the agents must maintain and reference these specific files in the `/docs` folder:

* **`docs/architecture.md`**: Defines the tech stack (Next.js, Supabase, OpenRouter or Chinese equivalent) and database schemas.
* **`docs/medical_logic.md`**: Contains the GI thresholds and advice templates.
* **`docs/progress.md`**: A living log for tracking completed tasks and blockers.
* **`docs/user_flow.mmd`**: A Mermaid JS file defining the app’s state machine.

---

## 3. Functional Requirements

### 3.1 Phase 1: Core "Vibe" & Vision
* **Instant Capture:** One-tap native camera trigger utilizing browser `input capture="camera"`.
* **Vision Analysis (Evaluator-Optimizer Loop):**
    * **Agent 1 (Generator):** Identifies food, portions, and estimated GI.
    * **Agent 2 (Evaluator):** Cross-references the image against the identified list to catch hallucinations.
* **Advice Engine:** 2-3 actionable tips based strictly on `medical_logic.md`.

### 3.2 Phase 2: Memory & Context
* **Meal History:** Supabase-backed list view with "Health Scores."
* **Correction Input:** A clear text-entry field for user overrides (e.g., "I used stevia instead of sugar").

### 3.3 Phase 3: Advanced Connectivity (MCP)
* **Family Sync:** Automatically log meal summaries to a shared Google Sheet via **Google Sheets MCP**.
* **Real-time GI Lookup:** Use **Web Search MCP** to verify GI data for regional or rare ingredients.

---

## 4. Logic Flow (For Mermaid JS Automation)
*Agents must generate/update the visual version of this sequence in `user_flow.mmd` before coding.*

1. **Input:** User Takes/Uploads Photo.
2. **Analysis:** Image $\rightarrow$ OpenRouter $\rightarrow$ Claude 3.5 Sonnet.
3. **Verification:** "Picky Editor" agent verifies food identification.
4. **Classification:** Map food to GI categories per `docs/medical_logic.md`.
5. **Output:** Render Stoplight UI + 2 Tips + Save to Supabase.

---

## 5. UI/UX Requirements (The "Mom-Friendly" Standard)
* **Accessibility:** 18px+ font size, high contrast (WCAG AA), buttons $\geq$ 44x44px.
* **Optimistic UI:** Show the "Analyzing..." spinner immediately; do not wait for the API to resolve before providing feedback.
* **The Stoplight System:**
    * 🟢 **Low GI (<55):** "Great choice! Enjoy your meal."
    * 🟡 **Med GI (56-69):** "Consider adding fiber/protein to slow absorption."
    * 🔴 **High GI (70+):** "Portion control is key. Try a 10-min walk after."

---

## 6. Constraints & Safety
* **Medical Disclaimer:** Static footer: *"This is an AI estimate, not medical advice. Consult your doctor for insulin dosing."*
* **Hallucination Guard:** If AI confidence is $<70\%$, prompt the user: *"I'm not quite sure. Can you tell me what's on the plate?"*
* **Privacy:** Do not store Personal Health Information (PHI) in LLM logs.

---

## 7. Instructions for Agents (.clinerules)
*Agents must adhere to these meta-rules:*
1. Read `docs/architecture.md` and `docs/medical_logic.md` before every code generation.
2. Update `docs/progress.md` immediately after a successful deployment or feature completion.
3. If creating a new logic flow, update `docs/user_flow.mmd` first.
4. Always prioritize simplicity and "Vibe" over complex engineering.