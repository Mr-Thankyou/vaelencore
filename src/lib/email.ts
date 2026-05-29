import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.EMAIL_FROM || "noreply@vaelencore.com";

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string
) {
  const verifyUrl = `${process.env.NEXTAUTH_URL}/verify-email?token=${token}`;

  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Verify your VaelenCore account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0F2D5E; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">VaelenCore</h1>
        </div>
        <div style="padding: 32px; background: #f5f7fa;">
          <h2>Welcome, ${name}!</h2>
          <p>Please verify your email address to complete your registration.</p>
          <a href="${verifyUrl}" style="display: inline-block; background: #1D9E75; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Verify Email Address
          </a>
          <p style="color: #666; font-size: 14px;">This link expires in 24 hours. If you did not create an account, please ignore this email.</p>
        </div>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  token: string
) {
  const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Reset your VaelenCore password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0F2D5E; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">VaelenCore</h1>
        </div>
        <div style="padding: 32px; background: #f5f7fa;">
          <h2>Password Reset Request</h2>
          <p>Hi ${name}, we received a request to reset your password.</p>
          <a href="${resetUrl}" style="display: inline-block; background: #1D9E75; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Reset Password
          </a>
          <p style="color: #666; font-size: 14px;">This link expires in 1 hour. If you did not request a password reset, please ignore this email.</p>
        </div>
      </div>
    `,
  });
}

export async function sendTransactionOTP(
  email: string,
  name: string,
  otp: string
) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "VaelenCore - Transaction Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0F2D5E; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">VaelenCore</h1>
        </div>
        <div style="padding: 32px; background: #f5f7fa;">
          <h2>Transaction Verification Code</h2>
          <p>Hi ${name}, your one-time verification code is:</p>
          <div style="background: #0F2D5E; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 24px; border-radius: 8px; letter-spacing: 8px; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #666; font-size: 14px;">This code expires in 10 minutes. Never share this code with anyone.</p>
        </div>
      </div>
    `,
  });
}
