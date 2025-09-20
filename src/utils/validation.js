const validator = require("validator");
const bcrypt = require("bcrypt");

const validateSignUpData = (req) => {
    const { firstName, lastName, emailId, password} = req.body;

    if(!firstName || !lastName) {
        throw new Error("Please enter name");
    } else if(firstName.length<4 || firstName.length>50) {
        throw new Error("First Name should be between 4 and 50 characters long");
    } else if(lastName.length<4 || lastName.length>50) {
        throw new Error("Last Name should be between 4 and 50 characters long");
    } else if(!validator.isEmail(emailId)) {
        throw new Error("Please enter a valid email address");
    } else if(!validator.isStrongPassword(password)) {
        throw new Error("Please enter a strong password");
    }
};

const encryptPassword = async (password) => {
    // Encrypt the password using a suitable encryption algorithm
    const hashedPassword = await bcrypt.hash(password, 10);
    return hashedPassword;
}

const validateEditProfileData = (req) => {
    const allowedEditFields = ["firstName", "lastName", "emailId", "photoUrl", "age", "gender", "about", "skills"];
    const isEditAllowed = Object.keys(req.body).every(field => allowedEditFields.includes(field));
    validateEditProfileFields(Object.keys(req.body));
    Object.keys(req.body).every(field => {
        validateEditProfileFields(field);
    });
    return isEditAllowed;
}

const validateEditProfileFields = (field) => {
    switch (field) {
        case "firstName": if(field.length<4 || field.length>50) {
                            throw new Error("First Name should be between 4 and 50 characters long");
                        }
                        break;
        case "lastName":  if(field.length<4 || field.length>50) {
                            throw new Error("Last Name should be between 4 and 50 characters long");
                        }
                        break;
        case "emailId":   if(!validator.isEmail(field)) {
                            throw new Error("Please enter a valid email address");
                        }
        default:
                break;
    }
}

const passwordChangeValidation = async (req) => {
    const loggedInUser = req.user;
    const { newPassword, confirmPassword } = req.body;
    if(!newPassword || !confirmPassword) {
        throw new Error("Enter new password and confirm password.")
    } else if(newPassword !== confirmPassword) {
        throw new Error("New password and confirm password should be same.")
    } else if(!validator.isStrongPassword(newPassword)) {
        throw new Error("Please enter a strong password");
    }
    const checkCurrentPassword = await loggedInUser.validateUserPassword(newPassword);
    if(checkCurrentPassword) {
        throw new Error("Current password and new password cannot be same");
    }
}

module.exports = {
    validateSignUpData,
    encryptPassword,
    validateEditProfileData,
    passwordChangeValidation
}