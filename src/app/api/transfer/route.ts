import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { executeTransfer } from "@/actions/transfer.actions";
import { verifyPin } from "@/actions/auth.actions";
import { transferSchema } from "@/validations/transfer.schema";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = transferSchema.safeParse({
    ...body,
    amount: Number(body.amount),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  // Verify PIN
  if (!body.pin) {
    return NextResponse.json({ error: "PIN is required." }, { status: 400 });
  }

  const pinValid = await verifyPin(session.user.id, body.pin);
  if (!pinValid) {
    return NextResponse.json({ error: "Incorrect PIN. Transaction cancelled." }, { status: 400 });
  }

  const result = await executeTransfer({
    senderId: session.user.id,
    recipientAccountNumber: parsed.data.accountNumber,
    recipientName: parsed.data.receiverName,
    bankName: parsed.data.bankName,
    amount: parsed.data.amount,
    narration: parsed.data.narration,
  });

  if ("error" in result && result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}
