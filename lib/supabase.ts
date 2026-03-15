import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Supabase client for server-side operations (API routes)
// Uses environment variables from .env.local

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if we're in mock mode (placeholder values)
const isMockMode = !supabaseUrl || 
                   !supabaseAnonKey ||
                   supabaseUrl === 'your_supabase_project_url_here' ||
                   supabaseUrl.includes('your_supabase') ||
                   supabaseAnonKey === 'your_supabase_anon_key_here';

// Create Supabase client with simplified typing using 'any' to avoid union type issues
export const supabase = isMockMode ? (() => {
  console.warn('⚠️  Supabase credentials not configured. Using mock mode for UI testing.');
  
  // Helper to create chainable query builder that mimics Supabase response shape
  const createQueryBuilder = () => {
    const queryBuilder: any = {
      select: () => queryBuilder,
      order: () => queryBuilder,
      limit: async () => ({ data: [], error: null }),
      insert: async (data: any) => ({ data: null, error: null }),
      update: async (data: any) => ({ data: null, error: null }),
      delete: () => queryBuilder,
      eq: async () => ({ data: null, error: null }),
    };
    
    // Make it thenable so it can be awaited
    return Object.assign(queryBuilder, {
      then: (resolve: any, reject: any) => Promise.resolve({ data: [], error: null }).then(resolve, reject),
    });
  };
  
  // Return a mock client that won't actually connect
  return {
    from: (table: string) => createQueryBuilder(),
    storage: {
      from: (bucket: string) => ({
        upload: async (path: string, data: any) => ({ data: null, error: new Error('Mock mode: No storage available') }),
      }),
    },
  };
})() : createClient(supabaseUrl!, supabaseAnonKey!);

// Helper to get the public URL for a stored image
export function getMealPhotoUrl(imagePath: string): string {
  if (isMockMode || !supabaseUrl) {
    return 'https://via.placeholder.com/500x500?text=Mock+Meal+Photo';
  }
  return `${supabaseUrl}/storage/v1/object/public/meal-photos/${imagePath}`;
}
