const nodemailer = require("nodemailer");

const sendEmail = async (opt) => {
  // 1) Create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // 2) Define the email options
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: opt.email,
    subject: opt.subject,
    text: opt.message,
  };

  // 3) Send the email
  await transporter.sendMail(mailOptions);
};
module.exports = sendEmail;
