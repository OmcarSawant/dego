import campaignRepository from '../repositories/campaignRepository.js';
import collaborationRepository from '../repositories/collaborationRepository.js';
import businessRepository from '../repositories/businessRepository.js';
import userRepository from '../repositories/userRepository.js';
import chatService from './chatService.js';
import logger from '../utils/logger.js';

class CampaignService {
    /**
     * Create a new campaign
     * @param {String} businessId
     * @param {Object} campaignData
     * @returns {Promise<Object>}
     */
    async createCampaign(businessId, campaignData) {
        try {
            // Ensure business profile exists (FK requirement)
            let profile = await businessRepository.getProfile(businessId);
            if (!profile) {
                logger.info('Creating missing business profile for user', { businessId });
                const user = await userRepository.findById(businessId);
                await businessRepository.createProfile({
                    user_id: businessId,
                    company_name: user?.email?.split('@')[0] || 'My Business',
                    industry: 'Other'
                });
            }

            const result = await campaignRepository.create({
                business_id: businessId,
                title: campaignData.title,
                description: campaignData.description,
                budget_min: campaignData.budgetMin,
                budget_max: campaignData.budgetMax,
                niche: campaignData.niche,
                deliverables: campaignData.deliverables,
                status: 'live' // Published directly for now
            });
            logger.info('Campaign created', { businessId, campaignId: result.id });
            return result;
        } catch (error) {
            logger.error('Create campaign failed', error);
            throw error;
        }
    }

    /**
     * Update an existing campaign
     * @param {String} businessId
     * @param {String} campaignId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateCampaign(businessId, campaignId, updates) {
        try {
            // Verify ownership
            const campaign = await campaignRepository.findById(campaignId);
            if (!campaign || campaign.business_id !== businessId) {
                throw new Error('Campaign not found or access denied');
            }

            const result = await campaignRepository.update(campaignId, updates);
            logger.info('Campaign updated', { campaignId });
            return result;
        } catch (error) {
            logger.error('Update campaign failed', error);
            throw error;
        }
    }

    /**
     * Delete a campaign
     * @param {String} businessId
     * @param {String} campaignId
     */
    async deleteCampaign(businessId, campaignId) {
        try {
            // Verify ownership
            const campaign = await campaignRepository.findById(campaignId);
            if (!campaign || campaign.business_id !== businessId) {
                throw new Error('Campaign not found or access denied');
            }

            await campaignRepository.delete(campaignId);
            logger.info('Campaign deleted', { campaignId });
            return true;
        } catch (error) {
            logger.error('Delete campaign failed', error);
            throw error;
        }
    }

    /**
     * Get campaign details
     * @param {String} id
     * @returns {Promise<Object>}
     */
    async getCampaign(id) {
        try {
            const campaign = await campaignRepository.findById(id);
            if (!campaign) throw new Error('Campaign not found');
            return campaign;
        } catch (error) {
            // Log error
            console.error('[GlobalErrorHandler] Error caught:', error); // Changed 'err' to 'error'
            console.error('[GlobalErrorHandler] Error type:', typeof error);
            console.error('[GlobalErrorHandler] Error properties:', Object.keys(error || {}));

            logger.error('Get campaign failed', error); // Kept original logger.error
            throw error; // Kept original throw
        }
    }

    /**
     * Get all campaigns for a business
     * @param {String} businessId
     * @returns {Promise<Array>}
     */
    async getBusinessCampaigns(businessId) {
        try {
            const campaigns = await campaignRepository.findByBusinessId(businessId);
            return campaigns;
        } catch (error) {
            logger.error('Get business campaigns failed', error);
            throw error;
        }
    }

    /**
     * Search campaigns (Discover for creators)
     * @param {Object} filters
     * @returns {Promise<Array>}
     */
    async searchCampaigns(filters) {
        try {
            return await campaignRepository.search(filters);
        } catch (error) {
            logger.error('Search campaigns failed', error);
            throw error;
        }
    }

