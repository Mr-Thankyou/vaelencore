import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BANKS = [
  "ANZ New Zealand",
  "Alpha Bank",
  "Al Rajhi Bank",
  "ASB Bank",
  "Banco de Chile",
  "Banco Galicia",
  "Banco Santander Chile",
  "Banco de la Nación Argentina",
  "Banque Misr",
  "Banorte",
  "Barclays",
  "BDO Unibank",
  "BBVA Bancomer",
  "CIMB Bank",
  "Citibank",
  "Commonwealth Bank of Australia",
  "Commerzbank",
  "Credit Suisse",
  "DBS Bank",
  "Danske Bank",
  "Deutsche Bank",
  "Dutch-Bangla Bank",
  "Emirates NBD",
  "Erste Group Bank",
  "First Abu Dhabi Bank",
  "First Bank of Nigeria",
  "FirstRand Bank",
  "Goldman Sachs",
  "Guaranty Trust Bank",
  "Habib Bank Limited",
  "HSBC",
  "HDFC Bank",
  "Industrial and Commercial Bank of China",
  "ING Group",
  "Isbank",
  "JPMorgan Chase",
  "Jyske Bank",
  "Kuwait Finance House",
  "KB Kookmin Bank",
  "Mitsubishi UFJ Financial Group",
  "Metropolitan Bank and Trust Company",
  "Maybank",
  "National Bank of Egypt",
  "National Bank of Greece",
  "National Bank of Kuwait",
  "Nordea Bank Finland",
  "OP Financial Group",
  "PNC Bank",
  "Qatar National Bank",
  "Raiffeisen Bank International",
  "Rafidain Bank",
  "Royal Bank of Canada",
  "Sberbank",
  "SEB (Skandinaviska Enskilda Banken)",
  "Shinhan Bank",
  "Sonali Bank",
  "State Bank of India",
  "Standard Bank",
  "Société Générale",
  "SpareBank 1",
  "Sumitomo Mitsui Financial Group",
  "TD Bank",
  "Truist Bank",
  "Trade Bank of Iraq",
  "UBS",
  "United Bank Limited",
  "United Overseas Bank (UOB)",
  "VTB Bank",
  "Vietcombank",
  "Wells Fargo",
  "Ziraat Bank",
];

const ACCEPTABLE_ACCOUNTS = [
  {
    accountNumber: "138567491234",
    ownerName: "Kuwait Petroleum Corporation (KPC)",
    bankName: "National Bank of Kuwait",
  },
  {
    accountNumber: "459230817652",
    ownerName: "Zain Group",
    bankName: "Kuwait Finance House",
  },
  {
    accountNumber: "284673291057",
    ownerName: "Agility Public Warehousing Company",
    bankName: "National Bank of Kuwait",
  },
  {
    accountNumber: "191034578901",
    ownerName: "Ahmad Al-Sabah",
    bankName: "National Bank of Kuwait",
  },
  {
    accountNumber: "284765193472",
    ownerName: "Fatima Al-Mutairi",
    bankName: "National Bank of Kuwait",
  },
  {
    accountNumber: "356908213457",
    ownerName: "Yusuf Al-Kandari",
    bankName: "Kuwait Finance House",
  },
  {
    accountNumber: "409871265839",
    ownerName: "Salwa Al-Fahad",
    bankName: "Kuwait Finance House",
  },
  {
    accountNumber: "517894306128",
    ownerName: "Layla Al-Rashid",
    bankName: "Kuwait Finance House",
  },
];

async function main() {
  console.log("Seeding database...");

  // Seed banks
  for (const name of BANKS) {
    await prisma.acceptableBank.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log(`Seeded ${BANKS.length} banks`);

  // Seed acceptable accounts
  for (const account of ACCEPTABLE_ACCOUNTS) {
    await prisma.acceptableAccount.upsert({
      where: { accountNumber: account.accountNumber },
      update: {},
      create: account,
    });
  }
  console.log(`Seeded ${ACCEPTABLE_ACCOUNTS.length} acceptable accounts`);

  // Seed app settings
  const settings = await prisma.appSettings.findFirst();
  if (!settings) {
    await prisma.appSettings.create({
      data: {},
    });
  }
  console.log("App settings seeded");

  // Create admin user
  const adminExists = await prisma.user.findUnique({
    where: { email: "admin@vaelencore.com" },
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("Admin@123456", 12);
    const hashedPin = await bcrypt.hash("0000", 12);
    await prisma.user.create({
      data: {
        name: "VaelenCore Admin",
        email: "admin@vaelencore.com",
        password: hashedPassword,
        role: "admin",
        emailVerified: true,
        accountNumber: "0000000000",
        balance: 0,
        pin: hashedPin,
      },
    });
    console.log("Admin user created: admin@vaelencore.com / Admin@123456");
  }

  console.log("Seeding complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
