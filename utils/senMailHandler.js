const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  secure: false,
  auth: {
    user: "19ba02b0e6bfc1",
    pass: "2f6d9488ed08c4",
  },
});

module.exports = {
  sendMail: async function (to, subject, content) {
    await transporter.sendMail({
      from: "admin@hehehe.com",
      to: to,
      subject: subject,
      html: content,
    });
  },
};
