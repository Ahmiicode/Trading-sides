
import crypto from "crypto";
import nodemailer from "nodemailer";

export function generateVerificationToken() {
  const rawToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  return { rawToken, hashedToken, expires };
}

export async function sendVerificationEmail({ toEmail, name, rawToken }) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://tradingsides.com"
      : "http://localhost:3000")
  ).replace(/\/$/, "");

  const verifyUrl = `${baseUrl}/api/auth/verify?token=${rawToken}`;

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.hostinger.com",
    port: Number(process.env.EMAIL_PORT) || 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Trading Sides" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Verify Your Trading Sides Account",
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #0c0e13; color: #ffffff; padding: 28px; border-radius: 12px; max-width: 560px; margin: auto; border: 1px solid #f4c44e;">
        <h2 style="color: #f4c44e; margin-top: 0;">Verify Your Email</h2>
        <p style="color: #d4d4d8; line-height: 1.6;">Hi ${name || "Trader"},</p>
        <p style="color: #d4d4d8; line-height: 1.6;">
          Click the button below inside your email to verify your account. Once verified, you can log in.
        </p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${verifyUrl}" style="display: inline-block; background-color: #f4c44e; color: #101114; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px;">
            Verify Email
          </a>
        </div>
      </div>
    `,
  });
}
