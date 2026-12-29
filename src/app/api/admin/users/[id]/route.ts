import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getAdminUserDetail, updateUser } from "@/actions/admin.actions";
import { editUserSchema } from "@/validations/admin.schema";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const user = await getAdminUserDetail(id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json(user);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = editUserSchema.safeParse({ ...body, balance: Number(body.balance), transactionLimit: Number(body.transactionLimit) });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const result = await updateUser(id, parsed.data, session.user.email ?? session.user.id);
  return NextResponse.json(result);
}
