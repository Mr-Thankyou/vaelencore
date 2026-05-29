import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getTransactions } from "@/actions/transaction.actions";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const days = parseInt(req.nextUrl.searchParams.get("days") || "30");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "100");

  const transactions = await getTransactions(session.user.id, limit, days);
  return NextResponse.json(transactions);
}
