const express = require("express");
const authRouter = express.Router();

const { validateSignUpData, encryptPassword } = require("../utils/validation");
const User = require("../models/user");
const validator = require("validator");

authRouter.post("/signup", async (req, res) => {
	try {
		// Validate the data.
		validateSignUpData(req);

		const { firstName, lastName, emailId, password } = req.body;

		// Encrypt the password.
		const hashedPassword = await encryptPassword(password);

		const user = new User({
			firstName,
			lastName,
			emailId,
			password: hashedPassword,
		});

		// To login the user once he sign up.
		const savedUser = await user.save();
		const token = await user.getJWT();
		res.cookie("token", token, {
			expires: new Date(Date.now() + 1 * 3600000),
		});
		res.json({ message: "User saved successfully", data: savedUser });
	} catch (err) {
		res.status(400).json({ message: "ERROR: " + err.message });
	}
});

authRouter.post("/login", async (req, res) => {
	const { emailId, password } = req.body;

	try {
		if (!validator.isEmail(emailId)) {
			throw new Error("Please enter a valid email");
		}

		const user = await User.findOne({ emailId: emailId });
		if (user) {
			const isPasswordValid = await user.validateUserPassword(password);
			if (!isPasswordValid) {
				throw new Error("Invalid credentials");
			}
			const token = await user.getJWT();
			res.cookie("token", token, {
				expires: new Date(Date.now() + 1 * 3600000),
			});
			res.json({ data: user, message: "User logged in successfully" });
		} else {
			throw new Error("Invalid credentials");
		}
	} catch (err) {
		res.status(400).json({ message: "ERROR: " + err.message });
	}
});

authRouter.post("/logout", async (req, res) => {
	res.cookie("token", null, { expires: new Date(Date.now()) });
	res.json({ message: "Logged out successfully" });
});

module.exports = authRouter;
