import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getAllUsers } from "@/actions/admin.actions";
import { createInvitedUser } from "@/lib/invites";
import { createUserSchema } from "@/validations/admin.schema";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await getAllUsers();
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createUserSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const result = await createInvitedUser(parsed.data);
  return NextResponse.json(result, { status: "error" in result ? 409 : 201 });
}
