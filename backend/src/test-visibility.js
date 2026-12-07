import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

async function test() {
    console.log('Scanning...');
    const { data, error } = await supabase
        .from('campaigns')
        .select('id, business_id, title, status');

    if (error) {
        fs.writeFileSync('scan-results.txt', `ERROR: ${error.message}`);
    } else {
        let results = `TOTAL: ${data.length}\n`;
        data.forEach(c => {
            results += `ID: ${c.id} | BIZ: ${c.business_id} | TITLE: ${c.title} | STATUS: ${c.status}\n`;
        });
        fs.writeFileSync('scan-results.txt', results);
        console.log('Results written to scan-results.txt');
    }
}

test();
