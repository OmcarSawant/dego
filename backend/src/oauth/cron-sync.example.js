/**
 * Example Cron Job Setup using node-cron
 * Run this in your main server file or a dedicated worker process
 */

import cron from 'node-cron';
import { createClient } from '@supabase/supabase-js';
import syncService from './services/sync.service.js';

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runDailyMetricsSync() {
    console.log('[Cron] Starting Daily Metrics Sync...');

    // 1. Fetch all connected accounts
    // In a production system, you'd want to paginate or use a message queue for massive datasets
    const { data: accounts, error } = await supabase
        .from('influencer_platform_accounts')
        .select('user_id, platform');

    if (error) {
        console.error('[Cron] Failed to fetch connected accounts', error);
        return;
    }

    if (!accounts || accounts.length === 0) {
        console.log('[Cron] No connected accounts found.');
        return;
    }

    // 2. Iterate through and sync
    let successCount = 0;
    let failureCount = 0;

    for (const acc of accounts) {
        try {
            await syncService.syncMetrics(acc.user_id, acc.platform);
            successCount++;
        } catch (syncErr) {
            console.error(`[Cron] Sync failed for User ${acc.user_id} on ${acc.platform}`, syncErr);
            failureCount++;
        }
    }

    console.log(`[Cron] Daily sync complete. Success: ${successCount}, Failures: ${failureCount}`);
}

// Run every day at 00:00 (Midnight)
function startCronJobs() {
    cron.schedule('0 0 * * *', runDailyMetricsSync, {
        scheduled: true,
        timezone: "America/New_York" // adjust contextually
    });

    console.log('[Cron] Metrics sync scheduled.');
}

export { startCronJobs, runDailyMetricsSync };
