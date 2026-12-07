import collaborationRepository from '../repositories/collaborationRepository.js';
import contractRepository from '../repositories/contractRepository.js';
import logger from '../utils/logger.js';

class CollaborationService {
    /**
     * Get active collaborations for a creator
     */
    async getActiveCollaborations(creatorId) {
        try {
            return await collaborationRepository.findByCreator(creatorId, ['active', 'submitted', 'revision']);
        } catch (error) {
            logger.error('Get active collaborations failed', error);
            throw error;
        }
    }

    /**
     * Get collaborations for a business
     */
    async getBusinessCollaborations(businessId) {
        try {
            return await collaborationRepository.findByBusiness(businessId);
        } catch (error) {
            logger.error('Get business collaborations failed', error);
            throw error;
        }
    }

    /**
     * Get completed collaborations for a creator
     */
    async getCompletedCollaborations(creatorId) {
        try {
            return await collaborationRepository.findByCreator(creatorId, 'completed');
        } catch (error) {
            logger.error('Get completed collaborations failed', error);
            throw error;
        }
    }

    /**
     * Submit content for a collaboration
     */
    async submitContent(creatorId, collaborationId, contentUrl) {
        try {
            // Verify ownership (could also be done in repo)
            return await collaborationRepository.updateStatus(collaborationId, 'submitted', {
                deliverable_url: contentUrl
            });
        } catch (error) {
            logger.error('Submit content failed', error);
            throw error;
        }
    }

    /**
     * Mark collaboration as complete
     */
    async markComplete(creatorId, collaborationId) {
        try {
            return await collaborationRepository.updateStatus(collaborationId, 'completed');
        } catch (error) {
            logger.error('Mark complete failed', error);
            throw error;
        }
    }

    /**
     * Get creator contracts
     */
    async getContracts(creatorId) {
        try {
            return await collaborationRepository.getContracts(creatorId);
        } catch (error) {
            logger.error('Get contracts failed', error);
            throw error;
        }
    }

    /**
     * Generate a new contract
     */
    async generateContract(collaborationId, terms) {
        try {
            const result = await contractRepository.create({
                collaboration_id: collaborationId,
                terms,
                status: 'pending'
            });
            logger.info('Contract generated', { contractId: result.id, collaborationId });
            return result;
        } catch (error) {
            logger.error('Generate contract failed', error);
            throw error;
        }
    }

    /**
     * Sign a contract
     */
    async signContract(contractId, signedBy) {
        try {
            const updates = {};
            if (signedBy === 'business') updates.signed_by_business = true;
            if (signedBy === 'creator') updates.signed_by_creator = true;

            const contract = await contractRepository.findById(contractId);
            if (!contract) throw new Error('Contract not found');

            const result = await contractRepository.update(contractId, updates);

            // If both signed, move to 'signed' status
            if ((result.signed_by_business && contract.signed_by_creator) ||
                (result.signed_by_creator && contract.signed_by_business) ||
                (result.signed_by_business && result.signed_by_creator)) {
                await contractRepository.update(contractId, { status: 'signed' });
            }

            logger.info('Contract signed', { contractId, signedBy });
            return result;
        } catch (error) {
            logger.error('Sign contract failed', error);
            throw error;
        }
    }

    /**
     * Terminate a contract
     */
    async terminateContract(contractId, reason) {
        try {
            const result = await contractRepository.update(contractId, {
                status: 'terminated',
                termination_reason: reason // Assuming we add this or just log it
            });
            logger.info('Contract terminated', { contractId, reason });
            return result;
        } catch (error) {
            logger.error('Terminate contract failed', error);
            throw error;
        }
    }

    /**
     * Cancel a collaboration
     */
    async cancelCollaboration(collaborationId) {
        try {
            const result = await collaborationRepository.updateStatus(collaborationId, 'cancelled');
            logger.info('Collaboration cancelled', { collaborationId });
            return result;
        } catch (error) {
            logger.error('Cancel collaboration failed', error);
            throw error;
        }
    }

    /**
     * Get contract details
     */
    async getContract(contractId) {
        try {
            return await contractRepository.findById(contractId);
        } catch (error) {
            logger.error('Get contract failed', error);
            throw error;
        }
    }

    /**
     * Get templates
     */
    async getContractTemplates() {
        try {
            return await contractRepository.getTemplates();
        } catch (error) {
            logger.error('Get templates failed', error);
            throw error;
        }
    }
}

export default new CollaborationService();
