import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 2525,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  logger: true,
  debug: true,
  connectionTimeout: 10000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});

transporter.verify().then(
  () => {
    console.log("Mail transporter ready");
  },
  (err) => {
    console.warn("Mail transporter verify failed:", err && err.message);
  }
);

export default async function sendMail(email, token, fullname = "") {
  const base = process.env.APP_BASE_URL || "http://localhost:5000";
  const verifyUrl = `${base}/api/users/verify-email?token=${token}`;

  const mailOptions = {
    from: `"EduCourse App" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Verify your email",
    html: `
      <p>Hallo ${fullname},</p>
      <p>Klik link berikut untuk memverifikasi akun Anda:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
    `,
  };

  return transporter.sendMail(mailOptions);
}
