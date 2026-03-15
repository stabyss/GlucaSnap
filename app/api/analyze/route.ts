import { NextRequest, NextResponse } from 'next/server';
import { analyzeMeal } from '@/lib/modelscope';
import { supabase } from '@/lib/supabase';
import { z } from 'zod';
import { randomUUID } from 'crypto';

// Zod schema for request validation
const AnalyzeRequestSchema = z.object({
  image: z.string().min(1, 'Image is required'),
});

// Zod schema for response validation
const MealAnalysisResponseSchema = z.object({
  food_items: z.array(z.string()),
  estimated_gi: z.number().min(0).max(100),
  category: z.enum(['Red', 'Yellow', 'Green']),
  advice_tips: z.array(z.string()).min(2).max(2),
});

// Map category to GI category (low/medium/high)
function mapCategoryToGiCategory(category: string): string {
  switch (category) {
    case 'Green':
      return 'low';
    case 'Yellow':
      return 'medium';
    case 'Red':
      return 'high';
    default:
      return 'medium';
  }
}

// Calculate health score based on GI (0-100)
// Lower GI = higher health score
function calculateHealthScore(gi: number): number {
  // Simple formula: 100 - GI (inverse relationship)
  // Example: GI 30 -> 70, GI 70 -> 30
  return Math.max(0, Math.min(100, 100 - gi));
}

// Upload image to Supabase Storage
async function uploadMealPhoto(imageBase64: string, mealId: string): Promise<string> {
  // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
  
  // Convert base64 to Buffer
  const imageBuffer = Buffer.from(base64Data, 'base64');
  
  // Determine content type from base64 header or default to jpeg
  let contentType = 'image/jpeg';
  if (imageBase64.startsWith('data:image/png')) {
    contentType = 'image/png';
  } else if (imageBase64.startsWith('data:image/webp')) {
    contentType = 'image/webp';
  }
  
  const fileName = `${mealId}.${contentType.split('/')[1]}`;
  
  const { data, error } = await supabase.storage
    .from('meal-photos')
    .upload(fileName, imageBuffer, {
      contentType,
      upsert: true,
    });
  
  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }
  
  return data.path;
}

// Save meal to database
async function saveMealToDatabase(
  imageUrl: string,
  aiResult: z.infer<typeof MealAnalysisResponseSchema>
): Promise<void> {
  // Map food items from array to objects with details
  const foodItems = aiResult.food_items.map((name: string) => ({
    name,
    gi_score: aiResult.estimated_gi, // Simplified - same GI for all items
    category: mapCategoryToGiCategory(aiResult.category),
  }));
  
  // Map category to database format
  const giCategory = mapCategoryToGiCategory(aiResult.category);
  
  // Calculate health score
  const healthScore = calculateHealthScore(aiResult.estimated_gi);
  
  // For MVP, set default values for fields not in current AI response
  const appliedRules: string[] = []; // Would be populated by medical logic
  const confidenceScore = 75; // Default confidence for MVP
  
  const { error } = await supabase
    .from('meals')
    .insert({
      user_id: null, // Nullable for MVP testing
      image_url: imageUrl,
      food_items: foodItems,
      applied_rules: appliedRules,
      gi_score: aiResult.estimated_gi,
      gi_category: giCategory,
      health_score: healthScore,
      tips: aiResult.advice_tips,
      confidence_score: confidenceScore,
      is_corrected: false,
      original_ai_data: aiResult,
      meal_date: new Date().toISOString().split('T')[0],
    });
  
  if (error) {
    throw new Error(`Failed to save meal: ${error.message}`);
  }
}

// Fetch last 3 meals from database (for verification)
async function getLastMeals(): Promise<unknown[]> {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(3);
  
  if (error) {
    throw new Error(`Failed to fetch meals: ${error.message}`);
  }
  
  return data || [];
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate the request body
    const body = await request.json();
    const validationResult = AnalyzeRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { image } = validationResult.data;

    // Check if we're in mock mode
    const isMockMode = !process.env.MODELSCOPE_API_KEY || 
                       process.env.MODELSCOPE_API_KEY === 'your_modelscope_api_key_here' ||
                       process.env.MODELSCOPE_API_KEY === 'your_api_key_here';

    let imageUrl: string;

    if (isMockMode) {
      console.log('🧪 MOCK MODE: Skipping Supabase upload for testing');
      // Use a placeholder URL for mock mode
      imageUrl = 'https://via.placeholder.com/500x500?text=Mock+Meal+Photo';
    } else {
      // Generate a unique ID for this meal
      const mealId = randomUUID();

      // Upload image to Supabase Storage first
      let imagePath: string;
      try {
        imagePath = await uploadMealPhoto(image, mealId);
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return NextResponse.json(
          { error: 'Failed to upload meal photo' },
          { status: 500 }
        );
      }

      // Get the public URL for the uploaded image
      imageUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/meal-photos/${imagePath}`;
    }

    // Call the ModelScope analyzeMeal function
    const result = await analyzeMeal(image);

    // Validate the response with Zod
    const responseValidation = MealAnalysisResponseSchema.safeParse(result);

    if (!responseValidation.success) {
      console.error('Response validation failed:', responseValidation.error.issues);
      return NextResponse.json(
        { error: 'Invalid response from AI model', details: responseValidation.error.issues },
        { status: 500 }
      );
    }

    // Save meal to database (skip in mock mode)
    if (!isMockMode) {
      try {
        await saveMealToDatabase(imageUrl, responseValidation.data);
      } catch (dbError) {
        console.error('Error saving meal to database:', dbError);
        // Don't fail the request in mock mode
        if (!isMockMode) {
          return NextResponse.json(
            { error: 'Failed to save meal to history' },
            { status: 500 }
          );
        }
      }

      // Verify by fetching last 3 meals (skip in mock mode)
      try {
        const lastMeals = await getLastMeals();
        console.log('✅ Last 3 meals in database:');
        console.log(JSON.stringify(lastMeals, null, 2));
      } catch (verifyError) {
        console.error('Warning: Failed to verify meals:', verifyError);
      }
    } else {
      console.log('🧪 MOCK MODE: Skipping database save');
    }

    // Return the validated response
    return NextResponse.json(responseValidation.data);
  } catch (error) {
    console.error('Error analyzing meal:', error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'API configuration error', details: error.message },
          { status: 500 }
        );
      }
      if (error.message.includes('No response content')) {
        return NextResponse.json(
          { error: 'AI service returned empty response' },
          { status: 502 }
        );
      }
      if (error.message.includes('Failed to parse')) {
        return NextResponse.json(
          { error: 'Failed to parse AI response' },
          { status: 502 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}
