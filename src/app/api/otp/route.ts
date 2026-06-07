import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { sendTransferOTP, verifyTransferOTP } from "@/actions/transfer.actions";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.action === "send") {
    const transfer = body.bankName && body.accountNumber && body.receiverName && body.amount
      ? { bankName: body.bankName, accountNumber: body.accountNumber, receiverName: body.receiverName, amount: body.amount }
      : undefined;
    const result = await sendTransferOTP(session.user.id, transfer);
    return NextResponse.json(result);
  }

  if (body.action === "verify") {
    if (!body.otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
    }
    const result = await verifyTransferOTP(session.user.id, body.otp);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
