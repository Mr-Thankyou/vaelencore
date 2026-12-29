import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { reviewKyc } from "@/lib/kyc";
import { reviewKycSchema } from "@/validations/kyc.schema";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = reviewKycSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { id } = await params;
  const result = await reviewKyc(
    id,
    parsed.data.decision,
    parsed.data.reason,
    session.user.email ?? session.user.id,
  );
  return NextResponse.json(result, { status: "error" in result ? 400 : 200 });
}
