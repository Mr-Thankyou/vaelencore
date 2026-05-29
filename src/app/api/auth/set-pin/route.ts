import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { setPin } from "@/actions/auth.actions";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.pin || body.pin.length !== 4) {
    return NextResponse.json({ error: "Invalid PIN" }, { status: 400 });
  }

  const result = await setPin(session.user.id, body.pin);
  return NextResponse.json(result);
}
