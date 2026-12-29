import { prisma } from "./db";
import { generateReferenceCode, generateTransactionId } from "./utils";

const REALISTIC_NAMES = [
  "James Wilson",
  "Emily Johnson",
  "Michael Brown",
  "Sarah Davis",
  "Robert Miller",
  "Jennifer Garcia",
  "William Martinez",
  "Linda Anderson",
  "David Taylor",
  "Patricia Thomas",
  "Richard Jackson",
  "Barbara White",
  "Joseph Harris",
  "Susan Martinez",
  "Thomas Robinson",
  "Jessica Lewis",
  "Charles Lee",
  "Karen Walker",
  "Christopher Hall",
  "Nancy Allen",
  "Ahmed Al-Hassan",
  "Fatima Al-Zahra",
  "Mohammed Ibrahim",
  "Aisha Al Qassimi",
  "Omar Abdullah",
  "Layla Al-Rashid",
  "Khalid Al-Mansouri",
  "Zainab Hassan",
  "Yusuf Al-Farsi",
  "Maryam Al-Qasim",
  "Kwame Mensah",
  "Amara Diallo",
  "Rashid Al Marzooqi",
  "Mariam Al Nuaimi",
  "Saeed Al Mansoori",
  "Hessa Al Ketbi",
  "Babatunde Fashola",
  "Oluwaseun Adeleke",
  "Andrew Clark",
  "Rachel Foster",
  "Hiroshi Tanaka",
  "Yuki Nakamura",
  "Kenji Yamamoto",
  "Sakura Ito",
  "Wei Zhang",
  "Mei Li",
  "Jian Wang",
  "Ling Chen",
  "Feng Liu",
  "Xiao Yang",
  "Raj Patel",
  "Priya Sharma",
  "Vikram Singh",
  "Ananya Gupta",
  "Arjun Nair",
  "Divya Krishnan",
  "Sanjay Mehta",
  "Pooja Reddy",
  "Carlos Rodriguez",
  "Maria Gonzalez",
  "Juan Lopez",
  "Ana Martinez",
  "Pedro Fernandez",
  "Isabella Sousa",
  "Diego Ramirez",
  "Valentina Torres",
  "Luca Rossi",
  "Sofia Romano",
  "Marco Conti",
  "Giulia Ferrara",
  "Alexander Petrov",
  "Natasha Ivanova",
  "Dmitri Volkov",
  "Elena Sokolova",
  "Jean-Pierre Dubois",
  "Marie Lefebvre",
  "Pierre Martin",
  "Sophie Bernard",
  "Hans Mueller",
  "Ingrid Schmidt",
  "Klaus Wagner",
  "Anna Becker",
  "Sultan Al Marri",
  "Alya Al Hosani",
  "Juma Al Dhaheri",
  "Reem Al Mazrouei",
  "Sipho Dlamini",
  "Thandi Mokoena",
  "Bongani Nkosi",
  "Zanele Mthembu",
  "Hassan Yusuf",
  "Amina Warsame",
  "Abdullahi Ahmed",
  "Hodan Ibrahim",
  "Park Ji-Hoon",
  "Kim Min-Ji",
  "Lee Seo-Yeon",
  "Choi Jae-Won",
  "Tariq Al-Amin",
  "Nadia Khalil",
  "Samir Haddad",
  "Leila Benali",
  "Ravi Kumar",
  "Sunita Nair",
  "Arun Pillai",
  "Meena Krishnaswamy",
  "Bjorn Larsen",
  "Astrid Nilsson",
  "Erik Andersson",
  "Sigrid Johansson",
];

