
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

async function verifyTables() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const tablesToCheck = [
        'users',
        'user_settings',
        'sessions',
        'user_tokens',
        'creator_profiles',
        'business_profiles',
        'campaigns',
        'campaign_applications',
        'collaborations',
        'contracts',
        'chat_threads',
        'chat_messages',
        'escrows',
        'transactions',
        'notifications'
    ];

    const results = {
        present: [],
        missing: [],
        error: []
    };

    console.log('🔍 Verifying database tables...');

    for (const table of tablesToCheck) {
        try {
            const { error } = await supabase
                .from(table)
                .select('*', { head: true, count: 'exact' })
                .limit(0);

            if (error) {
                if (error.code === '42P01') {
                    results.missing.push(table);
                } else {
                    results.error.push(`${table} (${error.message})`);
                }
            } else {
                results.present.push(table);
            }
        } catch (e) {
            results.error.push(`${table} (Unexpected: ${e.message})`);
        }
    }

    console.log('\n--- VERIFICATION SUMMARY ---');
    console.log(`✅ Present (${results.present.length}): ${results.present.join(', ')}`);
    if (results.missing.length > 0) {
        console.log(`❌ Missing (${results.missing.length}): ${results.missing.join(', ')}`);
    } else {
        console.log('✅ No tables are missing!');
    }
    if (results.error.length > 0) {
        console.log(`⚠️ Errors (${results.error.length}): ${results.error.join(', ')}`);
    }
}

verifyTables();
