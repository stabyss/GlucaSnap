# GlucaSnap Setup Guide

## Prerequisites

You need API keys from two services to run GlucaSnap:

### 1. ModelScope API Key (Required for AI Vision)

**Steps to get your ModelScope API Key:**

1. Visit [ModelScope](https://modelscope.cn/)
2. Sign up or log in to your account
3. Go to "Console" → "API Key Management"
4. Create a new API key
5. Copy the API key

**Important:** Make sure your account has access to the `Qwen/Qwen3-VL-8B-Instruct` model (it's free with registration).

### 2. Supabase Configuration (Required for Database & Storage)

**Steps to set up Supabase:**

1. Visit [Supabase](https://supabase.com/)
2. Create a new project
3. Go to "Project Settings" → "API"
4. Copy these values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

5. Create a Storage bucket:
   - Go to "Storage" → "New bucket"
   - Name it: `meal-photos`
   - Set it to **Public**

6. Create the database table:
   - Go to "SQL Editor"
   - Run the SQL schema (see below)

### Database Schema SQL

Run this in your Supabase SQL Editor:

```sql
-- Create meals table
CREATE TABLE IF NOT EXISTS meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  image_url TEXT NOT NULL,
  food_items JSONB NOT NULL,
  gi_score INTEGER NOT NULL,
  gi_category TEXT NOT NULL,
  health_score INTEGER NOT NULL,
  tips JSONB NOT NULL,
  applied_rules JSONB DEFAULT '[]',
  confidence_score INTEGER DEFAULT 75,
  is_corrected BOOLEAN DEFAULT FALSE,
  original_ai_data JSONB NOT NULL,
  final_data JSONB,
  meal_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table (optional for MVP)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional for MVP testing)
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow all operations (for MVP testing only)
CREATE POLICY "Allow all operations for MVP" ON meals
  FOR ALL
  USING (true)
  WITH CHECK (true);
```

## Configuration Steps

1. **Copy the `.env.local` file** (already created in the root directory)

2. **Fill in your API keys:**
   ```env
   MODELSCOPE_API_KEY=your_actual_api_key
   MODELSCOPE_BASE_URL=https://api.modelscope.cn/v1
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Restart the development server:**
   ```bash
   npm run dev
   ```

## Testing Without Full Setup

If you want to test the UI without API keys, you can:

1. **Mock the API response** in `/app/api/analyze/route.ts`
2. **Use a test image** with hardcoded response
3. **Comment out** the ModelScope API call temporarily

## Troubleshooting

### "400 status code" error
- ✅ Check that `MODELSCOPE_API_KEY` is set correctly
- ✅ Verify the API key is valid and has access to Qwen3-VL model
- ✅ Check that the image format is correct (base64 with data URL prefix)

### "Failed to save meal" error
- ✅ Verify Supabase URL and keys are correct
- ✅ Check that the `meal-photos` storage bucket exists and is public
- ✅ Ensure the database tables are created

### CORS errors
- ✅ Add your localhost URL to Supabase CORS settings
- ✅ Check that storage bucket permissions are set correctly

## Next Steps

Once everything is configured:

1. Run `npm run dev`
2. Open http://localhost:3000
3. Upload a meal photo
4. See the AI analysis with your correction input field! 🎉
