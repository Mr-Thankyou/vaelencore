import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { deleteTransaction } from "@/actions/admin.actions";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const result = await deleteTransaction(id);
  return NextResponse.json(result);
}
