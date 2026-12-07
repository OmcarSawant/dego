
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

async function testConnection() {
    console.log('🔄 Application starting...');
    console.log('📡 Testing database connection...');

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY; // Or SERVICE_ROLE_KEY if you prefer admin access

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Missing Supabase credentials in .env file.');
        console.error('Please ensure SUPABASE_URL and SUPABASE_ANON_KEY are set.');
        process.exit(1);
    }

    try {
        const supabase = createClient(supabaseUrl, supabaseKey);

        // Simple query to check connection - listing tables isn't directly possible via client easily without RLS or specific table access
        // We'll try to fetch count from 'users' table. If table doesn't exist or other error, it will throw/return error.
        // If users table is empty, it returns count 0, which is fine.
        const { count, error } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error('❌ Database connection failed or query error:', error.message);
            // Hinting at common issues
            if (error.code === 'PGRST301') {
                console.error('   Hint: JWT expired or invalid? Check your keys.');
            } else if (error.code === '42P01') { // undefined_table
                console.error('   Hint: Table "users" does not exist. Did you run the schema migration?');
            }
            process.exit(1);
        }

        console.log('✅ Database connection successful!');
        console.log(`📊 Users table accessible. Current row count: ${count}`);

    } catch (err) {
        console.error('❌ Unexpected error during connection test:', err.message);
        process.exit(1);
    }
}

testConnection();
