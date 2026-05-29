import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { updateProfile, changePassword, getUserProfile } from "@/actions/profile.actions";
import { changePin } from "@/actions/auth.actions";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await getUserProfile(session.user.id);
  return NextResponse.json(profile);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.action === "updateProfile") {
    const result = await updateProfile(session.user.id, body.data);
    return NextResponse.json(result);
  }

  if (body.action === "changePassword") {
    const result = await changePassword(session.user.id, body.currentPassword, body.newPassword);
    return NextResponse.json(result);
  }

  if (body.action === "changePin") {
    const result = await changePin(session.user.id, body.currentPin, body.newPin);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
