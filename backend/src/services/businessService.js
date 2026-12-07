import businessRepository from '../repositories/businessRepository.js';
import userRepository from '../repositories/userRepository.js';
import collaborationRepository from '../repositories/collaborationRepository.js';
import settingsRepository from '../repositories/settingsRepository.js';
import logger from '../utils/logger.js';

class BusinessService {
    /**
     * Get business profile
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getProfile(userId) {
        try {
            const profile = await businessRepository.getProfile(userId);
            if (!profile) {
                // Return basic user info if profile incomplete
                const user = await userRepository.findById(userId);
                return {
                    userId: user.id,
                    email: user.email,
                    companyName: null,
                    isComplete: false
                };
            }
            return { ...profile, isComplete: true };
        } catch (error) {
            logger.error('Get business profile failed', error);
            throw error;
        }
    }

    /**
     * Create or update profile
     * @param {String} userId
     * @param {Object} profileData
     * @returns {Promise<Object>}
     */
    async updateProfile(userId, profileData) {
        try {
            // Only allow known DB columns to be updated
            const allowedFields = [
                'company_name', 'industry', 'website', 'description',
                'logo_url', 'cover_url', 'location', 'company_size', 'mission'
            ];
            const sanitized = {};
            for (const key of allowedFields) {
                if (profileData[key] !== undefined) {
                    sanitized[key] = profileData[key];
                }
            }

            if (Object.keys(sanitized).length === 0) {
                logger.warn('No valid fields to update', { userId });
                return await this.getProfile(userId);
            }

            const existing = await businessRepository.getProfile(userId);

            let result;
            if (existing) {
                result = await businessRepository.updateProfile(userId, sanitized);
            } else {
                result = await businessRepository.createProfile({
                    user_id: userId,
                    ...sanitized
                });
            }

            logger.info('Business profile updated', { userId });
            return result;
        } catch (error) {
            logger.error('Update business profile failed', error);
            throw error;
        }
    }

    /**
     * Add payment method
     * @param {String} userId
     * @param {Object} methodData
     * @returns {Promise<Object>}
     */
    async addPaymentMethod(userId, methodData) {
        try {
            // Ensure profile exists
            const profile = await this.getProfile(userId);
            if (!profile.isComplete) {
                throw new Error('Please complete your profile first');
            }

            const result = await businessRepository.addPaymentMethod({
                business_id: userId,
                ...methodData
            });

            // If this is the first payment method, make it default
            const methods = profile.payment_methods || [];
            if (methods.length === 0) {
                await businessRepository.setDefaultPaymentMethod(userId, result.id);
                result.is_default = true;
            }

            logger.info('Payment method added', { userId });
            return result;
        } catch (error) {
            logger.error('Add payment method failed', error);
            throw error;
        }
    }

    /**
     * Remove payment method
     * @param {String} userId
     * @param {String} methodId
     * @returns {Promise<Boolean>}
     */
    async removePaymentMethod(userId, methodId) {
        try {
            // Verify ownership
            const methods = await businessRepository.getProfile(userId);
            const method = methods.payment_methods?.find(m => m.id === methodId);

            if (!method) {
                throw new Error('Payment method not found or access denied');
            }

            // Verify no active collaborations exist before removing payment method
            // This is a safety check as active deals have funds tied to the business profile
            const activeCollabs = await collaborationRepository.findByBusiness(userId, ['active', 'submitted', 'revision']);

            if (activeCollabs && activeCollabs.length > 0) {
                throw new Error('Cannot remove payment methods while you have active collaborations');
            }

            await businessRepository.deletePaymentMethod(methodId);
            logger.info('Payment method removed', { userId, methodId });
            return true;
        } catch (error) {
            logger.error('Remove payment method failed', error);
            throw error;
        }
    }

    /**
     * Set default payment method
     * @param {String} userId 
     * @param {String} methodId 
     */
    async setDefaultPaymentMethod(userId, methodId) {
        try {
            await businessRepository.setDefaultPaymentMethod(userId, methodId);
            return true;
        } catch (error) {
            logger.error('Set default payment method failed', error);
            throw error;
        }
    }

    /**
     * Save/bookmark a creator
     */
    async saveCreator(businessId, creatorId) {
        try {
            const result = await businessRepository.saveCreator(businessId, creatorId);
            logger.info('Creator saved by business', { businessId, creatorId });
            return result;
        } catch (error) {
            logger.error('Save creator failed', error);
            throw error;
        }
    }

    /**
     * Get saved creators
     */
    async getSavedCreators(businessId) {
        try {
            return await businessRepository.getSavedCreators(businessId);
        } catch (error) {
            logger.error('Get saved creators failed', error);
            throw error;
        }
    }

