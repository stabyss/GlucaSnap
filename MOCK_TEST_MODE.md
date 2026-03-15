# 🧪 Mock Test Mode - GlucaSnap

## What is Mock Mode?

Mock mode allows you to test the **entire UI flow** without needing actual API credentials. When the ModelScope API key is not configured, the app automatically switches to mock mode.

## How to Test

### 1. Refresh Your Browser
Go to: http://localhost:3000

### 2. Upload a Test Photo
- Click "扫描餐食" (Scan Meal)
- Take a photo or upload any food image

### 3. See the Results
After ~1.5 seconds, you'll see:

✅ **GI Classification Card** (Yellow/Medium GI example)
- 🟡 Yellow Region
- GI Score: 65
- Identified foods: 米饭，炒青菜，红烧肉

✅ **User Correction Input** (NEW!)
- Blue card between food list and advice tips
- Try typing: "我用糙米代替了白米"
- Or: "这是蒸的不是炸的"

✅ **Advice Tips**
- "半碗饭就够了，搭配蛋白质帮助稳定血糖。"
- "餐后散步 10 分钟有助于控制血糖水平。"

## What Mock Mode Does

- ✅ Returns realistic test data (Chinese food items)
- ✅ Simulates API delay (1.5 seconds)
- ✅ Skips Supabase upload (no database required)
- ✅ Shows placeholder image URL
- ✅ Displays console logs: "🧪 MOCK MODE"

## What Mock Mode Doesn't Do

- ❌ Doesn't actually analyze your image
- ❌ Doesn't save to database
- ❌ Doesn't upload to Supabase storage
- ❌ Always returns the same test meal

## Console Output to Watch For

When in mock mode, you'll see in the terminal:
```
🧪 MOCK MODE: Skipping Supabase upload for testing
⚠️  MODELSCOPE_API_KEY not configured. Using mock mode for UI testing.
🧪 MOCK MODE: Returning test data for UI testing
🧪 MOCK MODE: Skipping database save
```

## Testing the Correction Input

The main feature to test:

1. **Upload any food photo**
2. **Wait for analysis** (1.5s spinner)
3. **See the blue correction card**: "需要更正吗？"
4. **Type a correction**: e.g., "我用代糖代替了白糖"
5. **Verify it saves** (state is tracked in component)

## When Ready for Real API

1. Get ModelScope API key from: https://modelscope.cn/
2. Get Supabase credentials from: https://supabase.com/
3. Update `.env.local` with real values
4. Restart dev server: `npm run dev`
5. Mock mode will automatically disable

## Next Steps After Testing

- Test different GI categories (Green/Yellow/Red)
- Test correction input with various examples
- Verify UI responsiveness on mobile
- Check accessibility (font sizes, contrast)

---

**Note:** Mock data represents a Medium GI (Yellow) meal. Real API will analyze actual food images!
