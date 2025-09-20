const express = require('express');

const requestsRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const connectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

requestsRouter.post("/request/send/:status/:userId", userAuth, async (req, res) => {
    try {
        const fromUserId = req.user._id;
        const toUserId = req.params.userId;
        const status = req.params.status;
        const allowedStatus = ['interested', 'ignored'];

        if(!allowedStatus.includes(status)) {
            throw new Error("Invalid status type.")
        }

        const newRequest = new connectionRequest({
            fromUserId,
            toUserId,
            status
        });

        if(fromUserId == toUserId) {
            throw new Error("Connection request failed");
        }

        const toUser = await User.findOne({ _id: toUserId });

        if(!toUser) {
            throw new Error("User id is not valid");
        }

        const existingConnectionRequest = await connectionRequest.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });

        if(existingConnectionRequest) {
            throw new Error("Connection request already exists");
        }

        const result = await newRequest.save();
        if(!result) {
            throw new Error("Request sending failed");
        }
        const message = status == 'interested' ? `Interested in ${toUser.firstName}` : `Ignored ${toUser.firstName}`
        res.json({ 
            message: message,
            data: result
        });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

requestsRouter.post("/request/review/:status/:requestId", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const { requestId, status } = req.params;
        const allowedStatus = ["accepted", "rejected"];

        if(!allowedStatus.includes(status)) {
            throw new Error("Invalid status type.");
        }

        const updateRequest = await connectionRequest.findOne({
            _id: requestId,
            toUserId: loggedInUser._id,
            status: "interested"
        });

        if(!updateRequest) {
            throw new Error("Connection request not found");
        }

        updateRequest.status = status;

        const result = await updateRequest.save();
        if(!result) {
            throw new Error("Request failed");
        }
        res.json({
            message: `Request ${status}`,
            data: result
        })
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
})

module.exports = requestsRouter;