    async getPaymentMethods(userId) {
        const profile = await businessRepository.getProfile(userId);
        return profile?.payment_methods || [];
    }

    async _getGeneralPrefs(userId) {
        const settings = await settingsRepository.findByUserId(userId);
        return settings?.general_preferences || {};
    }

    async _updateGeneralPrefs(userId, updater) {
        const current = await this._getGeneralPrefs(userId);
        const next = updater({ ...current });
        await settingsRepository.update(userId, { general_preferences: next });
        return next;
    }

    // =====================================================
    // CRM (Notes, Status, Rating per Creator)
    // =====================================================

    async getCrmCreators(businessId) {
        const [saved, collabs, prefs] = await Promise.all([
            businessRepository.getSavedCreators(businessId).catch(() => []),
            collaborationRepository.findByBusiness(businessId).catch(() => []),
            this._getGeneralPrefs(businessId)
        ]);

        const crmMeta = prefs.crm || {};
        const creatorMap = new Map();

        for (const item of saved || []) {
            const c = item.creator || item;
            const id = c.user_id || c.id || item.creator_id;
            if (!id) continue;
            creatorMap.set(id, {
                id,
                name: c.display_name || c.name || 'Creator',
                niche: c.niche || 'General',
                avatarUrl: c.avatar_url || null,
                totalSpend: 0,
                collaborationsCount: 0,
            });
        }

        for (const col of collabs || []) {
            const id = col.creator_id || col.creator?.user_id || col.creator?.id;
            if (!id) continue;
            const existing = creatorMap.get(id) || {
                id,
                name: col.creator?.display_name || col.creator?.name || 'Creator',
                niche: col.creator?.niche || 'General',
                avatarUrl: col.creator?.avatar_url || null,
                totalSpend: 0,
                collaborationsCount: 0,
            };
            existing.totalSpend += Number(col.agreed_budget || col.budget || 0);
            existing.collaborationsCount += 1;
            creatorMap.set(id, existing);
        }

        return Array.from(creatorMap.values()).map((c) => {
            const meta = crmMeta[c.id] || {};
            return {
                ...c,
                status: meta.status || (c.collaborationsCount > 0 ? 'Active' : 'Prospect'),
                notes: meta.notes || '',
                rating: meta.rating ?? null,
                lastContact: meta.lastContact || 'Never',
            };
        });
    }

    async updateCrmCreator(businessId, creatorId, updates) {
        const allowed = {};
        if (updates.notes !== undefined) allowed.notes = String(updates.notes);
        if (updates.status !== undefined) allowed.status = String(updates.status);
        if (updates.rating !== undefined) allowed.rating = updates.rating;
        allowed.lastContact = updates.lastContact || new Date().toISOString();

        const next = await this._updateGeneralPrefs(businessId, (prefs) => {
            const crm = { ...(prefs.crm || {}) };
            crm[creatorId] = { ...(crm[creatorId] || {}), ...allowed };
            return { ...prefs, crm };
        });

        return { creatorId, ...next.crm[creatorId] };
    }

    // =====================================================
    // TEAM MANAGEMENT
    // =====================================================

    async getTeam(businessId) {
        const prefs = await this._getGeneralPrefs(businessId);
        const team = prefs.team || { members: [], auditLogs: [] };
        return {
            members: team.members || [],
            auditLogs: team.auditLogs || [],
        };
    }

    async inviteTeamMember(businessId, actorName, email, role = 'Viewer') {
        const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const newMember = {
            id: Date.now(),
            name,
            email,
            role,
            status: 'Pending',
            lastActive: 'Never',
        };
        const logEntry = {
            id: Date.now() + 1,
            user: actorName || 'Admin',
            action: `Invited ${name} (${email}) as ${role}`,
            time: new Date().toISOString(),
            type: 'invite',
        };

        await this._updateGeneralPrefs(businessId, (prefs) => {
            const team = prefs.team || { members: [], auditLogs: [] };
            return {
                ...prefs,
                team: {
                    members: [...(team.members || []), newMember],
                    auditLogs: [logEntry, ...(team.auditLogs || [])].slice(0, 50),
                },
            };
        });

        return newMember;
    }

