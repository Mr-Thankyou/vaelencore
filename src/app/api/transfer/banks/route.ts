import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getAcceptableBanks } from "@/actions/transfer.actions";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const banks = await getAcceptableBanks();
  return NextResponse.json(banks);
}
