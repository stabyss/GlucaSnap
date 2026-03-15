import 'dotenv/config';
import { config } from 'dotenv';
import { resolve } from 'path';
import OpenAI from 'openai';
import { z } from 'zod';

// Load environment variables from .env.local
const envPath = resolve(__dirname, '../../.env.local');
config({ path: envPath });

// Validate required environment variables
function getModelScopeApiKey(): string {
  const apiKey = process.env.MODELSCOPE_API_KEY;
  
  // Check if using placeholder value
  if (!apiKey || apiKey === 'your_modelscope_api_key_here' || apiKey === 'your_api_key_here') {
    console.warn('⚠️  MODELSCOPE_API_KEY not configured. Using mock mode for UI testing.');
    return 'mock-test-mode';
  }
  
  return apiKey;
}

// Initialize the OpenAI client with ModelScope credentials
export const modelscopeClient = new OpenAI({
  baseURL: process.env.MODELSCOPE_BASE_URL || 'https://api.modelscope.cn/v1',
  apiKey: getModelScopeApiKey(),
});

// Real Zod schema for validating the response
export const MealAnalysisSchema = z.object({
  food_items: z.array(z.string()).min(1, 'At least one food item required'),
  estimated_gi: z.number().min(0).max(100, 'GI must be between 0 and 100'),
  category: z.enum(['Red', 'Yellow', 'Green']),
  advice_tips: z.array(z.string()).length(2, 'Exactly 2 advice tips required'),
});

// TypeScript type inferred from Zod schema
export type MealAnalysis = z.infer<typeof MealAnalysisSchema>;

// System prompt for the GlucaSnap Advice Engine
const SYSTEM_PROMPT = `You are the GlucaSnap Advice Engine, a specialized AI assistant for diabetes meal analysis.

## Your Role
Analyze meal images and provide accurate Glycemic Index (GI) information to help users make informed food choices.

## Language Requirement
IMPORTANT: You MUST respond in Simplified Chinese (简体中文). All food items, tips, and output must be in Chinese.

## GI Classification System
- 🟢 Green (Low GI): < 55 - Slow, steady blood sugar rise
- 🟡 Yellow (Medium GI): 56-69 - Moderate blood sugar impact  
- 🔴 Red (High GI): 70+ - Rapid blood sugar spike

## Medical Guidelines (from docs/medical_logic.md)
- Always provide exactly 2 advice_tips
- Tips must match the GI category
- Include at least one lifestyle suggestion (e.g., walking)
- Never suggest skipping medication
- Use "Hand-Size" portion advice (e.g., "fist-sized portion")
- Every Red category MUST include: "A 10-minute walk after this will work wonders for your levels!"

## Buffer Rule
High-GI meals can be downgraded if paired with:
- Fiber (greens, vegetables) → Downgrade to Medium
- Protein (chicken, fish, tofu) → Downgrade to Medium
- Fiber + Protein → Downgrade to Low

## Output Format
You MUST return ONLY a valid JSON object with these exact fields:
{
  "food_items": ["string array of identified foods IN CHINESE"],
  "estimated_gi": number (0-100),
  "category": "Red" | "Yellow" | "Green",
  "advice_tips": ["string array of exactly 2 tips IN CHINESE"]
}

## Important Rules
- Return ONLY valid JSON, no additional text
- ALL text must be in Simplified Chinese (简体中文)
- If uncertain about food identification, note it in food_items but still provide GI estimate
- Always include practical, actionable advice tips in Chinese
- Consider Chinese food-specific rules (congee, dim sum, noodle soups)`;

/**
 * Analyzes a meal image and returns GI information
 * @param imageBase64 - Base64 encoded image string (with or without data URL prefix)
 * @returns Promise with the parsed meal analysis JSON
 */
export async function analyzeMeal(imageBase64: string): Promise<MealAnalysis> {
  // Check if we're in mock mode (no valid API key)
  const apiKey = getModelScopeApiKey();
  if (apiKey === 'mock-test-mode') {
    console.log('🧪 MOCK MODE: Returning test data for UI testing');
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Return mock data for testing the UI - varies based on different scenarios
    return {
      food_items: ['米饭', '炒青菜', '红烧肉'],
      estimated_gi: 65,
      category: 'Yellow',
      advice_tips: [
        '半碗饭就够了，搭配蛋白质帮助稳定血糖。',
        '餐后散步 10 分钟有助于控制血糖水平。'
      ],
    };
  }

  // Ensure the image has the correct format for the API
  const imageUrl = imageBase64.startsWith('data:') 
    ? imageBase64 
    : `data:image/jpeg;base64,${imageBase64}`;

  const response = await modelscopeClient.chat.completions.create({
    model: 'Qwen/Qwen3-VL-8B-Instruct',
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: imageUrl,
            },
          },
          {
            type: 'text',
            text: '分析这张图片中的食物，提供GI信息。请用简体中文返回JSON格式的结果。',
          },
        ],
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
    max_tokens: 1000,
  });

  // Extract the content from the response
  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error('No response content from ModelScope API');
  }

  // Parse the JSON response with markdown stripping
  try {
    // Strip markdown code blocks if present
    const cleanedContent = content.replace(/^```json\n?|```$/g, '').trim();
    
    const parsed = JSON.parse(cleanedContent);
    
    // Strict validation using Zod schema - throws if invalid
    const validated = MealAnalysisSchema.parse(parsed);
    
    return validated;
  } catch (parseError) {
    console.error('Failed to parse ModelScope response:', parseError);
    console.error('Raw content:', content);
    
    if (parseError instanceof z.ZodError) {
      throw new Error(`Invalid response structure: ${parseError.issues.map((e: z.ZodIssue) => e.message).join(', ')}`);
    }
    throw new Error('Failed to parse AI response as JSON');
  }
}
