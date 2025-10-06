const nodemailer = require("nodemailer");
const log = require("../logger");
const {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_FROM_ADDRESS
} = process.env;

async function sendEmail(payload) {
    const { emailAddress, subject, text } = payload;
    try {
        const smtpTransport = nodemailer.createTransport({
            host: EMAIL_HOST,
            port: EMAIL_PORT,
            secure: true,
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS
            }
        });

        const mailOptions = {
            from: EMAIL_USER,
            to: emailAddress,
            subject,
            text,
            html: text
        };

        log.info({ mailOptions }, "email sending");
        const response = await smtpTransport.sendMail(mailOptions);
        log("email sent", JSON.stringify(response));
        return response;
    } catch (error) {
        log.error("unable to send email" + error.message);
    }
}

module.exports = { sendEmail };
