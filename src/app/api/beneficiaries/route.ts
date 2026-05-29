import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getBeneficiaries, addBeneficiary, deleteBeneficiary } from "@/actions/beneficiary.actions";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await getBeneficiaries(session.user.id);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!body.name || !body.accountNumber || !body.bankName) {
    return NextResponse.json({ error: "All fields required" }, { status: 400 });
  }

  const result = await addBeneficiary(session.user.id, body);
  return NextResponse.json(result);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const result = await deleteBeneficiary(body.id, session.user.id);
  return NextResponse.json(result);
}
