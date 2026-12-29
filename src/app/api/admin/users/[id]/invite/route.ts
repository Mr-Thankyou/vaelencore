import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { resendInvite } from "@/lib/invites";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const result = await resendInvite(id);
  return NextResponse.json(result, { status: "error" in result ? 409 : 200 });
}
