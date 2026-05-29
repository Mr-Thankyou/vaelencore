import { prisma } from "./db";

export async function generateUniqueAccountNumber(): Promise<string> {
  let accountNumber: string;
  let exists = true;

  do {
    accountNumber = Math.floor(
      1000000000 + Math.random() * 9000000000
    ).toString();
    const existing = await prisma.user.findUnique({
      where: { accountNumber },
    });
    exists = !!existing;
  } while (exists);

  return accountNumber;
}
