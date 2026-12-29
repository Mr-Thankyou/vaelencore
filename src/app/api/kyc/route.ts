import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { submitKyc } from "@/lib/kyc";
import { submitKycSchema } from "@/validations/kyc.schema";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = submitKycSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const result = await submitKyc(session.user.id, parsed.data.details);
  return NextResponse.json(result, { status: "error" in result ? 400 : 200 });
}
