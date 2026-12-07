import { createClient } from '@supabase/supabase-js';

// Validate required environment variables
if (!process.env.SUPABASE_URL) {
    throw new Error('SUPABASE_URL is required');
}

if (!process.env.SUPABASE_ANON_KEY) {
    throw new Error('SUPABASE_ANON_KEY is required');
}

// Create Supabase client with anon key (for general operations)
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: false,
            detectSessionInUrl: false
        }
    }
);

// Create Supabase admin client with service role key (for admin operations)
let supabaseAdmin = null;

const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (serviceRoleKey && serviceRoleKey !== 'your_service_role_key_here' && serviceRoleKey.length > 20) {
    supabaseAdmin = createClient(
        process.env.SUPABASE_URL,
        serviceRoleKey,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    );
} else {
    console.warn('[DatabaseConfig] SUPABASE_SERVICE_ROLE_KEY is missing or using placeholder. Admin operations will fallback to anon key.');
}

export {
    supabase,
    supabaseAdmin
};
