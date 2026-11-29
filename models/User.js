const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // Notice that don't need to define id. Mongoose automatically creates _id: ObjectId(...)
    name: {
      type: String,
      required: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      maxlength: 100,
    },

    password: {
      type: String,
      required: true,
    },

    bio: {
      type: String,
      maxlength: 500,
    },

    created_at: {
      type: Date,
      default: Date.now,
    },
  }
);

module.exports = mongoose.model("User", userSchema);
