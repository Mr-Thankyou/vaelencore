import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { getAllUsers } from "@/actions/admin.actions";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await getAllUsers();
  return NextResponse.json(users);
}
