export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: string;
  accountNumber: string;
  isRestricted: boolean;
  isSuspended: boolean;
  balance: number;
  profileImage?: string | null;
}

export interface TransactionData {
  id: string;
  transactionId: string;
  date: Date | string;
  transactionType: string;
  status: string;
  amount: number;
  sender?: string | null;
  receiver?: string | null;
  referenceCode: string;
  accountNumber: string;
  location: string;
  balanceAfterTransaction: number;
  isGenerated: boolean;
}

export interface BeneficiaryData {
  id: string;
  name: string;
  accountNumber: string;
  bankName: string;
}

export interface TransferFormData {
  accountNumber: string;
  bankName: string;
  receiverName: string;
  amount: number;
  narration?: string;
}
