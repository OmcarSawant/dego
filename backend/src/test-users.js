import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

async function test() {
    console.log('Scanning Users...');
    const { data, error } = await supabase
        .from('users')
        .select('id, email, primary_role');

    if (error) {
        fs.writeFileSync('user-scan.txt', `ERROR: ${error.message}`);
    } else {
        let results = `TOTAL USERS: ${data.length}\n`;
        data.forEach(u => {
            results += `ID: ${u.id} | EMAIL: ${u.email} | ROLE: ${u.primary_role}\n`;
        });
        fs.writeFileSync('user-scan.txt', results);
        console.log('Results written to user-scan.txt');
    }
}

test();
