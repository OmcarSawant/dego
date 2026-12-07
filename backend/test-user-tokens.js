
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

async function testTable() {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    const { data, error } = await supabase.from('user_tokens').select('*').limit(1);

    if (error) {
        console.log('Error Code:', error.code);
        console.log('Error Message:', error.message);
        console.log('Error Detail:', error.details);
    } else {
        console.log('Table exists!');
    }
}

testTable();
