const express = require('express');

const userRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const User = require("../models/user");
const connectionRequest = require("../models/connectionRequest");
const USER_SAFE_DATA = ["firstName", "lastName", "photoUrl", "gender", "age", "about", "skills"];

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;

        const requests = await connectionRequest.find({
            toUserId: loggedInUser._id,
            status: "interested"
        }).populate(
            "fromUserId",
            USER_SAFE_DATA
        );

        if(!requests) {
            throw new Error("No requests found.")
        }
        res.json({
            message: "Requests fetch successfull.",
            data: requests
        });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;

        const connections = await connectionRequest.find({
            $and: [
                { $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }] },
                { status: "accepted" }
            ],
        }).populate(
            "fromUserId",
            USER_SAFE_DATA
        ).populate(
            "toUserId",
            USER_SAFE_DATA
        );

        const data = connections.map((row) => {
            if(row.fromUserId._id.toString() === loggedInUser._id.toString()) {
                return row.toUserId;
            }
            return row.fromUserId;
        })

        res.json({
            message: "Connections fetch successfull.",
            data: data
        });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

userRouter.get("/feed", userAuth, async (req, res) => {
    try {
        /* User should see all the card except
        0. His own card.
        1. His connections.
        2. Ignored people.
        3. Already connection sent and received.
        */

        const loggedInUser = req.user;

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) && parseInt(req.query.limit) <= 10 ? parseInt(req.query.limit) : 10;
        const skip = (page-1)*limit;

        const sentAndReceivedRequests = await connectionRequest.find({
            $or: [
                { fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }
            ]
        }).select("fromUserId toUserId");

        const hideFromFeed = new Set();

        sentAndReceivedRequests.forEach(req => {
            hideFromFeed.add(req.fromUserId.toString());
            hideFromFeed.add(req.toUserId.toString());
        });

        const feedUsers = await User.find(
            { _id: { $nin: [...hideFromFeed] } },
            USER_SAFE_DATA
        ).skip(skip).limit(limit);

        res.json({
            message: "Fetched feed users.",
            data: feedUsers
        });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
})

module.exports = userRouter;