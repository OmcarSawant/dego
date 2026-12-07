/**
 * Message model
 */
class Message {
    constructor(data) {
        this.id = data.id;
        this.conversationId = data.conversation_id;
        this.senderId = data.sender_id;
        this.messageType = data.message_type;
        this.content = data.content;
        this.attachmentUrl = data.attachment_url;
        this.offerData = data.offer_data;
        this.readByRecipient = data.read_by_recipient;
        this.readAt = data.read_at;
        this.createdAt = data.created_at;
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return {
            id: this.id,
            conversationId: this.conversationId,
            senderId: this.senderId,
            messageType: this.messageType,
            content: this.content,
            attachmentUrl: this.attachmentUrl,
            offerData: this.offerData,
            readByRecipient: this.readByRecipient,
            readAt: this.readAt,
            createdAt: this.createdAt
        };
    }
}

export default Message;