    async updateTeamMemberRole(businessId, actorName, memberId, role) {
        let updatedMember = null;
        await this._updateGeneralPrefs(businessId, (prefs) => {
            const team = prefs.team || { members: [], auditLogs: [] };
            const members = (team.members || []).map((m) => {
                if (String(m.id) === String(memberId)) {
                    updatedMember = { ...m, role };
                    return updatedMember;
                }
                return m;
            });
            const auditLogs = updatedMember
                ? [{
                    id: Date.now(),
                    user: actorName || 'Admin',
                    action: `Changed ${updatedMember.name}'s role to ${role}`,
                    time: new Date().toISOString(),
                    type: 'role_change',
                }, ...(team.auditLogs || [])].slice(0, 50)
                : team.auditLogs || [];
            return { ...prefs, team: { members, auditLogs } };
        });

        if (!updatedMember) throw new Error('Team member not found');
        return updatedMember;
    }

    async removeTeamMember(businessId, actorName, memberId) {
        let removed = null;
        await this._updateGeneralPrefs(businessId, (prefs) => {
            const team = prefs.team || { members: [], auditLogs: [] };
            const members = (team.members || []).filter((m) => {
                if (String(m.id) === String(memberId)) {
                    removed = m;
                    return false;
                }
                return true;
            });
            const auditLogs = removed
                ? [{
                    id: Date.now(),
                    user: actorName || 'Admin',
                    action: `Removed ${removed.name} from team`,
                    time: new Date().toISOString(),
                    type: 'remove',
                }, ...(team.auditLogs || [])].slice(0, 50)
                : team.auditLogs || [];
            return { ...prefs, team: { members, auditLogs } };
        });

        if (!removed) throw new Error('Team member not found');
        return true;
    }

    // =====================================================
    // WORKFLOWS
    // =====================================================

    async getWorkflows(businessId) {
        const prefs = await this._getGeneralPrefs(businessId);
        const wf = prefs.workflows || { items: [], logs: [] };
        return {
            workflows: wf.items || [],
            logs: wf.logs || [],
        };
    }

    async createWorkflow(businessId, { name, trigger, action }) {
        const now = Date.now();
        const newWorkflow = {
            id: now,
            name,
            trigger,
            action,
            status: 'draft',
            executedToday: 0,
            steps: [
                { id: `s-t-${now}`, label: trigger, type: 'trigger', status: 'pending', detail: `Fires when: ${trigger}` },
                { id: `s-a-${now}`, label: action, type: 'action', status: 'pending', detail: `Executes: ${action}` },
            ],
        };

        await this._updateGeneralPrefs(businessId, (prefs) => {
            const wf = prefs.workflows || { items: [], logs: [] };
            return {
                ...prefs,
                workflows: {
                    items: [newWorkflow, ...(wf.items || [])],
                    logs: wf.logs || [],
                },
            };
        });

        return newWorkflow;
    }

    async toggleWorkflow(businessId, workflowId) {
        let toggled = null;
        await this._updateGeneralPrefs(businessId, (prefs) => {
            const wf = prefs.workflows || { items: [], logs: [] };
            const items = (wf.items || []).map((w) => {
                if (String(w.id) === String(workflowId)) {
                    toggled = { ...w, status: w.status === 'active' ? 'paused' : 'active' };
                    return toggled;
                }
                return w;
            });
            return { ...prefs, workflows: { items, logs: wf.logs || [] } };
        });
        if (!toggled) throw new Error('Workflow not found');
        return toggled;
    }

    async deleteWorkflow(businessId, workflowId) {
        await this._updateGeneralPrefs(businessId, (prefs) => {
            const wf = prefs.workflows || { items: [], logs: [] };
            return {
                ...prefs,
                workflows: {
                    items: (wf.items || []).filter((w) => String(w.id) !== String(workflowId)),
                    logs: wf.logs || [],
                },
            };
        });
        return true;
    }

    async runWorkflow(businessId, workflowId) {
        let ran = null;
        let logEntry = null;
        await this._updateGeneralPrefs(businessId, (prefs) => {
            const wf = prefs.workflows || { items: [], logs: [] };
            const items = (wf.items || []).map((w) => {
                if (String(w.id) === String(workflowId)) {
                    ran = {
                        ...w,
                        executedToday: (w.executedToday || 0) + 1,
                        lastRunAt: new Date().toISOString(),
                        steps: (w.steps || []).map((s) => ({ ...s, status: 'done' })),
                    };
                    logEntry = {
                        id: Date.now(),
                        workflowName: w.name,
                        time: new Date().toISOString(),
                        result: 'success',
                    };
                    return ran;
                }
                return w;
            });
            return {
                ...prefs,
                workflows: {
                    items,
                    logs: logEntry ? [logEntry, ...(wf.logs || [])].slice(0, 50) : wf.logs || [],
                },
            };
        });
        if (!ran) throw new Error('Workflow not found');
        return { workflow: ran, log: logEntry };
    }
}

export default new BusinessService();
