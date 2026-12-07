/**
 * Campaign model helper
 */
class Campaign {
    constructor(data) {
        this.id = data.id;
        this.businessId = data.business_id;
        this.title = data.title;
        this.description = data.description;
        this.niche = data.niche;
        this.budgetMin = data.budget_min;
        this.budgetMax = data.budget_max;
        this.deliverables = data.deliverables || [];
        this.status = data.status;
        this.createdAt = data.created_at;
        this.updatedAt = data.updated_at;
    }

    /**
     * Map model to DB record
     */
    toRecord() {
        return {
            business_id: this.businessId,
            title: this.title,
            description: this.description,
            niche: this.niche,
            budget_min: this.budgetMin,
            budget_max: this.budgetMax,
            deliverables: this.deliverables,
            status: this.status
        };
    }
}

export default Campaign;
