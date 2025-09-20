const JWT = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
    try{
        if(!req.cookies) {
            return res.status(401).send("Please login first");
        }

        const { token } = req.cookies;

        if(!token || token == null) {
            return res.status(401).send("Please login first");
        }
        const decodedObj = await JWT.verify(token, "DEV@Tinder$790");
        const { _id } = decodedObj;
        const user = await User.findById(_id);
        if(!user) {
            throw new Error("User not found");
        }
        req.user = user;
        next();
    } catch(err) {
        res.status(400).json({ message: "ERROR: " + err.message });
    }
}

module.exports = { userAuth };