    /**
     * Apply to a campaign
     * @param {String} creatorId
     * @param {String} campaignId
     * @param {Object} applicationData
     * @returns {Promise<Object>}
     */
    async applyToCampaign(creatorId, campaignId, applicationData = {}) {
        try {
            // Verify campaign exists and is live
            const campaign = await campaignRepository.findById(campaignId);

            if (!campaign) {
                const err = new Error('Campaign not found');
                err.statusCode = 404;
                throw err;
            }

            logger.info('Campaign status check', { campaignId, status: campaign.status });

            if (campaign.status !== 'live') {
                let message;
                switch (campaign.status) {
                    case 'completed':
                        message = 'This campaign has expired and is no longer accepting applications';
                        break;
                    case 'paused':
                        message = 'This campaign is temporarily paused';
                        break;
                    case 'draft':
                        message = 'This campaign has not been published yet';
                        break;
                    case 'active':
                        // 'active' might be a valid status — treat it like 'live'
                        break;
                    default:
                        message = `This campaign is not accepting applications (status: ${campaign.status})`;
                }
                if (message) {
                    const err = new Error(message);
                    err.statusCode = 400;
                    throw err;
                }
            }

            const result = await campaignRepository.apply({
                creator_id: creatorId,
                campaign_id: campaignId,
                ...applicationData,
                status: 'applied'
            });

            // Trigger chat card
            try {
                const thread = await chatService.startConversation(creatorId, campaign.business_id, campaignId, 'creator');
                const cardData = JSON.stringify({
                    type: 'APPLICATION',
                    campaignId,
                    applicationId: result.id,
                    title: campaign.title,
                    budget: campaign.budget_min
                });
                await chatService.sendMessage(thread.id, creatorId, `SYSTEM_CARD:${cardData}`);
            } catch (chatError) {
                logger.error('Failed to send chat application card', chatError);
            }

            logger.info('Creator applied to campaign', { creatorId, campaignId });
            return result;
        } catch (error) {
            logger.error('Campaign application failed', error);
            throw error;
        }
    }

    /**
     * Invite a creator to a campaign
     * @param {String} businessId
     * @param {String} campaignId
     * @param {String} creatorId
     */
    async inviteCreator(businessId, campaignId, creatorId) {
        console.log('[CampaignService] inviteCreator called:', { businessId, campaignId, creatorId });
        try {
            // Verify campaign ownership
            const campaign = await campaignRepository.findById(campaignId);
            console.log('[CampaignService] Campaign found:', campaign ? campaign.id : 'null');

            if (!campaign || campaign.business_id !== businessId) {
                console.log('[CampaignService] Access denied or not found');
                throw new Error('Campaign not found or access denied');
            }

            const result = await campaignRepository.apply({
                creator_id: creatorId,
                campaign_id: campaignId,
                status: 'invited'
            });

            // Trigger chat card
            try {
                console.log('[CampaignService] Triggering chat card...');
                const thread = await chatService.startConversation(creatorId, businessId, campaignId, 'business');
                console.log('[CampaignService] Thread started:', thread?.id);

                const cardData = JSON.stringify({
                    type: 'INVITE',
                    campaignId,
                    applicationId: result.id,
                    title: campaign.title,
                    budget: campaign.budget_min
                });
                await chatService.sendMessage(thread.id, businessId, `SYSTEM_CARD:${cardData}`);
                console.log('[CampaignService] Chat card sent successfully');
            } catch (chatError) {
                console.error('[CampaignService] Failed to send chat invite card:', chatError);
                logger.error('Failed to send chat invite card', chatError);
            }

            logger.info('Creator invited to campaign', { businessId, campaignId, creatorId });
            return { ...result };
        } catch (error) {
            console.error('[CampaignService] inviteCreator main error:', error);
            logger.error('Invite creator failed', error);
            throw error;
        }
    }

    /**
     * Manage application status (Accept/Reject)
     * @param {String} businessId
     * @param {String} applicationId
     * @param {String} status
     * @returns {Promise<Object>}
     */
    async manageApplication(businessId, applicationId, status) {
        console.log('[CampaignService] manageApplication called:', { businessId, applicationId, status });
        try {
            // Verify ownership
            const application = await campaignRepository.findApplicationById(applicationId);
            if (!application || String(application.campaign.business_id) !== String(businessId)) {
                console.log('[CampaignService] Permission denied or not found');
                throw new Error('Application not found or access denied');
            }

            const result = await campaignRepository.updateApplicationStatus(applicationId, status);

            // If accepted, create a collaboration
            if (status === 'accepted') {
                console.log('[CampaignService] Application accepted, creating collaboration...');
                try {
                    const collaboration = await collaborationRepository.create({
                        campaign_id: application.campaign_id,
                        creator_id: application.creator_id,
                        business_id: businessId,
                        status: 'active',
                        agreed_amount: application.bid_amount || application.campaign.budget_min
                    });
                    console.log('[CampaignService] Collaboration created:', collaboration.id);
                } catch (collabError) {
                    console.error('[CampaignService] Failed to create collaboration:', collabError);
                    // We don't necessarily want to fail the whole status update if collab creation fails,
                    // but it's a critical error.
                }
            }

            logger.info('Application status updated', { applicationId, status });
            return result;
        } catch (error) {
            console.error('[CampaignService] manageApplication error:', error);
            logger.error('Manage application failed', error);
            throw error;
        }
    }

