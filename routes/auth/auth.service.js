const bcrypt = require("bcryptjs");
const jwtService = require("../../helpers/jwt.helper");
const emailService = require("../../helpers/email.helper");
const ServiceHelpers = require("../../helpers/service.helper");
const logger = require("../../logger");
const { status } = require("http-status");
const ApiError = require("../../errors");
const { PASSWORD_HASH_SALT_ROUNDS, RESET_REDIRECT_URL } = process.env;
const { User } = require("../../models/");

class AuthService {
    async getUserById(userId) {
        return ServiceHelpers.findByIdOrThrow(
            User,
            userId,
            "User"
        );
    }

    async getUserByEmail(email) {
        return ServiceHelpers.findByFilterOrThrow(
            User,
            { email },
            "User"
        );
    }

    async findUserByFilter(filterCriteria) {
        return ServiceHelpers.findByFilterOrThrow(
            User,
            filterCriteria,
            "User"
        );
    }

    async generatePasswordHash(password) {
        return bcrypt.hash(password, parseInt(PASSWORD_HASH_SALT_ROUNDS));
    }

    async comparePasswordHash(plainTextPassword, hashedPassword) {
        return bcrypt.compare(plainTextPassword, hashedPassword);
    }

    async login(payload) {
        const { email, password } = payload;

        const user = await User.query()
            .where({ email: email.toLowerCase() })
            .first();

        if (!user) {
            throw new ApiError(status.BAD_REQUEST, "Invalid email or password.");
        }

        const isPasswordValid = await this.comparePasswordHash(password, user.password);
        if (!isPasswordValid) {
            throw new ApiError(status.BAD_REQUEST, "Invalid email or password.");
        }

        if (user.active !== 1) {
            throw new ApiError(status.FORBIDDEN, "Your account is disabled.");
        }

        if (user.blocked === 1) {
            throw new ApiError(status.FORBIDDEN, "Your account is blocked.");
        }

        return ServiceHelpers.sanitizeUser(user);
    }

    async register(payload) {
        const { email, password, ...userData } = payload;
        const normalizedEmail = email.toLowerCase();

        const emailExists = await ServiceHelpers.isEmailInUse(User, normalizedEmail);
        if (emailExists) {
            throw new ApiError(status.BAD_REQUEST, "Email already exists.");
        }

        const hashedPassword = await this.generatePasswordHash(password);

        const newUserData = {
            ...userData,
            email: normalizedEmail,
            password: hashedPassword
        };

        logger.info(newUserData, "New user registration");
        const createdUser = await User.query().insert(newUserData);

        return ServiceHelpers.sanitizeUser(createdUser);
    }

    async initiatePasswordReset(payload) {
        const { email } = payload;
        const normalizedEmail = email.toLowerCase();

        const user = await ServiceHelpers.findByFilterOrThrow(
            User,
            { email: normalizedEmail },
            "User"
        );

        const resetToken = jwtService.genResetToken({
            id: user.id,
            email: user.email,
            role: user.roleId
        });

        const resetUrl = `${RESET_REDIRECT_URL}/${resetToken}`;

        const emailOptions = {
            recipient: normalizedEmail,
            subject: "Password Reset Request",
            text: `Your password reset token is ${resetToken}`
        };

        await emailService.sendEmail(emailOptions);

        return { message: "Password reset email sent successfully" };
    }

    async validateResetToken(payload) {
        const { email, token } = payload;
        const normalizedEmail = email.toLowerCase();

        logger.info("Validating reset token for email:", normalizedEmail, token);

        const user = await ServiceHelpers.findByFilterOrThrow(
            User,
            { email: normalizedEmail },
            "User"
        );

        if (user.resetPasswordOtp !== token) {
            throw new ApiError(status.BAD_REQUEST, "Invalid reset token.");
        }

        return { isValid: true, message: "Reset token is valid" };
    }

    async completePasswordReset(payload) {
        const { token, newPassword, email } = payload;
        const normalizedEmail = email.toLowerCase();

        const user = await ServiceHelpers.findByFilterOrThrow(
            User,
            { email: normalizedEmail },
            "User"
        );

        if (user.resetPasswordOtp !== token) {
            throw new ApiError(status.BAD_REQUEST, "Invalid reset token.");
        }

        const hashedPassword = await this.generatePasswordHash(newPassword);

        await User.query()
            .findById(user.id)
            .patch({
                password: hashedPassword,
                resetPasswordOtp: null
            });

        return { message: "Password reset completed successfully" };
    }
}

module.exports = new AuthService();
