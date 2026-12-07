import campaignRepository from './src/repositories/campaignRepository.js';
import dotenv from 'dotenv';
dotenv.config();

async function checkCampaign() {
    const id = '9b1ac635-5bd6-496e-b91d-dd76dbbe77c6';
    console.log('Checking campaign:', id);
    try {
        const campaign = await campaignRepository.findById(id);
        if (!campaign) {
            console.log('Campaign not found');
            return;
        }
        console.log('Campaign status:', campaign.status);
        console.log('Campaign details:', JSON.stringify(campaign, null, 2));
    } catch (error) {
        console.error('Error fetching campaign:', error);
    }
}

checkCampaign();
