const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema({
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: {
            values: ['ignored', 'interested', 'accepted', 'rejected'],
            message: `{VALUE} is not a correct status type.`
        }
    }
}, { timestamps: true }
);

connectionRequestSchema.index({ fromUser: 1, toUser: 1});

connectionRequestSchema.pre("save", function(next) {
    const connectionRequestSchema = this;
    if(connectionRequestSchema.fromUserId.equals(connectionRequestSchema.toUserId)) {
        throw new Error("Connection request failed.");
    }
    next();
})

module.exports = new mongoose.model("connectionRequest", connectionRequestSchema);