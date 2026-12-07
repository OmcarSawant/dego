/**
 * Business Profile model
 */
class BusinessProfile {
    constructor(data) {
        this.id = data.id;
        this.userId = data.user_id;
        this.companyName = data.company_name;
        this.displayName = data.display_name;
        this.bio = data.bio;
        this.logoUrl = data.logo_url;
        this.coverImageUrl = data.cover_image_url;
        this.industry = data.industry;
        this.category = data.category;
        this.websiteUrl = data.website_url;
        this.location = data.location;
        this.companySize = data.company_size;
        this.verificationStatus = data.verification_status;
        this.kycSubmitted = data.kyc_submitted;
        this.kycVerified = data.kyc_verified;
        this.createdAt = data.created_at;
        this.updatedAt = data.updated_at;
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            companyName: this.companyName,
            displayName: this.displayName,
            bio: this.bio,
            logoUrl: this.logoUrl,
            coverImageUrl: this.coverImageUrl,
            industry: this.industry,
            category: this.category,
            websiteUrl: this.websiteUrl,
            location: this.location,
            companySize: this.companySize,
            verificationStatus: this.verificationStatus,
            kycVerified: this.kycVerified,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

export default BusinessProfile;
