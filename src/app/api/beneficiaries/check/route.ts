import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { isBeneficiary } from "@/actions/beneficiary.actions";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accountNumber = req.nextUrl.searchParams.get("accountNumber");
  if (!accountNumber) return NextResponse.json({ isBeneficiary: false });

  const result = await isBeneficiary(session.user.id, accountNumber);
  return NextResponse.json({ isBeneficiary: result });
}
