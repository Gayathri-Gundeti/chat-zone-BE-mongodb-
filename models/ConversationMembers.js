const mongoose = require("mongoose");

const conversationMemberSchema = new mongoose.Schema({
    conversation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true
    },

    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    role: {
        type: String,
        enum: ["admin", "member"],
        default: "member"
    },

    joined_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model(
    "ConversationMember",
    conversationMemberSchema
);