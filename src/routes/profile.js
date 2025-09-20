const express = require('express');

const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData, encryptPassword, passwordChangeValidation } = require("../utils/validation")
const User = require("../models/user")

profileRouter.get("/profile/view", userAuth, async function(req, res) {
    try {
        const user = req.user;

        if(!user) {
            throw new Error("User not found");
        }
    
        res.json({ data: user });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

profileRouter.patch("/profile/edit", userAuth, async function(req, res) {
    try {
        // TODO : To add validator functions.
        const isEditAllowed = validateEditProfileData(req);

        if(!isEditAllowed) {
            throw new Error("Couldn't update user details.");
        }
        const loggedInUser = req.user;

        Object.keys(req.body).forEach(key => loggedInUser[key] = req.body[key]);

        const result = await loggedInUser.save();
        if(result) {
            res.status(200).json({
                message: `${loggedInUser.firstName}, your profile has been updated successfully`,
                data: loggedInUser
            });
        } else {
            throw new Error("Couldn't update user details.")
        }
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
    try {
        await passwordChangeValidation(req);
        const loggedInUser = req.user;
        const { newPassword } = req.body;
        const newPasswordHash = await encryptPassword(newPassword);
        loggedInUser['password'] = newPasswordHash;
        const result = await loggedInUser.save();
        if(!result) {
            throw new Error("Password updation failed.");
        }
        res.cookie("token", null, { expires: new Date(Date.now()) })
        res.json({ message: "Password updated successfully" });
    } catch (err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
});

module.exports = profileRouter;