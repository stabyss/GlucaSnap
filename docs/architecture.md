# GlucaSnap Architecture

## Project Overview
**Project Name:** GlucaSnap  
**Type:** Mobile-first PWA for Type 2 Diabetes Management  
**Core Feature:** AI-powered nutritional analysis with "Stoplight" GI advice

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js (PWA) |
| Backend/DB | Supabase |
| AI Vision | OpenRouter + Claude-3.5-Sonnet |
| Integrations | MCP (Google Sheets, Web Search) |
| Styling | Tailwind CSS |

---

## System Components

### Frontend (Next.js PWA)
- **Camera Capture:** Native `input capture="camera"` trigger
- **Optimistic UI:** Immediate spinner feedback before API resolution
- **Stoplight UI:** Red/Yellow/Green visual feedback system

### API Layer (OpenRouter Integration)
- **Generator Agent:** Identifies food, portions, estimates GI
- **Evaluator Agent:** Cross-references image to catch hallucinations

### Database (Supabase)
- **Tables:**
  - `users` - User profiles
  - `meals` - Meal history with health scores
  - `corrections` - User overrides for AI predictions

### MCP Integrations
- **Google Sheets MCP:** Family sync for meal summaries
- **Web Search MCP:** Real-time GI lookup for regional/rare ingredients
- **Sync Trigger:** All successful meal logs trigger an async background job to append a row to the Family Google Sheet via MCP.

---

## AI Prompt Strategy

- **Confidence Score Requirement:** All Vision requests must include a `confidence_score` in the JSON response to satisfy the Hallucination Guard requirements in the PRD.
- **Confidence Thresholds:**
  - 90-100%: Display results normally
  - 70-89%: Show results with note
  - < 70%: Prompt user for verification ("What's on the plate?")

---

## Database Schema

### users
```sql
id: uuid (PK)
email: string
created_at: timestamp
```

### meals
```sql
id: uuid (PK)
user_id: uuid (FK)
image_url: string  -- Note: Stored in Supabase Storage bucket 'meal-photos'
food_items: jsonb
gi_score: integer
health_score: string (low/medium/high)
tips: jsonb
is_corrected: boolean (default false)
original_ai_data: jsonb  -- AI's initial analysis
final_data: jsonb        -- User-corrected data (if any)
created_at: timestamp
```

### corrections
```sql
id: uuid (PK)
meal_id: uuid (FK)
user_input: string
created_at: timestamp
```

---

## Security & Privacy

- **PHI Protection:** No Personal Health Information stored in LLM logs
- **Medical Disclaimer:** Static footer on all pages
- **Hallucination Guard:** Confidence threshold < 70% triggers user prompt

---

## File Structure
```
/GlucaSnap
├── /docs
│   ├── architecture.md      # This file
│   ├── medical_logic.md     # GI thresholds
│   ├── user_flow.mmd        # Mermaid flowchart
│   └── progress.md          # Task tracking
├── /src
│   ├── /components          # UI elements
│   └── /api                 # OpenRouter & MCP
└── .clinerules              # Agent instructions
```
