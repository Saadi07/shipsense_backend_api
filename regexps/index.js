module.exports = {
    phoneNumber: /^92\d{10}$/,

    emailRegex: {
        regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: "Invalid email format"
    },

    passwordRegex: {
        // Minimum 8 characters, at least one uppercase letter, one lowercase letter, one number and one special character
        regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        message: "Password must be at least 8 characters long, include uppercase, lowercase, number, and special character"
    }
};