    /**
     * Get applications for a specific campaign
     * @param {String} businessId
     * @param {String} campaignId
     * @param {String} status - Optional status filter
     * @returns {Promise<Array>}
     */
    async getCampaignApplications(businessId, campaignId, status = null) {
        try {
            // Verify ownership
            const campaign = await campaignRepository.findById(campaignId);
            if (!campaign || campaign.business_id !== businessId) {
                throw new Error('Campaign not found or access denied');
            }

            const applications = await campaignRepository.getApplicationsByCampaign(campaignId);

            if (status) {
                return applications.filter(app => app.status === status);
            }

            return applications;
        } catch (error) {
            logger.error('Get campaign applications failed', error);
            throw error;
        }
    }

    /**
     * Add a deliverable requirement to a campaign
     * @param {String} businessId
     * @param {String} campaignId
     * @param {Object} deliverableData
     * @returns {Promise<Object>}
     */
    async addDeliverable(businessId, campaignId, deliverableData) {
        try {
            // Verify ownership
            const campaign = await campaignRepository.findById(campaignId);
            if (!campaign || campaign.business_id !== businessId) {
                throw new Error('Campaign not found or access denied');
            }

            // Logic to add deliverable (likely a separate table or JSONB field)
            // For now, let's assume it's an update to the campaign's deliverables JSONB
            const currentDeliverables = campaign.deliverables || [];
            const result = await campaignRepository.update(campaignId, {
                deliverables: [...currentDeliverables, deliverableData]
            });

            logger.info('Deliverable added to campaign', { campaignId });
            return result;
        } catch (error) {
            logger.error('Add deliverable failed', error);
            throw error;
        }
    }

    /**
     * Save campaign for creator
     */
    async saveCampaign(creatorId, campaignId) {
        try {
            return await campaignRepository.saveCampaign(creatorId, campaignId);
        } catch (error) {
            logger.error('Save campaign failed', error);
            throw error;
        }
    }

    /**
     * Hide campaign for creator
     */
    async hideCampaign(creatorId, campaignId) {
        try {
            return await campaignRepository.hideCampaign(creatorId, campaignId);
        } catch (error) {
            logger.error('Hide campaign failed', error);
            throw error;
        }
    }

    /**
     * Get applications for a creator
     */
    async getCreatorApplications(creatorId) {
        try {
            return await campaignRepository.getApplicationsByCreator(creatorId);
        } catch (error) {
            logger.error('Get creator applications failed', error);
            throw error;
        }
    }

    /**
     * Reject a campaign invitation
     */
    async rejectInvitation(creatorId, campaignId) {
        console.log('[CampaignService] rejectInvitation called:', { creatorId, campaignId });
        try {
            const applications = await campaignRepository.getApplicationsByCreator(creatorId);
            const application = applications.find(app => String(app.campaign_id) === String(campaignId) && app.status === 'invited');
            if (!application) {
                console.log('[CampaignService] Invite not found for rejection');
                throw new Error('Invitation not found');
            }

            const result = await campaignRepository.updateApplicationStatus(application.id, 'rejected');
            console.log('[CampaignService] Invitation rejected successfully');
            return result;
        } catch (error) {
            console.error('[CampaignService] rejectInvitation error:', error);
            logger.error('Reject invitation failed', error);
            throw error;
        }
    }

    /**
     * Accept a campaign invitation (and create collaboration)
     */
    async acceptInvitation(creatorId, campaignId) {
        console.log('[CampaignService] acceptInvitation called:', { creatorId, campaignId });
        try {
            const applications = await campaignRepository.getApplicationsByCreator(creatorId);
            const application = applications.find(app => String(app.campaign_id) === String(campaignId) && app.status === 'invited');

            if (!application) {
                console.log('[CampaignService] Invite not found for acceptance');
                throw new Error('Invitation not found');
            }

            console.log('[CampaignService] Updating application status to accepted...');
            // Update application status
            await campaignRepository.updateApplicationStatus(application.id, 'accepted');

            console.log('[CampaignService] Creating collaboration record...');
            // Create collaboration record
            const collaboration = await collaborationRepository.create({
                campaign_id: campaignId,
                creator_id: creatorId,
                business_id: application.campaign.business_id,
                status: 'active',
                agreed_amount: application.bid_amount || application.campaign.budget_min
            });

            console.log('[CampaignService] Collaboration created successfully:', collaboration.id);
            logger.info('Invitation accepted and collaboration created', { creatorId, campaignId, collaborationId: collaboration.id });
            return collaboration;
        } catch (error) {
            console.error('[CampaignService] acceptInvitation error:', error);
            logger.error('Accept invitation failed', error);
            throw error;
        }
    }

    /**
     * Get statuses for a list of applications
     */
    async getApplicationStatuses(applicationIds) {
        try {
            return await campaignRepository.findApplicationsByIds(applicationIds);
        } catch (error) {
            logger.error('Get application statuses failed', error);
            throw error;
        }
    }
}

export default new CampaignService();
