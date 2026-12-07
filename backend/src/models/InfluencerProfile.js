/**
 * Influencer Profile model
 */
class InfluencerProfile {
    constructor(data) {
        this.id = data.id;
        this.userId = data.user_id;
        this.displayName = data.display_name;
        this.bio = data.bio;
        this.avatarUrl = data.avatar_url;
        this.coverImageUrl = data.cover_image_url;
        this.location = data.location;
        this.languages = data.languages;
        this.nicheTags = data.niche_tags;
        this.portfolioLinks = data.portfolio_links;
        this.totalFollowers = data.total_followers;
        this.avgEngagementRate = data.avg_engagement_rate;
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
            displayName: this.displayName,
            bio: this.bio,
            avatarUrl: this.avatarUrl,
            coverImageUrl: this.coverImageUrl,
            location: this.location,
            languages: this.languages,
            nicheTags: this.nicheTags,
            portfolioLinks: this.portfolioLinks,
            totalFollowers: this.totalFollowers,
            avgEngagementRate: this.avgEngagementRate,
            verificationStatus: this.verificationStatus,
            kycVerified: this.kycVerified,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

export default InfluencerProfile;
