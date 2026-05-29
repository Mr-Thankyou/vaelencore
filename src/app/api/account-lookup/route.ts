import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { lookupAccount } from "@/actions/transfer.actions";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accountNumber = req.nextUrl.searchParams.get("accountNumber");
  if (!accountNumber) {
    return NextResponse.json({ error: "Account number required" }, { status: 400 });
  }

  const result = await lookupAccount(accountNumber);
  return NextResponse.json(result);
}