const LOCATIONS = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Japan",
  "China",
  "India",
  "Brazil",
  "Nigeria",
  "South Africa",
  "Kenya",
  "Ghana",
  "Egypt",
  "Saudi Arabia",
  "UAE",
  "Kuwait",
  "Qatar",
  "Singapore",
  "Malaysia",
  "Indonesia",
  "Philippines",
  "South Korea",
  "Mexico",
  "Argentina",
  "Colombia",
  "Chile",
  "Peru",
  "Venezuela",
  "Italy",
  "Spain",
  "Portugal",
  "Netherlands",
  "Belgium",
  "Sweden",
  "Norway",
  "Denmark",
  "Finland",
  "Poland",
  "Russia",
  "Ukraine",
  "Turkey",
  "Iran",
  "Pakistan",
  "Bangladesh",
  "Sri Lanka",
  "Nepal",
  "Vietnam",
  "Thailand",
  "New Zealand",
];

const TRANSACTION_TYPES = [
  "Bank Withdrawal",
  "Bank Deposit",
  "Mobile Transfer",
  "Wire Transfer",
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  );
}

function randomAccountNumber(): string {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
}

const OPENING_MARKER = "-OPEN-";

/** Builds the credits behind a new account's starting balance, oldest first. */
export function buildOpeningTransactions(
  credits: { sender: string; amount: number; transactionType: string; date: Date }[],
  receiver: string,
) {
  let cents = 0;
  const transactions = [...credits]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((credit, i) => {
      cents += Math.round(credit.amount * 100);
      return {
        ...credit,
        // The extra milliseconds keep payments from the same minute in order
        date: new Date(credit.date.getTime() + i),
        transactionId: `${generateTransactionId()}${OPENING_MARKER}${i}`,
        status: "Credit",
        receiver,
        referenceCode: generateReferenceCode(),
        accountNumber: randomAccountNumber(),
        location: "Online Banking",
        balanceAfterTransaction: cents / 100,
        isGenerated: true,
      };
    });
  return { transactions, balance: cents / 100 };
}

export async function generateTransactionHistory(params: {
  userId: string;
  startDate: Date;
  endDate: Date;
  count: number;
  minAmount: number;
  maxAmount: number;
  types: string[];
  startingBalance: number;
  userName: string;
}) {
  const {
    userId,
    startDate,
    endDate,
    count,
    minAmount,
    maxAmount,
    types,
    startingBalance,
    userName,
  } = params;

  // Delete only generated transactions, but keep the ones behind the starting balance
  await prisma.transaction.deleteMany({
    where: {
      userId,
      isGenerated: true,
      NOT: { transactionId: { contains: OPENING_MARKER } },
    },
  });

  const transactions = [];
  let balance = startingBalance;

  // Generate dates spread across the range
  const dates = Array.from({ length: count }, () =>
    randomDate(startDate, endDate),
  ).sort((a, b) => a.getTime() - b.getTime());

  for (let i = 0; i < count; i++) {
    const type = randomChoice(types.length > 0 ? types : TRANSACTION_TYPES);

    let isCredit: boolean;
    if (type === "Bank Deposit") {
      isCredit = true;
    } else if (type === "Bank Withdrawal") {
      isCredit = false;
    } else {
      // Mobile Transfer / Wire Transfer — direction is genuinely ambiguous
      isCredit = Math.random() > 0.5;
    }

    const status = isCredit ? "Credit" : "Debit";

    const amount = parseFloat(
      (Math.random() * (maxAmount - minAmount) + minAmount).toFixed(2),
    );

    if (isCredit) {
      balance += amount;
    } else {
      balance -= amount;
      if (balance < 0) balance = 0;
    }

    const sender = isCredit ? randomChoice(REALISTIC_NAMES) : userName;
    const receiver = isCredit ? userName : randomChoice(REALISTIC_NAMES);

    transactions.push({
      userId,
      transactionId: generateTransactionId() + `-GEN-${i}`,
      date: dates[i],
      transactionType: type,
      status,
      amount,
      sender,
      receiver,
      referenceCode: generateReferenceCode(),
      accountNumber: randomAccountNumber(),
      location: randomChoice(LOCATIONS),
      balanceAfterTransaction: parseFloat(balance.toFixed(2)),
      isGenerated: true,
    });
  }

  await prisma.transaction.createMany({ data: transactions });

  return transactions.length;
}
