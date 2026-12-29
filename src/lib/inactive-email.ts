const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

/** Pre-filled email to customer care, or null when no support email is configured. */
export function getInactiveAccountMailto(name: string, accountNumber: string): string | null {
  if (!SUPPORT_EMAIL) return null;

  // Email is not secure, so only the last 4 digits of the account number are included.
  const emailBody = [
    "Dear Customer Care Team,",
    "",
    "I am writing regarding my VaelenCore account, which is currently showing as inactive. As a result, I am unable to send or receive funds.",
    "",
    "Kindly advise on the reason for this status and the steps required to have my account reactivated. If any information or documentation is needed from me, please let me know.",
    "",
    `Account name: ${name}`,
    `Account number: ending in ${accountNumber.slice(-4)}`,
    "",
    "Thank you for your assistance. I look forward to your response.",
    "",
    "Yours faithfully,",
    name,
  ].join("\r\n");

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Inactive Account")}&body=${encodeURIComponent(emailBody)}`;
}
