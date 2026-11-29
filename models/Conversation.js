// const mongoose = require("mongoose");

// const conversationSchema = new mongoose.Schema({
//     members: [
//         {
//             type: mongoose.Schema.Types.ObjectId,
//             ref: "User",
//             required: true
//         }
//     ],

//     created_at: {
//         type: Date,
//         default: Date.now
//     }
// });

// module.exports = mongoose.model("Conversation", conversationSchema);

const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ["private", "group"],
        required: true
    },

    group_name: {
        type: String,
        maxlength: 100
    },

    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    created_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Conversation", conversationSchema);