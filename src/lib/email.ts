import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.EMAIL_FROM || "noreply@vaelencore.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Returns whether the email was sent. A failure must not undo the decision. */
export async function sendKycDecisionEmail(
  email: string,
  name: string,
  approved: boolean,
  reason?: string,
): Promise<boolean> {
  const outcome = approved
    ? "<p>Your identity verification was accepted. You can now send money in the app.</p>"
    : `<p>Your identity verification was rejected.</p>
       <p><strong>Reason:</strong> ${escapeHtml(reason ?? "")}</p>
       <p>You can update your details and submit again from your profile.</p>`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: email,
      subject: `VaelenCore - Verification ${approved ? "accepted" : "rejected"}`,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0F2D5E; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">VaelenCore</h1>
        </div>
      
        <div style="padding: 32px; background: #f5f7fa;">
          <p>Hi ${escapeHtml(name)},</p>
          ${outcome}
        </div>
      </div>
    `,
    });
    if (error) console.error("KYC email failed:", error);
    return !error;
  } catch (error) {
    console.error("KYC email failed:", error);
    return false;
  }
}

/** Returns whether the email was sent, so the admin can be told to resend it. */
export async function sendInviteEmail(
  email: string,
  name: string,
  accountNumber: string,
  token: string,
): Promise<boolean> {
  const setupUrl = `${process.env.NEXTAUTH_URL}/set-password?token=${token}`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: email,
      subject: "VaelenCore - Set up your account",
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0F2D5E; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">VaelenCore</h1>
        </div>
        <div style="padding: 32px; background: #f5f7fa;">
          <h2>Welcome, ${escapeHtml(name)}!</h2>
          <p>An account has been created for you. Create a password to start using it.</p>
          <p><strong>Login email:</strong> ${escapeHtml(email)}<br />
             <strong>Account number:</strong> ${accountNumber}</p>
          <a href="${setupUrl}" style="display: inline-block; background: #1D9E75; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Create Your Password
          </a>
          <p style="color: #666; font-size: 14px;">This link expires in 48 hours and works once. If you were not expecting this, please ignore this email.</p>
        </div>
      </div>
    `,
    });
    if (error) console.error("Invite email failed:", error);
    return !error;
  } catch (error) {
    console.error("Invite email failed:", error);
    return false;
  }
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string,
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
  token: string,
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
  otp: string,
  transfer?: {
    bankName: string;
    accountNumber: string;
    receiverName: string;
    amount: string;
  },
) {
  const transferDetails = transfer
    ? `
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <p style="margin: 0 0 12px; font-weight: bold; color: #0F2D5E; font-size: 15px;">Transfer Details</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #666;">Recipient</td>
              <td style="padding: 6px 0; font-weight: 600; text-align: right;">${transfer.receiverName}</td>
            </tr>
            <tr style="border-top: 1px solid #f0f0f0;">
              <td style="padding: 6px 0; color: #666;">Account Number</td>
              <td style="padding: 6px 0; font-weight: 600; text-align: right; font-family: monospace;">${transfer.accountNumber}</td>
            </tr>
            <tr style="border-top: 1px solid #f0f0f0;">
              <td style="padding: 6px 0; color: #666;">Bank</td>
              <td style="padding: 6px 0; font-weight: 600; text-align: right;">${transfer.bankName}</td>
            </tr>
            <tr style="border-top: 1px solid #f0f0f0;">
              <td style="padding: 6px 0; color: #666;">Amount</td>
              <td style="padding: 6px 0; font-weight: 700; text-align: right; color: #E24B4A; font-size: 16px;">${transfer.amount}</td>
            </tr>
          </table>
        </div>
      `
    : "";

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
          <h2 style="margin-top: 0;">Transaction Verification Code</h2>
          <p>Hi ${name}, you initiated a transfer. Enter the code below to continue.</p>
          ${transferDetails}
          <p style="margin-bottom: 8px;">Your one-time verification code is:</p>
          <div style="background: #0F2D5E; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 24px; border-radius: 8px; letter-spacing: 8px; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #666; font-size: 14px;">This code expires in 10 minutes. Never share this code with anyone. If you did not initiate this transfer, contact support immediately.</p>
        </div>
      </div>
    `,
  });
}
