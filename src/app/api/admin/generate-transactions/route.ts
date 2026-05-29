import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { adminGenerateTransactions } from "@/actions/admin.actions";
import { generateTransactionsSchema } from "@/validations/admin.schema";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = generateTransactionsSchema.safeParse({
    ...body,
    count: Number(body.count),
    minAmount: Number(body.minAmount),
    maxAmount: Number(body.maxAmount),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const result = await adminGenerateTransactions(parsed.data);
  return NextResponse.json(result);
}
